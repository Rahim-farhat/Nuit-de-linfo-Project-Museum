# Intégration DocAgent dans le jeu

Aucun fichier du jeu n'a été modifié. Voici les lignes exactes à ajouter (4 endroits).
Si le backend est éteint, tout continue de fonctionner (les boutons affichent seulement une erreur).

## 1. `DocAgentButton` dans le détail d'une exposition (`pages/Museum.tsx`)

```tsx
import DocAgentButton from '../features/docagent/DocAgentButton'
import { withOverrides } from '../features/docagent/overrides'
```

Dans la modale, après le bouton « Fermer » (ou à côté) :

```tsx
<div className="mt-3"><DocAgentButton exhibit={open.exhibit} /></div>
```

Pour afficher les textes acceptés par l'humain, remplacer `open.exhibit` par `withOverrides(open.exhibit)` dans le contenu de la modale
(ex. `const ex = withOverrides(open.exhibit)` puis utiliser `ex.description`, `ex.descriptionFacile`, `ex.impact`).

## 2. `TravelReportButton` sur l'écran de fin (`pages/Game.tsx`, bloc `phase === 'end'`)

```tsx
import TravelReportButton from '../features/docagent/TravelReportButton'
import { getEvents } from '../services/content'
import { getUnlocked } from '../lib/storage'
```

Dans le `<div className="flex flex-wrap justify-center gap-3">` des boutons de fin :

```tsx
<TravelReportButton
  score={score}
  unlockedExhibits={getEvents().filter((e) => getUnlocked().includes(e.id)).map((e) => e.exhibit)}
/>
```

## 3. Événements personnalisés dans `services/content.ts`

```ts
import { loadCustomEvents } from '../features/docagent/customEvents'

let custom: GameEvent[] = []
export async function initCustomEvents(): Promise<void> {
  custom = await loadCustomEvents() // [] si le backend est hors ligne
}
```

Puis remplacer le corps de `getEvents()` par `return [...events, ...custom]`, et dans `getEventsByEra` utiliser `getEvents()` au lieu de `events`
(`getEvent` aussi). Enfin, dans `main.tsx`, avant le rendu :

```tsx
import { initCustomEvents } from './services/content'
initCustomEvents().finally(() => ReactDOM.createRoot(/* … */).render(/* … */))
```

(`loadCustomEvents` valide la forme des événements et expire après 2 s : un événement mal formé ou un backend lent ne casse jamais le jeu.)

## 4. Lien « Créer un souvenir » sur l'accueil (`pages/Home.tsx`)

À côté du lien « Mon musée » :

```tsx
<Link to="/curateur" className="rounded-full border-2 border-violet-300 px-8 py-4 text-lg font-bold hover:bg-white/10">
  Créer un souvenir
</Link>
```

## Variable d'environnement

`VITE_DOCAGENT_URL` (défaut `http://localhost:8000`). Avec Docker : `/api`.
