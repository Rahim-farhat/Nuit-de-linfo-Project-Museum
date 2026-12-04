# DocAgent (Quicky Prime, Nuit de l'Info 2026)

Backend FastAPI multi-agents pour l'espace curateur (`/curateur` dans le jeu).

```bash
cd docagent
python -m venv .venv && .venv\Scripts\activate      # Windows
pip install -r requirements.txt
copy .env.example .env                               # puis renseigner GROQ_API_KEY
uvicorn main:app --reload --port 8000
```

Frontend : `cd frontend && npm run dev` puis http://localhost:5173/curateur

## Agents
orchestrator (routage du chat) · analyst (extraction) · researcher (doublons dans `data/`) · checker (règles + IA) · writer (génération / réécriture) · synthesizer (résumés).

## Critères du défi → fonctionnalités
| Critère | Où |
|---|---|
| Analyser le contenu | analyst + aperçu |
| Améliorer la rédaction | writer (`/edit`, chat « simplifie… ») |
| Cohérence | checker (dates, champs, anachronismes, fuites d'indices) |
| Structurer un texte brut | `/generate-event` → événement complet |
| Résumer + exporter | `/summarize`, export JSON / Markdown |

## RGPD / AI Act
Documents traités en mémoire, jamais stockés ni journalisés. Sorties IA étiquetées « Généré par IA ». `/publish` exige une validation humaine explicite et n'écrit que l'événement validé dans `data/custom-events.json`.
