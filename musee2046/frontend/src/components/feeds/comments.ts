import type { Author, Comment, Post } from '../../types'

interface EraPool {
  personas: Author[]
  lines: string[]
  times: string[]
}

const ERA_COMMENTS: Record<string, EraPool> = {
  '2006': {
    personas: [
      { name: 'Sophie', handle: 'soso_du_77', avatarEmoji: '🌷' },
      { name: 'Nico', handle: 'nico_du_06', avatarEmoji: '🎮' },
      { name: 'Charline', handle: 'charline_m', avatarEmoji: '🐱' },
      { name: 'Alex', handle: 'alex_pop', avatarEmoji: '🎸' },
      { name: 'JB', handle: 'jb_du_lycee', avatarEmoji: '🏀' },
    ],
    lines: [
      'kikoo lol 😄',
      'MDR jsuis plié',
      'tro bien sa !!',
      't ki pour savoir ça ?',
      'signe mon skyblog stp',
      'g vu sa au JT hier !!',
      '1er !!!',
      'reviens sur msn on cause',
      'sa rox la science',
      'mon père dit que c\'est bidon mais j\'y crois',
      'jsuis en cours, tais-toi 😂',
      'g mis sa sur mon skyblog',
    ],
    times: ['il y a 2 heures', 'il y a 1 heure', 'il y a 30 minutes', 'il y a 10 minutes'],
  },
  '2016': {
    personas: [
      { name: 'Léna', handle: 'lena.rt', avatarEmoji: '🍕' },
      { name: 'Théo', handle: 'theo.png', avatarEmoji: '🛹' },
      { name: 'Manon', handle: 'manon_chou', avatarEmoji: '🐼' },
      { name: 'Raf', handle: 'raf.street', avatarEmoji: '🌵' },
      { name: 'Jade', handle: 'jade___m', avatarEmoji: '🦋' },
    ],
    lines: [
      'omg 😍😍',
      'TROP bien ce post',
      'ça c\'est du shot 🔥',
      'objectifs ✨',
      'j\'ai vu ça sur Buzzfeed ce matin !',
      'fake ou pas ? 😂',
      'ça me dépasse mais j\'adore',
      '#goals',
      'la qualité de la photo 😭',
      'tague quelqu\'un qui ferait ça',
      'jelike et je repartage',
      'stylééé 😱',
    ],
    times: ['2 h', '1 h', '45 min', '12 min'],
  },
  '2026': {
    personas: [
      { name: 'Ilyes', handle: 'ilyes_dz', avatarEmoji: '⚡' },
      { name: 'Capucine', handle: 'capu_cine', avatarEmoji: '🎬' },
      { name: 'Roméo', handle: 'romeo_data', avatarEmoji: '📊' },
      { name: 'Salomé', handle: 'salome_rt', avatarEmoji: '🌊' },
      { name: 'Dr Cypher', handle: 'dr_cypher', avatarEmoji: '🥼' },
    ],
    lines: [
      'ratio',
      'source ? sinon fake',
      'on est VRAIMENT en 2026…',
      'j\'ai vérifié, c\'est confirmé 👀',
      'mdr on vit dans une simulation',
      'impressionnant, aucun mot',
      'ça va changer nos vies ce truc',
      'preuves ou rien',
      'je veux les mêmes',
      'copié-collé de 2030, vu mille fois',
      'ajouté à ma liste 📝',
      'le futur est là, il est bizarre',
    ],
    times: ['2 h', '1 h', '30 min', '6 min'],
  },
  '2036': {
    personas: [
      { name: 'Vega', handle: 'vega_stream', avatarEmoji: '🛰️' },
      { name: 'Lumen', handle: 'lumen_ix', avatarEmoji: '💠' },
      { name: 'Nao', handle: 'nao_dream', avatarEmoji: '🤍' },
      { name: 'Iris-2', handle: 'iris_deux', avatarEmoji: '🌈' },
      { name: 'Kappa', handle: 'kappa_wave', avatarEmoji: '🌀' },
    ],
    lines: [
      'zen-max ✨',
      'neuro-vibe à fond, merci',
      'oufre, j\'y crois toujours pas',
      'trop lumi ce post',
      'synchro parfaite avec mon holo',
      'partagé en boucle dans ma sphère',
      'calibré 🌐',
      'mon grand-père racontait exactement ça',
      'je l\'ai vécu, c\'était magique',
      'merci pour ce partage 🙏',
      'archivé dans ma mémoire nuagique',
      'vibe pure, sans filtre',
    ],
    times: ['2 h', '1 h', '40 min', '8 min'],
  },
  '2046': {
    personas: [
      { name: 'Aliénor', handle: 'alienor', avatarEmoji: '🌷' },
      { name: 'Malo', handle: 'malb', avatarEmoji: '🍂' },
      { name: 'June', handle: 'june', avatarEmoji: '🌫️' },
      { name: 'Cassian', handle: 'cassian', avatarEmoji: '🕯️' },
      { name: 'Ninon', handle: 'ninon', avatarEmoji: '🌾' },
    ],
    lines: [
      'je garde ce souvenir précieusement',
      'ça me rappelle quelque chose…',
      'merci de le partager avec nous',
      'j\'ai ressenti la même chose',
      'un souvenir qui apaise',
      'comme si j\'y étais, encore',
      'mes arrière-grands-parents en parlaient',
      'il a sa place au musée, celui-là',
      'tendre. simplement tendre',
      'n\'oublions jamais ce moment',
      'je le relis chaque matin',
      'un écho qui fait du bien',
    ],
    times: ['ce matin', 'hier', 'cette semaine', 'il y a un instant'],
  },
}

function seedFrom(id: string): number {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function rngFrom(seed: number): () => number {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function getComments(post: Post, eraId: string): Comment[] {
  const pool = ERA_COMMENTS[eraId] ?? ERA_COMMENTS['2026']
  const rng = rngFrom(seedFrom(post.id))
  const count = 2 + Math.floor(rng() * 2)
  const usedLines = new Set<number>()
  return Array.from({ length: count }, () => {
    const persona = pool.personas[Math.floor(rng() * pool.personas.length)]
    let li = Math.floor(rng() * pool.lines.length)
    while (usedLines.has(li)) li = (li + 1) % pool.lines.length
    usedLines.add(li)
    return {
      author: persona,
      text: pool.lines[li],
      likes: Math.floor(rng() * 30),
      timeLabel: pool.times[Math.floor(rng() * pool.times.length)],
    }
  })
}
