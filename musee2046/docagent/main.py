"""DocAgent API. Run: uvicorn main:app --reload --port 8000

GDPR / AI Act: uploaded documents and texts are processed in memory and never stored or logged.
Only a human-validated event (not the source document) can be written to data/custom-events.json.
"""
import io
import json
import os
from typing import Any

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

import agents
from llm import LLMUnavailable

AI_LABEL = "Généré par IA"
app = FastAPI(title="DocAgent")
app.add_middleware(
    CORSMiddleware,
    # Extra origins (e.g. the deployed front) via CORS_ORIGINS="https://a.vercel.app,https://b.com"
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"]
    + [o.strip().rstrip("/") for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(LLMUnavailable)
async def llm_down(_, exc: LLMUnavailable):
    from fastapi.responses import JSONResponse

    return JSONResponse(status_code=503, content={"detail": str(exc)})


class GenerateIn(BaseModel):
    text: str
    eraId: str


class EditIn(BaseModel):
    text: str
    instruction: str
    eraId: str | None = None


class ChatIn(BaseModel):
    message: str
    context: dict[str, Any] = {}


class SummarizeIn(BaseModel):
    type: str = "event"
    data: dict[str, Any]


class PublishIn(BaseModel):
    event: dict[str, Any]
    validated: bool = False


@app.get("/health")
def health():
    import os

    return {"ok": True, "llm_configured": bool(os.getenv("GROQ_API_KEY", "").strip()) and not os.getenv("GROQ_API_KEY", "").startswith("your_")}


@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    raw = await file.read()
    if len(raw) > 5_000_000:
        raise HTTPException(413, "Fichier trop volumineux (5 Mo max).")
    name = (file.filename or "").lower()
    if name.endswith(".pdf"):
        from pypdf import PdfReader

        try:
            text = "\n".join((p.extract_text() or "") for p in PdfReader(io.BytesIO(raw)).pages)
        except Exception:
            raise HTTPException(422, "PDF illisible.")
    elif name.endswith((".txt", ".md")):
        text = raw.decode("utf-8", errors="replace")
    else:
        raise HTTPException(415, "Formats acceptés : .txt, .md, .pdf")
    if not text.strip():
        raise HTTPException(422, "Aucun texte trouvé dans le document.")
    return {"text": text.strip(), "chars": len(text)}  # processed in memory, not stored


def pipeline(text: str, era_id: str):
    """Runs the agents in sequence and yields progress events (used by both endpoints)."""
    traces: list = []
    warnings: list = []

    yield {"agent": "analyst", "status": "start"}
    analysis, tr = agents.analyst(text, era_id)
    traces.append(tr)
    year = agents.effective_year(analysis, text, era_id)
    yield {"agent": "analyst", "status": "done", "trace": tr, "result": {"analysis": analysis, "year": year}}

    yield {"agent": "researcher", "status": "start"}
    research, tr = agents.researcher(analysis, year, era_id)
    traces.append(tr)
    yield {"agent": "researcher", "status": "done", "trace": tr, "result": research}

    yield {"agent": "writer", "status": "start"}
    event = None
    try:
        event, tr = agents.writer_generate(analysis, text, era_id, year, research)
        traces.append(tr)
        yield {"agent": "writer", "status": "done", "trace": tr, "result": {"event": event}}
    except LLMUnavailable as e:
        warnings.append(f"Génération impossible : {e} Seules les vérifications du texte source ont été faites.")
        yield {"agent": "writer", "status": "error", "result": {"message": str(e)}}

    yield {"agent": "checker", "status": "start"}
    issues, tr = agents.checker(event, text, era_id)
    traces.append(tr)
    yield {"agent": "checker", "status": "done", "trace": tr, "result": {"issues": issues}}

    # one fix pass on problems the writer can repair
    fixable = [i for i in issues if i["code"] in ("leak", "anachronism", "missing", "clue_levels", "contradiction", "decoy") and i.get("path")]
    if event and fixable:
        yield {"agent": "fix", "status": "start"}
        try:
            fixed, tr = agents.writer_generate(analysis, text, era_id, year, research, issues=fixable, previous=event)
            traces.append(tr)
            fixed["id"] = event["id"]
            event = fixed
            issues, tr2 = agents.checker(event, text, era_id)
            tr2["action"] += " (revérification après correction)"
            traces.append(tr2)
            yield {"agent": "fix", "status": "done", "trace": tr,
                   "result": {"fixed": [i["message"] for i in fixable], "issues": issues, "event": event}}
        except LLMUnavailable as e:
            yield {"agent": "fix", "status": "error", "result": {"message": str(e)}}
    else:
        yield {"agent": "fix", "status": "skipped", "result": {"message": "Aucune correction automatique nécessaire." if event else "Pas d'événement à corriger."}}

    for r in research["duplicates"]:
        issues.append({"id": f"d{r['id']}", "severity": "warning", "code": "duplicate", "path": None,
                       "message": f"Ressemble à l'événement existant « {r['answer']} » ({r['year']})."})
    for r in research["same_year"]:
        issues.append({"id": f"y{r['id']}", "severity": "info", "code": "same_year", "path": None,
                       "message": f"Un autre événement de la même époque a lieu la même année : « {r['answer']} »."})

    yield {"final": {"label": AI_LABEL, "analysis": analysis, "event": event, "issues": issues, "research": research, "traces": traces, "warnings": warnings}}


def _check_generate(body: GenerateIn) -> str:
    if body.eraId not in {e["id"] for e in agents.load_eras()}:
        raise HTTPException(422, "Époque inconnue.")
    if not body.text.strip():
        raise HTTPException(422, "Texte vide.")
    return body.text.strip()


@app.post("/generate-event")
def generate_event(body: GenerateIn):
    text = _check_generate(body)
    final = None
    for step in pipeline(text, body.eraId):
        final = step.get("final", final)
    return final


@app.post("/generate-event/stream")
def generate_event_stream(body: GenerateIn):
    """NDJSON stream: one line per agent start/done, then a {"final": ...} line."""
    text = _check_generate(body)

    def lines():
        for step in pipeline(text, body.eraId):
            yield json.dumps(step, ensure_ascii=False) + "\n"

    return StreamingResponse(lines(), media_type="application/x-ndjson")


@app.post("/edit")
def edit(body: EditIn):
    text, tr = agents.writer_rewrite(body.text, body.instruction, body.eraId)
    return {"label": AI_LABEL, "text": text, "traces": [tr]}


@app.post("/chat")
def chat(body: ChatIn):
    ctx = body.context
    event = ctx.get("event")
    route, tr0 = agents.orchestrator(body.message, ctx)
    traces = [tr0]
    out: dict[str, Any] = {"label": AI_LABEL, "intent": route["intent"], "reply": route.get("reply") or "", "proposals": [], "issues": [], "summary": None, "traces": traces}
    intent = route["intent"]

    if intent == "edit" and event:
        for path in route["targets"]:
            cur = agents.get_path(event, path)
            if not isinstance(cur, str) or not cur:
                continue
            new, tr = agents.writer_rewrite(cur, route.get("instruction") or body.message, event.get("eraId"))
            traces.append(tr)
            if new != cur:
                out["proposals"].append({"path": path, "before": cur, "after": new})
        out["reply"] = (
            f"Voici {len(out['proposals'])} modification(s) proposée(s). Vérifiez le détail avant d'accepter."
            if out["proposals"] else "Je n'ai trouvé aucun champ à modifier. Précisez lequel (ex. « simplifie la description »)."
        )
    elif intent == "check" and event:
        issues, tr = agents.checker(event, ctx.get("sourceText", ""), event.get("eraId", ""))
        traces.append(tr)
        out["issues"] = issues
        out["reply"] = f"{len(issues)} point(s) relevé(s)." if issues else "Aucun problème détecté."
    elif intent == "summarize":
        s, tr = agents.synthesizer("event", {"event": event, "issues": ctx.get("issues", [])})
        traces.append(tr)
        out["summary"] = s
        out["reply"] = "Voici un résumé structuré."
    elif intent in ("edit", "check") and not event:
        out["reply"] = "Générez d'abord un souvenir (bouton « Générer le souvenir ») : je pourrai ensuite le corriger ou le vérifier."
    elif not out["reply"]:
        out["reply"] = "Je peux corriger, reformuler, simplifier, vérifier la cohérence ou résumer. Que souhaitez-vous ?"
    return out


@app.post("/summarize")
def summarize(body: SummarizeIn):
    s, tr = agents.synthesizer(body.type, body.data)
    return {"label": AI_LABEL, "summary": s, "traces": [tr]}


@app.post("/publish")
def publish(body: PublishIn):
    if not body.validated:
        raise HTTPException(403, "Publication refusée : validation humaine requise.")
    ev = body.event
    blocking = [i for i in agents.check_event(ev) if i["severity"] == "error"]
    if blocking:
        raise HTTPException(422, "Événement invalide : " + " ".join(i["message"] for i in blocking))
    events = agents.load_custom()
    events = [e for e in events if e.get("id") != ev.get("id")] + [ev]
    agents.CUSTOM.write_text(json.dumps(events, ensure_ascii=False, indent=2), encoding="utf-8")
    return {"ok": True, "id": ev.get("id"), "total": len(events)}


@app.get("/events/custom")
def custom_events():
    return agents.load_custom()
