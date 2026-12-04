import { useEffect } from 'react'
import { motion } from 'framer-motion'
import Modal from '../Modal'
import { Heart, accentFor, potentialPoints } from './theme'

interface Props {
  eraId: string
  eraLabel: string
  round: number
  total: number
  choices: string[]
  eliminated: string[]
  lives: number
  seen: number
  onGuess: (choice: string) => void
  onClose: () => void
}

const LETTERS = ['A', 'B', 'C', 'D']

export default function GuessDialog({ eraId, eraLabel, round, total, choices, eliminated, lives, seen, onGuess, onClose }: Props) {
  const a = accentFor(eraId)
  const lastWrong = eliminated[eliminated.length - 1]
  const points = potentialPoints(seen)

  // Keyboard shortcuts: 1-4 or A-D
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const k = e.key.toUpperCase()
      const i = '1234'.includes(k) ? Number(k) - 1 : LETTERS.indexOf(k)
      const c = choices[i]
      if (i >= 0 && c && !eliminated.includes(c)) {
        e.preventDefault()
        onGuess(c)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [choices, eliminated, onGuess])

  return (
    <Modal label="Quel souvenir cache ce fil ?" onClose={onClose} className="max-w-2xl bg-[#0e0d18] text-white ring-1 ring-white/10 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: a.color }}>
          Manche {round + 1}/{total} · {eraLabel}
        </p>
        <span className="flex items-center gap-0.5" role="img" aria-label={`${lives} vie${lives > 1 ? 's' : ''} restante${lives > 1 ? 's' : ''}`}>
          {[0, 1, 2].map((i) => <Heart key={i} full={i < lives} />)}
        </span>
      </div>

      <h2 className="mt-2 text-2xl font-black leading-tight sm:text-3xl">Quel souvenir cache ce fil ?</h2>

      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-white/5 px-3 py-1 text-white/70">
          {seen} post{seen > 1 ? 's' : ''} lu{seen > 1 ? 's' : ''}
        </span>
        <span className="rounded-full px-3 py-1 font-semibold text-black" style={{ background: a.color }}>
          Bonne réponse maintenant : +{points} pts
        </span>
      </div>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {choices.map((c, i) => {
          const out = eliminated.includes(c)
          return (
            <motion.button
              key={c}
              disabled={out}
              onClick={() => onGuess(c)}
              animate={c === lastWrong ? { x: [0, -10, 10, -6, 6, 0] } : {}}
              transition={{ duration: 0.45 }}
              whileHover={out ? undefined : { y: -2 }}
              whileTap={out ? undefined : { scale: 0.98 }}
              aria-label={out ? `${c} (éliminée)` : `Réponse ${LETTERS[i]} : ${c}`}
              className={`group relative flex min-h-[4.5rem] items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                out ? 'cursor-not-allowed border-red-500/20 bg-red-500/[0.04]' : 'border-white/10 bg-white/[0.04] hover:border-white/30 hover:bg-white/[0.08]'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-bold ${out ? 'bg-red-500/15 text-red-400' : 'bg-white/10'}`}
                style={out ? undefined : { color: a.color }}
              >
                {out ? '✕' : LETTERS[i]}
              </span>
              <span className={`text-[15px] font-medium leading-snug ${out ? 'text-white/30 line-through' : 'text-white'}`}>{c}</span>
              {!out && (
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition group-hover:opacity-100" style={{ boxShadow: `inset 0 0 0 1px ${a.color}, 0 0 24px -6px ${a.glow}` }} />
              )}
            </motion.button>
          )
        })}
      </div>

      <div aria-live="assertive" className="min-h-[1.5rem]">
        {eliminated.length > 0 && lives > 0 && (
          <motion.p key={eliminated.length} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-4 text-sm text-rose-300">
            Raté ! Il te reste {lives} vie{lives > 1 ? 's' : ''}. Relis le fil ou tente une autre réponse.
          </motion.p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-white/40">
        <span>Raccourcis : touches 1 à 4 ou A à D</span>
        <button onClick={onClose} className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/80 hover:bg-white/10">
          Retour au fil <span className="text-white/40">(Échap)</span>
        </button>
      </div>
    </Modal>
  )
}
