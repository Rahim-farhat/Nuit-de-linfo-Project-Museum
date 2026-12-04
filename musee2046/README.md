# Musée 2046

Jeu web (Nuit de l'Info) : des voyageurs temporels dont les souvenirs du futur s'effacent devinent, à travers de faux fils de réseaux sociaux de 2006 à 2046, les grandes avancées de l'humanité. Chaque bonne réponse débloque une pièce du musée.

## Lancer

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # vérifie les types + build de production
```

## Structure

- `frontend/` : app Vite + React + TypeScript + Tailwind + Framer Motion
- `data/eras.json`, `data/events.json` : contenu (5 époques, 15 événements)
- `tools/build-data.mjs` : génère les JSON (`node tools/build-data.mjs`) ; on peut aussi éditer les JSON directement
- Tout accès au contenu passe par `frontend/src/services/content.ts` (point de remplacement pour un futur backend IA)

## Routes

`/` accueil · `/jeu` partie · `/musee` musée · `/curateur` espace curateur (placeholder DocAgent)

## Stockage

`localStorage` : `musee2046.unlocked` (ids des expositions) et `musee2046.best` (meilleur score).

## DocAgent (défi Quicky Prime)

Assistant multi-agents pour curateurs : transforme un texte brut en souvenir jouable, détecte les incohérences, propose des corrections en diff et ne publie qu'après validation humaine. Backend dans `docagent/`, UI dans `frontend/src/features/docagent/` (route `/curateur`). Intégration au jeu : `frontend/src/features/docagent/INTEGRATION.md`.

```mermaid
flowchart LR
  U[Curateur] --> UI[CuratorPage / DocAgentButton]
  UI -- "/api" --> N[nginx]
  N --> API[FastAPI docagent]
  API --> O[Orchestrateur]
  O --> A[Analyste] --> R[Chercheur] --> W[Rédacteur] --> C[Vérificateur] --> W
  O --> S[Synthétiseur]
  R -. lecture .-> D[(data/events.json)]
  API -- "validation humaine" --> P[(data/custom-events.json)]
  A & W & C & S & O -. LLM .-> G[Groq]
```

| Critère du défi | Fonctionnalité |
|---|---|
| Analyser le contenu | Analyste + aperçu du fil de jeu |
| Améliorer la rédaction | Lecture facile / Corriger / Reformuler (diff accepter-refuser) |
| Vérifier la cohérence | Vérificateur : dates, champs manquants, anachronismes, indices révélateurs |
| Structurer un texte brut | « Générer le souvenir » → événement complet |
| Résumer + exporter | Résumé structuré, export JSON / Markdown, rapport de voyage (PDF via impression) |
| Chat en langage naturel | « Demandez à DocAgent » (orchestrateur) |
| Aperçu avant validation | Diff mot à mot, case « J'ai relu et validé » |

Textes de test avec erreurs plantées : `data/demo-docs/`.

**RGPD / AI Act** : documents traités en mémoire, jamais stockés ni journalisés ; seul l'événement validé par un humain est écrit dans `data/custom-events.json` ; sorties IA étiquetées « Généré par IA » ; aucune publication sans validation ; clé API uniquement dans `docagent/.env` (ignoré par git, modèle dans `.env.example`) ; seul le texte nécessaire part vers Groq.

**Docker** : `docker compose up --build` → http://localhost:8080 (`/` → front, `/api` → docagent).
