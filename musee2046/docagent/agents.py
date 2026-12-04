"""DocAgent agents. Each agent = one system prompt + JSON output + a trace entry.

Orchestrator (fast) routes chat intents · Analyst extracts the event · Researcher searches the
existing data · Checker = deterministic rules + LLM · Writer generates/rewrites · Synthesizer summarizes.
Documents are processed in memory only; nothing here writes the source text anywhere.
"""
import hashlib
import json
import random
import re
import time
from pathlib import Path

from llm import LLMUnavailable, call_llm

DATA = Path(__file__).resolve().parent.parent / "data"
CUSTOM = DATA / "custom-events.json"
MIN_YEAR, MAX_YEAR = 2006, 2046
ROOMS = ["Salle du Cosmos", "Salle des Machines", "Salle du Vivant"]

GRADS = [
    "linear-gradient(135deg,#f6d365,#fda085)", "linear-gradient(135deg,#84fab0,#8fd3f4)",
    "linear-gradient(135deg,#a18cd1,#fbc2eb)", "linear-gradient(135deg,#667eea,#764ba2)",
    "linear-gradient(135deg,#fa709a,#fee140)", "linear-gradient(135deg,#30cfd0,#330867)",
]
STYLE = {
    "2006": "Facelook 2008. Statuts à la 3e personne SANS le prénom (l'interface l'ajoute), qui commencent par un verbe conjugué (« est trop content : ... »). Argot MDR / kikoo / lol, pas de hashtags, peu d'emojis.",
    "2016": "Instapound 2016. Légendes de photos avec hashtags et emojis. Chaque post a une image (emoji + description).",
    "2026": "Z (ex-Twitteur) 2026. Tweets courts, threads 🧵, « ratio », ton actuel, quelques emojis.",
    "2036": "HoloFeed 2036. Argot futur inventé (trop lumi, neuro-vibe, zen-max, oufre), neuro-likes, images emoji.",
    "2046": "MindShare 2046. Souvenirs partagés, phrases douces à la première personne (« Je me souviens... »), poétique.",
}
ANACHRONISMS = {
    "2006": ["tweet", "thread", "hashtag", "#", "instagram", "story", "stories", "selfie", "ratio", "viral", "neuro"],
    "2016": ["neuro", "holo", "ratio", "zen-max", "oufre", "mindshare"],
    "2026": ["neuro-like", "holo", "zen-max", "oufre", "souvenir partagé"],
    "2036": ["kikoo", "mdr", "tweet", "instagram", "ratio", "thread"],
    "2046": ["kikoo", "mdr", "tweet", "instagram", "ratio", "thread", "hashtag", "#"],
}
STOP = {"découverte", "première", "premier", "commerciale", "universelle", "permanent", "mondiale", "grande", "nouvelle", "dans", "avec", "pour", "dont", "leur", "cette"}


# ----------------------------------------------------------------- helpers
def _trace(agent: str, action: str, t0: float) -> dict:
    return {"agent": agent, "action": action, "duration_ms": int((time.perf_counter() - t0) * 1000)}


def load_eras() -> list[dict]:
    return json.loads((DATA / "eras.json").read_text(encoding="utf-8"))


def load_events(include_custom: bool = True) -> list[dict]:
    events = json.loads((DATA / "events.json").read_text(encoding="utf-8"))
    if include_custom:
        events += load_custom()
    return events


def load_custom() -> list[dict]:
    try:
        return json.loads(CUSTOM.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return []


def year_range(era_id: str) -> tuple[int, int]:
    s = int(era_id)
    return s, min(MAX_YEAR, s + 10)


def source_years(text: str) -> list[int]:
    return sorted({int(m) for m in re.findall(r"\b((?:19|20)\d{2})\b", text)})


def tokens(s: str) -> set[str]:
    return {t for t in re.findall(r"[a-zàâçéèêëîïôûùüÿœ0-9-]{4,}", s.lower()) if t not in STOP}


# ----------------------------------------------------------------- analyst
ANALYST_SYS = """Tu es l'agent ANALYSTE de DocAgent. À partir d'un texte brut (français), extrais l'événement d'avancée humaine décrit.
Schéma JSON : {"title": str court, "answer": str (formulé comme « La découverte de ... », sans année), "year": int|null (l'année où l'événement se produit),
"room": une valeur parmi ["Salle du Cosmos","Salle des Machines","Salle du Vivant"], "facts": [str], "keywords": [str], "summary": str (1-2 phrases)}.
Si plusieurs années sont citées, mets dans "year" celle qui te semble désigner l'événement et signale le doute dans "facts". Ne pas inventer de faits absents du texte."""


def analyst(text: str, era_id: str) -> tuple[dict, dict]:
    t0 = time.perf_counter()
    years = source_years(text)
    in_range = [y for y in years if MIN_YEAR <= y <= MAX_YEAR]
    try:
        res = call_llm(ANALYST_SYS, f"Époque cible du jeu : {era_id}.\nTEXTE :\n{text[:6000]}", fast=True, temperature=0.2)
        mode = "extraction IA de l'événement, de l'année, de la salle et des faits"
    except LLMUnavailable:
        first = re.split(r"[.!?\n]", text.strip())[0][:120]
        res = {"title": first, "answer": first, "year": in_range[0] if in_range else None, "room": ROOMS[0], "facts": [], "keywords": sorted(tokens(text))[:6], "summary": first}
        mode = "extraction de secours (IA indisponible)"
    res.setdefault("facts", [])
    res.setdefault("keywords", [])
    if res.get("room") not in ROOMS:
        res["room"] = ROOMS[0]
    try:
        res["year"] = int(res["year"]) if res.get("year") is not None else None
    except (TypeError, ValueError):
        res["year"] = None
    return res, _trace("analyst", mode, t0)


def effective_year(analysis: dict, text: str, era_id: str) -> int:
    lo, hi = year_range(era_id)
    cands = [analysis.get("year")] + [y for y in source_years(text) if MIN_YEAR <= y <= MAX_YEAR]
    for y in cands:
        if isinstance(y, int) and lo <= y <= hi:
            return y
    return lo


# ----------------------------------------------------------------- researcher
def researcher(analysis: dict, year: int, era_id: str) -> tuple[dict, dict]:
    t0 = time.perf_counter()
    mine = tokens(" ".join([analysis.get("answer", ""), analysis.get("title", "")] + analysis.get("keywords", [])))
    dups, same_year = [], []
    for ev in load_events():
        theirs = tokens(ev["answer"] + " " + ev["exhibit"]["title"])
        score = len(mine & theirs) / max(1, len(mine | theirs))
        if score >= 0.3:
            dups.append({"id": ev["id"], "answer": ev["answer"], "year": ev["year"], "score": round(score, 2)})
        elif ev["year"] == year and ev["eraId"] == era_id:
            same_year.append({"id": ev["id"], "answer": ev["answer"], "year": ev["year"]})
    return {"duplicates": dups, "same_year": same_year}, _trace("researcher", f"recherche par mots-clés dans {len(load_events())} événements existants", t0)


# ----------------------------------------------------------------- writer
WRITER_SYS = """Tu es l'agent RÉDACTEUR de DocAgent pour le jeu « Scrollons l'Histoire » (un faux fil de réseau social par époque ; le joueur devine l'événement). Ton positif, utilisateurs fictifs, aucune politique.
Génère un événement complet. Schéma JSON :
{"answer": str, "decoys": [3 chaînes plausibles, même domaine et même période, fausses],
 "posts": [6 à 8 objets {"authorName": str, "handle": str, "avatarEmoji": str, "content": str, "mediaEmoji": str|null, "mediaAlt": str|null, "clueLevel": 1|2|3, "timeLabel": str}],
 "exhibit": {"title": str, "room": str, "description": str (2-3 phrases), "descriptionFacile": str (phrases très courtes, mots simples), "impact": str (1 phrase)}}
Règles : indices du plus vague (niveau 1) au quasi explicite (niveau 3), au moins 2 posts par niveau ; les posts de niveau 1 et 2 NE NOMMENT JAMAIS l'événement ni ses mots-clés ;
style imposé par l'époque ; "handle" sans « @ » ; "timeLabel" en français (« il y a 2 h », « hier ») ; tout le texte en français ; n'invente pas de faits contredisant le document source. L'année de l'événement est fournie, ne la change pas."""


def _norm_post(p: dict, i: int, eid: str, era_id: str) -> dict:
    h = int(hashlib.md5((p.get("content") or str(i)).encode()).hexdigest()[:8], 16)
    media = None
    if p.get("mediaEmoji") or era_id == "2016":
        media = {"emoji": p.get("mediaEmoji") or "📷", "gradient": GRADS[h % len(GRADS)], "alt": p.get("mediaAlt") or "Illustration du post"}
    try:
        lvl = int(p.get("clueLevel", 2))
    except (TypeError, ValueError):
        lvl = 2
    post = {
        "id": f"{eid}-p{i + 1}",
        "type": "photo" if media else "text",
        "author": {"name": p.get("authorName") or "Utilisateur", "handle": (p.get("handle") or f"user{i}").lstrip("@"), "avatarEmoji": p.get("avatarEmoji") or "🙂"},
        "content": p.get("content", ""),
        "likes": random.Random(h).randint(5, 3000),
        "comments": random.Random(h + 1).randint(1, 60),
        "timeLabel": p.get("timeLabel") or "il y a 1 h",
        "clueLevel": min(3, max(1, lvl)),
    }
    if media:
        post["media"] = media
    return post


def normalize_event(raw: dict, era_id: str, year: int, room: str) -> dict:
    ex = raw.get("exhibit") or {}
    answer = raw.get("answer", "")
    slug = hashlib.md5(f"{answer}{year}".encode()).hexdigest()[:6]
    eid = f"{era_id}-custom-{slug}"
    posts = [_norm_post(p, i, eid, era_id) for i, p in enumerate(raw.get("posts") or []) if isinstance(p, dict)]
    posts.sort(key=lambda p: p["clueLevel"])
    return {
        "id": eid, "eraId": era_id, "year": year, "answer": answer,
        "decoys": [d for d in (raw.get("decoys") or []) if isinstance(d, str)][:3],
        "posts": posts,
        "exhibit": {
            "title": ex.get("title", ""), "year": year, "room": ex.get("room") or room,
            "description": ex.get("description", ""), "descriptionFacile": ex.get("descriptionFacile", ""), "impact": ex.get("impact", ""),
        },
    }


def writer_generate(analysis: dict, text: str, era_id: str, year: int, research: dict, issues: list[dict] | None = None, previous: dict | None = None) -> tuple[dict, dict]:
    t0 = time.perf_counter()
    user = (
        f"Époque : {era_id}. Style : {STYLE[era_id]}\nAnnée de l'événement : {year}. Salle : {analysis.get('room')}.\n"
        f"Événement : {analysis.get('answer')}\nFaits extraits : {json.dumps(analysis.get('facts'), ensure_ascii=False)}\n"
        f"Événements déjà existants à ne pas dupliquer : {json.dumps([d['answer'] for d in research.get('duplicates', [])], ensure_ascii=False)}\n"
        f"Document source (extrait) :\n{text[:3000]}"
    )
    action = "génération de l'événement complet (6 posts, leurres, fiche musée)"
    if issues and previous:
        user += f"\n\nVERSION PRÉCÉDENTE :\n{json.dumps(previous, ensure_ascii=False)}\nPROBLÈMES À CORRIGER :\n{json.dumps([i['message'] for i in issues], ensure_ascii=False)}\nRenvoie l'événement complet corrigé."
        action = "passe de correction après vérification"
    raw = call_llm(WRITER_SYS, user, temperature=0.7, max_tokens=4096)
    return normalize_event(raw, era_id, year, analysis.get("room", ROOMS[0])), _trace("writer", action, t0)


REWRITE_SYS = """Tu es l'agent RÉDACTEUR de DocAgent. Réécris le texte selon l'instruction (corriger, reformuler, simplifier...), en français, en gardant le sens et les faits.
Schéma JSON : {"text": str}. Ne rajoute aucun fait nouveau."""


def writer_rewrite(text: str, instruction: str, era_id: str | None = None) -> tuple[str, dict]:
    t0 = time.perf_counter()
    style = f"\nStyle d'époque à conserver : {STYLE[era_id]}" if era_id in STYLE else ""
    res = call_llm(REWRITE_SYS, f"Instruction : {instruction}{style}\nTEXTE :\n{text}", temperature=0.3)
    return str(res.get("text", text)), _trace("writer", f"réécriture ciblée : {instruction[:60]}", t0)


# ----------------------------------------------------------------- checker
def _issue(severity: str, code: str, message: str, path: str | None = None, value=None) -> dict:
    d = {"severity": severity, "code": code, "message": message, "path": path}
    if value is not None and path:
        d["suggestion"] = {"path": path, "value": value}
    return d


def check_source(text: str, era_id: str) -> list[dict]:
    out: list[dict] = []
    years = source_years(text)
    bad = [y for y in years if not MIN_YEAR <= y <= MAX_YEAR]
    good = [y for y in years if MIN_YEAR <= y <= MAX_YEAR]
    for y in bad:
        out.append(_issue("error", "date_out_of_range", f"La date {y} est hors de la plage du jeu ({MIN_YEAR}–{MAX_YEAR})."))
    if bad and good:
        out.append(_issue("error", "date_contradiction",
                          f"Dates contradictoires dans le document : {', '.join(map(str, years))}. "
                          f"{bad[0]} est hors plage alors que {good[0]} est cohérente avec l'époque {era_id}. Vérifiez laquelle est correcte.",
                          "year", good[0] if len(good) == 1 else None))
    elif len(good) >= 2:
        out.append(_issue("info", "multiple_dates", f"Plusieurs dates sont citées ({', '.join(map(str, good))}) : vérifiez celle de l'événement."))
    if re.search(r"\b(je crois|il paraît|il parait|peut-être|on dit que|je pense)\b", text, re.I):
        out.append(_issue("warning", "unverified", "Formulation incertaine (« je crois », « il paraît »...) : information à vérifier ou à sourcer."))
    if len(text.strip()) < 40:
        out.append(_issue("warning", "missing_info", "Texte très court : il manque probablement des détails (acteurs, lieu, impact)."))
    return out


def check_event(event: dict) -> list[dict]:
    out: list[dict] = []
    era_id, year = event.get("eraId", ""), event.get("year")
    if isinstance(year, int):
        if not MIN_YEAR <= year <= MAX_YEAR:
            out.append(_issue("error", "year_range", f"L'année {year} est hors de la plage {MIN_YEAR}–{MAX_YEAR}.", "year", max(MIN_YEAR, min(MAX_YEAR, year))))
        elif era_id.isdigit():
            lo, hi = year_range(era_id)
            if not lo <= year <= hi:
                out.append(_issue("error", "era_range", f"L'année {year} n'est pas dans l'époque {era_id} ({lo}–{hi}).", "year", min(hi, max(lo, year))))
    else:
        out.append(_issue("error", "missing", "Année manquante.", "year"))
    for f in ("answer",):
        if not event.get(f):
            out.append(_issue("error", "missing", "Réponse manquante.", f))
    if len(event.get("decoys", [])) != 3:
        out.append(_issue("error", "missing", "Il faut exactement 3 leurres.", "decoys"))
    ex = event.get("exhibit", {})
    for f, label in (("title", "titre"), ("description", "description"), ("descriptionFacile", "description facile"), ("impact", "impact"), ("room", "salle")):
        if not ex.get(f):
            out.append(_issue("warning", "missing", f"Fiche musée : {label} manquant(e).", f"exhibit.{f}"))
    posts = event.get("posts", [])
    if not 6 <= len(posts) <= 8:
        out.append(_issue("error", "missing", f"Il faut 6 à 8 posts (actuellement {len(posts)}).", "posts"))
    levels = {p.get("clueLevel") for p in posts}
    if not {1, 2, 3} <= levels:
        out.append(_issue("warning", "clue_levels", "Les trois niveaux d'indice (1, 2, 3) ne sont pas tous représentés.", "posts"))
    ans = tokens(event.get("answer", ""))
    banned = ANACHRONISMS.get(era_id, [])
    for i, p in enumerate(posts):
        c = p.get("content", "").lower()
        if p.get("clueLevel", 3) <= 2:
            hit = sorted(t for t in ans if t in c)
            if hit:
                out.append(_issue("warning", "leak", f"Le post {i + 1} (indice {p['clueLevel']}) révèle la réponse (« {hit[0]} »).", f"posts.{i}.content"))
        for b in banned:
            if (b in c) if b == "#" else re.search(r"(?<!\w)" + re.escape(b) + r"(?!\w)", c):
                out.append(_issue("warning", "anachronism", f"Anachronisme possible dans le post {i + 1} : « {b} » ne colle pas à l'époque {era_id}.", f"posts.{i}.content"))
                break
    return out


CHECKER_SYS = """Tu es l'agent VÉRIFICATEUR de DocAgent. Tu relis un événement de jeu et son document source.
Cherche : contradictions (dates, faits) entre le document et l'événement, informations manquantes, anachronismes (technologies/termes qui n'existent pas à l'époque du post),
posts d'indice 1 ou 2 qui révèlent la réponse, leurres trop faciles à écarter ou qui sont en fait corrects.
Schéma JSON : {"issues":[{"severity":"error|warning|info","code":"contradiction|missing|anachronism|leak|decoy|other","message":str (français, précis),"path":str|null (ex: "posts.2.content", "exhibit.description", "decoys"),"suggestion":str|null (nouvelle valeur texte pour ce path)}]}
Renvoie {"issues":[]} si tout va bien. N'invente pas de problèmes."""


def checker(event: dict | None, source_text: str, era_id: str) -> tuple[list[dict], dict]:
    t0 = time.perf_counter()
    issues = check_source(source_text, era_id) if source_text else []
    action = "règles (dates, champs, anachronismes, fuites d'indices)"
    if event:
        issues += check_event(event)
        try:
            res = call_llm(CHECKER_SYS, f"Époque : {era_id}\nDOCUMENT SOURCE :\n{source_text[:2500]}\n\nÉVÉNEMENT :\n{json.dumps(event, ensure_ascii=False)}", fast=True, temperature=0.1)
            known = {(i["path"], i["code"]) for i in issues}
            for it in res.get("issues", []):
                if not isinstance(it, dict) or not it.get("message"):
                    continue
                sev = it.get("severity") if it.get("severity") in ("error", "warning", "info") else "warning"
                path = it.get("path") or None
                code = it.get("code") or "other"
                if (path, code) in known:
                    continue
                sug = it.get("suggestion")
                issues.append(_issue(sev, code, str(it["message"]), path, sug if isinstance(sug, str) else None))
            action += " + analyse de cohérence par l'IA"
        except LLMUnavailable:
            action += " (analyse IA indisponible)"
    for n, it in enumerate(issues, 1):
        it["id"] = f"i{n}"
    return issues, _trace("checker", action, t0)


# ----------------------------------------------------------------- synthesizer
SYNTH_SYS = """Tu es l'agent SYNTHÉTISEUR de DocAgent. Tu produis un résumé structuré, factuel, en français, à partir des données fournies.
Schéma JSON : {"title": str, "summary": str (2-3 phrases), "key_points": [str], "points_of_attention": [str], "next_steps": [str]}"""


def synthesizer(kind: str, data: dict) -> tuple[dict, dict]:
    t0 = time.perf_counter()
    hint = {
        "verification": "Vérifie la fiche de musée : mets dans points_of_attention les erreurs, incohérences ou manques (liste vide si tout va bien).",
        "exhibit": "Résume cette fiche de musée pour un visiteur pressé.",
        "travel_report": "Rédige le rapport de voyage d'un voyageur temporel : bilan du score, souvenirs retrouvés, thèmes, et suggestions pour la suite.",
    }.get(kind, "")
    res = call_llm(SYNTH_SYS, f"Type de résumé : {kind}. {hint}\nDONNÉES :\n{json.dumps(data, ensure_ascii=False)[:8000]}", fast=True, temperature=0.2)
    for k in ("key_points", "points_of_attention", "next_steps"):
        res[k] = [str(x) for x in res.get(k, [])] if isinstance(res.get(k), list) else []
    res.setdefault("title", "Résumé")
    res.setdefault("summary", "")
    md = [f"# {res['title']}", "", res["summary"], ""]
    for label, k in (("Points clés", "key_points"), ("Points d'attention", "points_of_attention"), ("Prochaines étapes", "next_steps")):
        if res[k]:
            md += [f"## {label}"] + [f"- {x}" for x in res[k]] + [""]
    md.append("_Généré par IA, à valider par un humain._")
    res["markdown"] = "\n".join(md)
    return res, _trace("synthesizer", f"résumé structuré ({kind})", t0)


# ----------------------------------------------------------------- orchestrator
ORCH_SYS = """Tu es l'agent ORCHESTRATEUR de DocAgent. Tu routes la demande du curateur.
Intentions : "edit" (corriger / reformuler / simplifier / raccourcir un champ), "check" (vérifier la cohérence), "summarize" (résumer), "explain" (répondre à une question sur le contenu), "other".
Champs modifiables (paths) : "answer", "year", "decoys.0".."decoys.2", "posts.N.content" (N = 0..7), "exhibit.title", "exhibit.description", "exhibit.descriptionFacile", "exhibit.impact".
Schéma JSON : {"intent": str, "targets": [paths concernés, 4 maximum, vide si non applicable], "instruction": str (consigne de réécriture reformulée), "reply": str (réponse courte en français si intent explain/other, sinon "")}"""


def orchestrator(message: str, context: dict) -> tuple[dict, dict]:
    t0 = time.perf_counter()
    ev = context.get("event") or {}
    brief = {"era": ev.get("eraId"), "year": ev.get("year"), "answer": ev.get("answer"), "nb_posts": len(ev.get("posts", []))}
    res = call_llm(ORCH_SYS, f"Contexte : {json.dumps(brief, ensure_ascii=False)}\nDemande : {message}", fast=True, temperature=0)
    if res.get("intent") not in ("edit", "check", "summarize", "explain", "other"):
        res["intent"] = "other"
    res["targets"] = [t for t in res.get("targets", []) if isinstance(t, str)][:4]
    return res, _trace("orchestrator", f"routage de la demande → {res['intent']}", t0)


def get_path(obj, path: str):
    for part in path.split("."):
        try:
            obj = obj[int(part)] if isinstance(obj, list) else obj[part]
        except (KeyError, IndexError, ValueError, TypeError):
            return None
    return obj
