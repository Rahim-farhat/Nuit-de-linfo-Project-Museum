import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Modal from '../Modal'
import { ERA_ACCENT, Heart } from './theme'

const KEY = 'musee2046.tutorialSeen'

export function hasSeenTutorial(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

function markSeen() {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    /* storage unavailable */
  }
}

/* ---------- illustrations (drawn in code, no external images) ---------- */

const frame = 'relative mx-auto flex h-56 w-full max-w-sm items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02]'

function IllusTimeline() {
  const years = Object.keys(ERA_ACCENT)
  return (
    <div className={frame} role="img" aria-label="Une ligne du temps de 2006 à 2046 parcourue par un voyageur">
      <div aria-hidden="true" className="absolute top-8 text-5xl">🕰️</div>
      <div aria-hidden="true" className="relative mt-16 w-[85%]">
        <div className="absolute left-0 right-0 top-1/2 h-px bg-white/20" />
        <motion.div
          className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-white shadow-[0_0_14px_4px_rgba(255,255,255,.6)]"
          animate={{ left: ['0%', '97%'] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', repeatType: 'reverse' }}
        />
        <div className="relative flex justify-between">
          {years.map((y) => (
            <span key={y} className="flex flex-col items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: ERA_ACCENT[y].color, boxShadow: `0 0 10px ${ERA_ACCENT[y].glow}` }} />
              <span className="font-mono text-[11px]" style={{ color: ERA_ACCENT[y].color }}>{y}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function MiniPost({ emoji, level, clarity }: { emoji: string; level: number; clarity: string }) {
  return (
    <div className={`flex items-center gap-2 rounded-xl bg-white/[0.07] p-2 ${clarity}`}>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm">{emoji}</span>
      <span className="flex flex-1 flex-col gap-1">
        <span className="h-1.5 w-4/5 rounded-full bg-white/40" />
        <span className="h-1.5 w-3/5 rounded-full bg-white/25" />
      </span>
      <span className="rounded-full bg-amber-300/90 px-1.5 py-0.5 font-mono text-[9px] font-bold text-black">indice {level}</span>
    </div>
  )
}

function IllusFeed() {
  return (
    <div className={frame} role="img" aria-label="Un fil de posts : les premiers indices sont flous, les derniers presque explicites">
      <div aria-hidden="true" className="flex h-48 w-44 flex-col gap-2 rounded-[1.6rem] border-4 border-white/15 bg-black/40 p-2.5">
        <MiniPost emoji="😎" level={1} clarity="opacity-50 blur-[1px]" />
        <MiniPost emoji="📷" level={2} clarity="opacity-75" />
        <MiniPost emoji="🔭" level={3} clarity="ring-1 ring-amber-300/60" />
      </div>
      <motion.span
        aria-hidden="true"
        className="absolute right-10 text-2xl text-white/70"
        animate={{ y: [-10, 10, -10] }}
        transition={{ duration: 1.6, repeat: Infinity }}
      >
        ↓
      </motion.span>
    </div>
  )
}

function IllusChoices() {
  const cards = [
    { l: 'A', t: 'Ondes gravitationnelles', s: 'out' },
    { l: 'B', t: 'Photo d’un trou noir', s: 'ok' },
    { l: 'C', t: 'Planètes TRAPPIST-1', s: '' },
    { l: 'D', t: 'Face cachée de la Lune', s: '' },
  ]
  return (
    <div className={frame} role="img" aria-label="Quatre réponses : une mauvaise barrée, la bonne en vert">
      <div aria-hidden="true" className="grid w-[85%] grid-cols-2 gap-2">
        {cards.map((c) => (
          <motion.div
            key={c.l}
            animate={c.s === 'ok' ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 1.6, repeat: Infinity }}
            className={`flex items-center gap-2 rounded-xl border p-2 text-[11px] leading-tight ${
              c.s === 'ok' ? 'border-emerald-400 bg-emerald-400/15 text-white' : c.s === 'out' ? 'border-red-500/30 text-white/30 line-through' : 'border-white/10 bg-white/[0.05] text-white/80'
            }`}
          >
            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-bold ${c.s === 'ok' ? 'bg-emerald-400 text-black' : c.s === 'out' ? 'bg-red-500/20 text-red-400' : 'bg-white/10'}`}>
              {c.s === 'ok' ? '✓' : c.s === 'out' ? '✕' : c.l}
            </span>
            {c.t}
          </motion.div>
        ))}
      </div>
      <span aria-hidden="true" className="absolute bottom-3 rounded-full bg-amber-400 px-4 py-1 text-xs font-black text-black">J'ai deviné !</span>
    </div>
  )
}

function IllusPoints() {
  const rows = [
    { posts: '1–2 posts lus', pts: '+150', w: '100%' },
    { posts: '3–4 posts lus', pts: '+125', w: '80%' },
    { posts: '5 posts et plus', pts: '+100', w: '62%' },
  ]
  return (
    <div className={frame} role="img" aria-label="Points : plus 150 si tu réponds après 2 posts, 125 après 4, sinon 100. Trois vies, une erreur coûte une vie.">
      <div aria-hidden="true" className="w-[82%] space-y-2.5">
        {rows.map((r, i) => (
          <div key={r.pts} className="flex items-center gap-3">
            <span className="w-24 shrink-0 text-[11px] text-white/60">{r.posts}</span>
            <motion.span
              className="flex h-6 items-center justify-end rounded-full bg-gradient-to-r from-amber-500/40 to-amber-300 pr-2 font-mono text-[11px] font-bold text-black"
              initial={{ width: 0 }}
              animate={{ width: r.w }}
              transition={{ delay: 0.15 * i, duration: 0.6 }}
            >
              {r.pts}
            </motion.span>
          </div>
        ))}
        <div className="flex items-center justify-center gap-3 pt-3">
          <span className="flex gap-0.5"><Heart full className="h-5 w-5" /><Heart full className="h-5 w-5" /><Heart full={false} className="h-5 w-5" /></span>
          <span className="text-[11px] text-rose-300">une erreur = une vie</span>
        </div>
      </div>
    </div>
  )
}

function IllusMuseum() {
  return (
    <div className={frame} role="img" aria-label="Une fiche de musée débloquée à côté de deux souvenirs encore verrouillés">
      <div aria-hidden="true" className="flex items-center gap-3">
        <motion.div
          initial={{ rotate: -6, y: 10, opacity: 0 }}
          animate={{ rotate: -3, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 120 }}
          className="w-40 border-4 border-double border-[#3d3326] bg-[#fbf6ea] p-3 text-[#3d3326]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          <p className="text-[8px] uppercase tracking-widest">Salle du Cosmos</p>
          <p className="mt-1 text-sm font-bold leading-tight">Le premier portrait d'un trou noir</p>
          <p className="text-[10px] italic">2019</p>
          <div className="mt-2 space-y-1"><div className="h-1 rounded bg-[#3d3326]/30" /><div className="h-1 w-4/5 rounded bg-[#3d3326]/30" /></div>
        </motion.div>
        <div className="flex flex-col gap-2">
          {[0, 1].map((i) => (
            <div key={i} className="flex h-14 w-16 items-center justify-center rounded-lg border-2 border-dashed border-white/25 font-mono text-white/40">???</div>
          ))}
        </div>
      </div>
    </div>
  )
}

const STEPS = [
  {
    title: 'Tes souvenirs du futur s’effacent',
    text: 'Tu es un voyageur temporel. Pour sauver tes souvenirs, tu vas traverser les époques, de 2006 à 2046, à travers leurs réseaux sociaux.',
    Illus: IllusTimeline,
  },
  {
    title: 'Scrolle le fil d’actualité',
    text: 'Chaque manche montre un fil de l’époque. Les posts cachent une grande avancée de l’humanité : les premiers indices sont vagues, les suivants de plus en plus clairs.',
    Illus: IllusFeed,
  },
  {
    title: 'Devine l’événement',
    text: 'Dès que tu as une idée, appuie sur « J’ai deviné ! » et choisis parmi 4 réponses. Raté ? La réponse est barrée et tu peux continuer à lire.',
    Illus: IllusChoices,
  },
  {
    title: 'Réponds tôt, gagne plus',
    text: 'Une bonne réponse rapporte 100 points, plus un bonus si tu as lu peu de posts. Tu as 3 vies : chaque erreur en coûte une, à zéro la partie s’arrête.',
    Illus: IllusPoints,
  },
  {
    title: 'Remplis ton musée',
    text: 'Chaque souvenir retrouvé devient une pièce de ton musée, avec sa fiche détaillée. Puis c’est le saut temporel vers la manche suivante. Bon voyage !',
    Illus: IllusMuseum,
  },
]

export default function Tutorial({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const last = i === STEPS.length - 1
  const step = STEPS[i]

  const close = () => {
    markSeen()
    onClose()
  }
  const go = (n: number) => {
    if (n < 0 || n >= STEPS.length) return
    setDir(n > i ? 1 : -1)
    setI(n)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(i + 1)
      if (e.key === 'ArrowLeft') go(i - 1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  return (
    <Modal label="Comment jouer" onClose={close} className="max-w-xl bg-[#0e0d18] text-white ring-1 ring-white/10 sm:p-7">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber-300">Comment jouer · {i + 1}/{STEPS.length}</p>
        <button onClick={close} className="rounded-full px-3 py-1 text-sm text-white/50 hover:bg-white/10 hover:text-white">Passer</button>
      </div>

      <div className="relative mt-4 min-h-[22rem] overflow-hidden" aria-live="polite">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={i}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.25 }}
          >
            <step.Illus />
            <h2 className="mt-5 text-2xl font-black leading-tight">{step.title}</h2>
            <p className="mt-2 leading-relaxed text-white/70">{step.text}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="flex gap-1.5" role="group" aria-label="Étapes du tutoriel">
          {STEPS.map((s, n) => (
            <button
              key={s.title}
              onClick={() => go(n)}
              aria-label={`Étape ${n + 1} : ${s.title}`}
              aria-current={n === i ? 'step' : undefined}
              className={`h-2 rounded-full transition-all ${n === i ? 'w-6 bg-amber-300' : 'w-2 bg-white/25 hover:bg-white/50'}`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          {i > 0 && (
            <button onClick={() => go(i - 1)} className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/80 hover:bg-white/10">
              Précédent
            </button>
          )}
          <button
            onClick={() => (last ? close() : go(i + 1))}
            className="rounded-full bg-amber-400 px-5 py-2 text-sm font-black text-black hover:bg-amber-300"
          >
            {last ? 'Commencer !' : 'Suivant →'}
          </button>
        </div>
      </div>
      {last && <p className="mt-3 text-center text-xs text-white/40">Tu pourras revoir ce tutoriel avec le bouton « ? » en haut de l'écran.</p>}
    </Modal>
  )
}
