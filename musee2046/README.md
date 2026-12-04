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
