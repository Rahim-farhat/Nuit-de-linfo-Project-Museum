# Scrollons l'Histoire

> **Tes souvenirs du futur s'effacent. Pour les retrouver, scrolle les réseaux sociaux de chaque époque, de 2006 à 2046.**

Jeu web réalisé pendant la **Nuit de l'Info 2026**, accompagné de **DocAgent**, un assistant multi-agents pour les curateurs (défi *Quicky Prime*). DocAgent transforme un texte brut en souvenir jouable, vérifie sa cohérence et ne publie rien sans validation humaine.

![Page d'accueil](docs/screenshots/01-accueil.png)

## Sommaire

1. [Le concept](#le-concept)
2. [Comment jouer](#comment-jouer)
3. [Les cinq réseaux sociaux](#les-cinq-réseaux-sociaux)
4. [Le musée](#le-musée)
5. [DocAgent, l'espace curateur](#docagent-lespace-curateur)
6. [Défi Quicky Prime : critères et fonctionnalités](#défi-quicky-prime--critères-et-fonctionnalités)
7. [Architecture](#architecture)
8. [Installation et lancement](#installation-et-lancement)
9. [Accessibilité](#accessibilité)
10. [RGPD et AI Act](#rgpd-et-ai-act)
11. [Contenu et données](#contenu-et-données)

---

## Le concept

Le joueur est un **voyageur temporel** dont les souvenirs du futur disparaissent. Chaque manche le plonge dans un **faux fil de réseau social** d'une année donnée, entre 2006 et 2046. Les posts, les commentaires et même les publicités y parlent d'une grande **avancée de l'humanité** : réelle pour le passé (le boson de Higgs, la première image d'un trou noir…), inventée et positive pour le futur (un village sur la Lune, la fin du paludisme, un climat stabilisé…).

Le joueur lit, déduit et devine. Chaque bonne réponse débloque une **pièce du musée**.

- **15 événements**, soit **15 manches** jouées dans un ordre aléatoire.
- **5 réseaux sociaux** parodiques, un par décennie, chacun avec son interface, son argot et ses codes.
- Aucune image externe : tous les visuels sont des emojis sur des dégradés CSS, ou des illustrations dessinées en code.

---

## Comment jouer

### 1. Un tutoriel illustré

Au premier lancement, un tutoriel en 5 étapes présente l'histoire, le fil, les réponses, les points et le musée. Navigation : boutons, points cliquables, flèches ← → ; « Passer » ou Échap pour fermer. Le bouton **?** de la barre du haut le rouvre à tout moment.

| Étape 1 : l'histoire | Étape 2 : le fil d'indices |
|---|---|
| ![Tutoriel, étape 1](docs/screenshots/02-tutoriel-1.png) | ![Tutoriel, étape 2](docs/screenshots/03-tutoriel-2.png) |

### 2. Lire le fil

Chaque manche affiche le fil d'une année. Les posts sont triés du plus vague au plus explicite :

| Niveau d'indice | Ce qu'il contient |
|---|---|
| **1** | Une allusion lointaine (« un truc qui ressemble à un canard en caoutchouc… ») |
| **2** | Des détails concrets, sans jamais nommer l'événement |
| **3** | Presque la réponse |

La **barre du haut** affiche l'année (dans la couleur de l'époque), le réseau, la manche, le **bonus de rapidité**, le score, les 3 vies, l'accès au tutoriel et un bouton pour quitter. Une fine ligne lumineuse en bas indique la progression du voyage.

![Barre de jeu](docs/screenshots/05-hud.png)

### 3. Deviner

Le bouton flottant **« J'ai deviné ! »** affiche ce que rapporterait une bonne réponse à cet instant, puis ouvre 4 propositions mélangées : la bonne réponse et 3 leurres plausibles du même domaine et de la même période. On répond à la souris ou au clavier (touches **1 à 4** ou **A à D**).

| Les 4 propositions | Après une erreur |
|---|---|
| ![Choix de l'événement](docs/screenshots/06-choix.png) | ![Mauvaise réponse](docs/screenshots/07-choix-rate.png) |

Une mauvaise réponse est barrée, la carte tremble et le joueur perd une vie. Il peut retourner lire le fil et retenter sa chance.

### 4. Points et vies

| Situation | Points |
|---|---|
| Bonne réponse après 1 ou 2 posts lus | **+150** (100 + bonus 50) |
| Bonne réponse après 3 ou 4 posts lus | **+125** (100 + bonus 25) |
| Bonne réponse après 5 posts ou plus | **+100** |
| Mauvaise réponse | **−1 vie** (sur 3) ; à zéro, la partie s'arrête |

### 5. Débloquer un souvenir

Une bonne réponse affiche la **fiche du musée** correspondante, puis le bouton **Saut temporel →** lance une transition animée (compteur d'années et effet glitch, que l'on peut passer) vers la manche suivante.

![Souvenir débloqué](docs/screenshots/08-souvenir-debloque.png)

En fin de partie : score, nombre de souvenirs sauvés, meilleur score, accès au musée et bouton « Rejouer ».

---

## Les cinq réseaux sociaux

Chaque décennie a son réseau parodique : interface très proche de l'original, mais nom, logo et icônes inventés.

| Époque | Réseau | Inspiré de | Signes distinctifs |
|---|---|---|---|
| 2006 | **Facelook** | Facebook 2008 | Barre bleue, mur blanc, Tahoma 11 px, statuts à la 3e personne (« Julien est trop content »), « J'aime · Commenter », argot *MDR / kikoo* |
| 2016 | **Instapound** | Instagram 2016 | Stories à anneaux dégradés, photos carrées, « Aimé par X et 1 204 autres », hashtags |
| 2026 | **Z (ex-Twitteur)** | X / Twitter actuel | Mode sombre, onglets « Pour vous / Abonnements », badges certifiés, compteurs de réponses, reposts, likes et vues, tendances, *threads* et *ratio* |
| 2036 | **HoloFeed** | *Inventé* | Informatique spatiale : aurores, cartes en verre aux reflets irisés, cadres façon réalité augmentée, médias projetés en **hologrammes**, *neuro-likes* avec onde cérébrale, badge « IA vérifiée », score d'authenticité |
| 2046 | **MindShare** | *Inventé* | Technologie apaisée : papier crème, police à empattements, orbe qui « respire », **souvenirs partagés** reliés par un fil, émotions (*Nostalgie*, *Sérénité*…), **résonance émotionnelle** en forme d'onde au lieu de likes |

Chaque fil contient aussi des **commentaires** et des **fausses publicités** dans l'esprit de l'époque.

| 2006, Facelook | 2016, Instapound |
|---|---|
| ![Facelook](docs/screenshots/10-fil-2006-facelook.png) | ![Instapound](docs/screenshots/10-fil-2016-instapound.png) |
| **2026, Z (ex-Twitteur)** | **2036, HoloFeed** |
| ![Z](docs/screenshots/10-fil-2026-z.png) | ![HoloFeed](docs/screenshots/10-fil-2036-holofeed.png) |
| **2046, MindShare** | |
| ![MindShare](docs/screenshots/10-fil-2046-mindshare.png) | |

---

## Le musée

Les souvenirs débloqués sont exposés par **salle** (Cosmos, Machines, Vivant), avec une **frise chronologique** de 2006 à 2046 qui compte les découvertes par décennie. Les pièces non trouvées restent des **« ??? »**. Chaque pièce s'ouvre sur un **cartel de musée** (titre, année, description, impact). L'option **Lecture facile** le remplace par une version en phrases courtes et mots simples.

| La collection | Un cartel, en lecture facile |
|---|---|
| ![Musée](docs/screenshots/11-musee.png) | ![Cartel en lecture facile](docs/screenshots/12-musee-fiche-lecture-facile.png) |

La progression (souvenirs débloqués, meilleur score) est enregistrée dans le navigateur (`localStorage`).

---

## DocAgent, l'espace curateur

**DocAgent** (route `/curateur`, accessible depuis la carte « Espace curateur » de l'accueil) permet à un curateur de créer de nouveaux souvenirs à partir de notes, d'un article ou d'un PDF.

![DocAgent](docs/screenshots/20-docagent-accueil.png)

### Le parcours

**01 · Source.** On colle un texte ou on importe un document (`.txt`, `.md`, `.pdf`), puis on choisit l'époque du fil. Trois exemples préparés (dates contradictoires, texte complet, informations manquantes) permettent de tester tout de suite.

**02 · Les agents au travail.** Cinq agents s'enchaînent ; leur progression arrive en direct du serveur. Chaque étape est cliquable et montre ce que l'agent a produit et combien de temps il a mis.

| Pendant la génération | Résultat du vérificateur |
|---|---|
| ![Agents en cours](docs/screenshots/21-docagent-agents-en-cours.png) | ![Agents terminés](docs/screenshots/22-docagent-agents-termines.png) |

| Étape | Agent | Rôle |
|---|---|---|
| Analyse | **Analyste** | Extrait l'événement, l'année, la salle, les faits et les mots-clés |
| Recherche | **Chercheur** | Cherche dans les données du jeu les doublons et les conflits de chronologie |
| Rédaction | **Rédacteur** | Écrit l'événement complet : 6 à 8 posts dans le style de l'époque avec niveaux d'indice, 3 leurres, fiche du musée (description et lecture facile) |
| Vérification | **Vérificateur** | Règles automatiques et analyse par IA : année dans 2006–2046 et dans l'époque, champs manquants, contradictions, anachronismes (un tweet en 2006…), indices 1–2 qui révèlent la réponse |
| Correction | **Correcteur** | Fait réécrire ce qui est réparable, puis fait revérifier |

Un **orchestrateur** analyse les demandes du chat et les transmet au bon agent ; un **synthétiseur** produit les résumés.

**03 · Points relevés.** Chaque problème est classé (erreur, attention, info) et peut être corrigé en un clic (« Appliquer la suggestion » ou « Proposer une correction »). Sur l'exemple « en 2052 je crois… ça a marché en 2031 », DocAgent signale la date hors chronologie, la contradiction entre les deux dates et la formulation incertaine :

![Points relevés](docs/screenshots/23-docagent-points-releves.png)

**04 · Aperçu dans le jeu.** Le souvenir généré s'affiche dans le **vrai fil du jeu**, avec son cartel de musée.

![Aperçu](docs/screenshots/24-docagent-apercu.png)

**05 · Relecture.** Tous les champs sont modifiables. **Chaque modification** (la vôtre, une suggestion ou une proposition du chat) s'affiche d'abord en **différences mot à mot**, à **accepter ou refuser**. Rien n'est appliqué sans accord.

![Diff d'une suggestion](docs/screenshots/25-docagent-diff-suggestion.png)

**Demandez à DocAgent.** Un chat en langage naturel (« simplifie la description », « vérifie la cohérence », « résume l'événement »…). Ses propositions arrivent elles aussi en diff.

| Le chat | Sa proposition, en diff |
|---|---|
| ![Chat](docs/screenshots/26-docagent-chat.png) | ![Diff du chat](docs/screenshots/27-docagent-diff-chat.png) |

**06 · Résumé structuré.** Un résumé avec points clés, points d'attention et prochaines étapes.

![Résumé](docs/screenshots/28-docagent-resume.png)

**07 · Export et publication.** Export en **JSON** ou en **Markdown**. La publication dans le jeu exige de cocher **« J'ai relu et validé »** et qu'aucune modification ne soit en attente.

![Export et publication](docs/screenshots/29-docagent-export-publication.png)

**Ce qu'ont fait les agents.** Le journal de chaque intervention : agent, action et durée.

![Journal des agents](docs/screenshots/30-docagent-journal.png)

### Intégration au jeu

Des composants prêts à brancher dans le jeu sont fournis (voir [`frontend/src/features/docagent/INTEGRATION.md`](frontend/src/features/docagent/INTEGRATION.md)) :

- **Assistant DocAgent** sur un cartel du musée : lecture facile, corriger, reformuler, vérifier, résumer, mini-chat ; les changements acceptés sont gardés dans le navigateur.
- **Rapport de voyage** en fin de partie : bilan structuré, export Markdown et impression en PDF.
- **`loadCustomEvents()`** charge les souvenirs publiés par les curateurs et renvoie une liste vide si le serveur est éteint : le jeu ne casse jamais.

### API (FastAPI)

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/health` | État du serveur et de la clé IA |
| POST | `/upload` | `.txt` / `.md` / `.pdf` → texte (traité en mémoire) |
| POST | `/generate-event` | Chaîne complète : analyste → chercheur → rédacteur → vérificateur → correction |
| POST | `/generate-event/stream` | Même chaîne, progression envoyée en direct (NDJSON) |
| POST | `/edit` | Réécriture ciblée d'un texte selon une consigne |
| POST | `/chat` | Demande en langage naturel, routée par l'orchestrateur |
| POST | `/summarize` | Résumé structuré (événement, vérification, rapport de voyage) |
| POST | `/publish` | Publie un événement **validé par un humain** dans `data/custom-events.json` |
| GET | `/events/custom` | Liste des événements publiés |

---

## Défi Quicky Prime : critères et fonctionnalités

| Critère | Où le voir |
|---|---|
| Analyser le contenu | Analyste (étape 02), aperçu dans le jeu (04) |
| Améliorer la rédaction (corriger, reformuler, simplifier) | Chat, « Proposer une correction », assistant du musée (lecture facile, corriger, reformuler) |
| Vérifier la cohérence (contradictions, informations manquantes) | Vérificateur : règles et IA (03) |
| Structurer un texte non structuré | « Générer le souvenir » : une note en vrac devient un événement complet |
| Résumer et exporter | Résumé structuré (06), export JSON / Markdown (07), rapport de voyage en PDF |
| Accepter un texte ou un document | Zone de texte et import `.txt` / `.md` / `.pdf` (01) |
| Discuter en langage naturel | « Demandez à DocAgent » |
| Corrections ciblées | Corrections par champ, depuis un problème ou le chat |
| Afficher les problèmes | Liste classée par gravité (03) |
| Aperçu des changements **avant** validation | Diff mot à mot, accepter ou refuser (05) |
| Architecture multi-agents | 6 agents spécialisés et un orchestrateur, avec traces |
| Validation humaine avant publication | Case « J'ai relu et validé », refus côté serveur sans validation |

---

## Architecture

```mermaid
flowchart LR
  U[Joueur / Curateur] --> F[Front React]
  F -- "/api" --> N[nginx]
  N --> API[FastAPI DocAgent]
  API --> O[Orchestrateur]
  API --> A[Analyste] --> R[Chercheur] --> W[Rédacteur] --> C[Vérificateur] --> X[Correction]
  O --> S[Synthétiseur]
  R -. lecture .-> D[(data/events.json)]
  API -- "validation humaine" --> P[(data/custom-events.json)]
  A & W & C & S & O -. LLM .-> G[Groq]
```

| Partie | Technologies |
|---|---|
| Front | Vite, React, TypeScript, Tailwind CSS, Framer Motion, React Router |
| DocAgent | Python, FastAPI, SDK Groq (`openai/gpt-oss-120b`, et `openai/gpt-oss-20b` pour les tâches rapides), pypdf |
| Déploiement | Docker Compose : nginx sert le front et redirige `/api` vers DocAgent |

```
musee2046/
├── frontend/                 application React
│   └── src/
│       ├── pages/            Accueil, Jeu, Musée
│       ├── components/
│       │   ├── feeds/        les 5 réseaux sociaux (+ commentaires, pubs)
│       │   └── game/         barre de jeu, choix, tutoriel
│       ├── services/content.ts   seul point d'accès aux données
│       └── features/docagent/    espace curateur et composants d'intégration
├── docagent/                 API FastAPI multi-agents
│   ├── main.py               routes
│   ├── agents.py             les agents (un prompt système chacun)
│   └── llm.py                appel Groq, mode JSON, une relance si JSON invalide
├── data/
│   ├── eras.json, events.json    contenu du jeu
│   └── demo-docs/            textes de test avec erreurs volontaires
├── docs/screenshots/         captures de ce README
└── docker-compose.yml
```

---

## Installation et lancement

### Prérequis

Node 20 ou plus récent, Python 3.11 ou plus récent, et une clé API [Groq](https://console.groq.com).

### Le jeu

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # vérification des types et build de production
```

### DocAgent

```bash
cd docagent
python -m venv .venv
.venv\Scripts\activate             # Windows  (macOS / Linux : source .venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env             # puis renseigner GROQ_API_KEY
uvicorn main:app --port 8000
```

Ouvrir ensuite http://localhost:5173/curateur. Le jeu fonctionne sans DocAgent ; seul l'espace curateur a besoin du serveur.

### Avec Docker

```bash
docker compose up --build          # http://localhost:8080
```

### Variables d'environnement (`docagent/.env`)

| Variable | Rôle |
|---|---|
| `GROQ_API_KEY` | Clé API Groq (**ne jamais la committer**, le fichier est ignoré par git) |
| `GROQ_MODEL` | Modèle principal (défaut `openai/gpt-oss-120b`) |
| `GROQ_FAST_MODEL` | Modèle rapide (défaut `openai/gpt-oss-20b`) |
| `CORS_ORIGINS` | Adresse(s) du front déployé, séparées par des virgules (inutile en local) |

Côté front, `VITE_DOCAGENT_URL` indique l'adresse de l'API (défaut `http://localhost:8000`, `/api` avec Docker).

### Mise en ligne gratuite (Render + Vercel)

La clé Groq reste **uniquement côté serveur** (variable d'environnement de l'hébergeur, jamais dans le front ni dans git).

1. **API sur Render** : *New → Blueprint* sur ce dépôt (utilise `render.yaml`), ou *Web Service* avec racine `musee2046/docagent`. Renseigner `GROQ_API_KEY` dans le tableau de bord. Vérifier `https://<service>.onrender.com/health`.
2. **Front sur Vercel** : importer le dépôt avec la racine `musee2046/frontend` (le `frontend/vercel.json` redirige les routes vers `index.html`). Ajouter `VITE_DOCAGENT_URL` = l'URL Render.
3. Retourner sur Render et renseigner `CORS_ORIGINS` = l'URL Vercel, puis redéployer l'API.

Limites du plan gratuit : l'API se met en veille après environ 15 min (réveil de 30 à 60 s, ouvrir `/health` avant une démo) et son disque est effacé à chaque redémarrage, donc les souvenirs publiés ne persistent pas. Le jeu fonctionne sans l'API.

---

## Accessibilité

- Navigation complète au clavier, focus visible, Échap ferme les fenêtres, focus gardé dans les fenêtres ouvertes.
- Raccourcis pour répondre (1–4 / A–D) et pour naviguer dans le tutoriel (← →).
- Textes alternatifs sur tous les visuels et les illustrations ; annonces vocales (`aria-live`) des résultats, des erreurs et de la progression des agents.
- **Lecture facile** des cartels du musée.
- Respect de `prefers-reduced-motion` : les animations s'arrêtent si le système le demande.

---

## RGPD et AI Act

- **Aucun stockage des documents** : textes et fichiers sont traités en mémoire, jamais enregistrés ni journalisés.
- **Seul un événement validé** par un humain est écrit, dans `data/custom-events.json`. Le document source n'est jamais conservé.
- **Transparence** : chaque contenu produit par l'IA porte l'étiquette « Généré par IA ».
- **Contrôle humain** : rien n'est appliqué sans « Accepter », rien n'est publié sans « J'ai relu et validé » ; le serveur refuse toute publication non validée.
- **Données minimales** : seul le texte nécessaire est envoyé au fournisseur d'IA ; la clé API reste côté serveur.
- **Sans IA** : si le fournisseur ne répond pas, les vérifications par règles (dates, champs, anachronismes) fonctionnent quand même.

---

## Contenu et données

- **`data/eras.json`** : les 5 époques (identifiant, nom du réseau, année, futur ou passé).
- **`data/events.json`** : les 15 événements, avec pour chacun l'année, la réponse, 3 leurres, 6 à 8 posts (auteur fictif, contenu, média, niveau d'indice) et la fiche du musée (titre, salle, description, lecture facile, impact). Le fichier est généré par `node tools/build-data.mjs`, qui l'écrase : modifiez le script plutôt que le JSON.
- **`data/demo-docs/`** : 3 textes de test avec erreurs volontaires (date impossible, informations manquantes, contradictions) pour DocAgent.
- **`data/custom-events.json`** : souvenirs publiés par les curateurs (créé à la première publication).
- Ton positif, utilisateurs fictifs, aucune politique. Les événements passés sont réels, les événements futurs sont inventés.
