"""Thin Groq wrapper: JSON mode + one retry on invalid JSON. Nothing is logged or stored."""
import json
import os

from dotenv import load_dotenv

load_dotenv()


class LLMUnavailable(Exception):
    """No API key, or the provider failed."""


def _client():
    key = os.getenv("GROQ_API_KEY", "").strip()
    if not key or key.startswith("your_"):
        raise LLMUnavailable("GROQ_API_KEY manquante (voir docagent/.env.example).")
    from groq import Groq

    return Groq(api_key=key)


def call_llm(system: str, user: str, fast: bool = False, max_tokens: int = 4096, temperature: float = 0.4) -> dict:
    model = os.getenv("GROQ_FAST_MODEL" if fast else "GROQ_MODEL", "llama-3.1-8b-instant" if fast else "llama-3.3-70b-versatile")
    client = _client()
    messages = [
        {"role": "system", "content": system + "\nRéponds UNIQUEMENT par un objet JSON valide."},
        {"role": "user", "content": user},
    ]
    last_err: Exception | None = None
    for attempt in range(2):
        try:
            res = client.chat.completions.create(
                model=model,
                messages=messages,
                response_format={"type": "json_object"},
                temperature=temperature if attempt == 0 else 0,
                max_tokens=max_tokens,
            )
            return json.loads(res.choices[0].message.content or "{}")
        except json.JSONDecodeError as e:  # retry once on bad JSON
            last_err = e
            messages.append({"role": "user", "content": "Ta réponse n'était pas un JSON valide. Renvoie uniquement le JSON."})
        except Exception as e:  # provider/network error
            raise LLMUnavailable(f"Erreur du fournisseur IA : {type(e).__name__}") from e
    raise LLMUnavailable(f"JSON invalide après nouvel essai : {last_err}")
