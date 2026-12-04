import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import type { Era } from '../../types'
import { Heart, accentFor, potentialPoints } from './theme'

interface Props {
  era: Era
  year: number
  score: number
  lives: number
  round: number
  total: number
  seen: number
  onHelp?: () => void
}

/** Sticky "time machine" console above the feed. Height stays 48px (feeds offset their sticky parts by top-12). */
export default function GameHud({ era, year, score, lives, round, total, seen, onHelp }: Props) {
  const a = accentFor(era.id)
  const bonus = potentialPoints(seen) - 100
  const progress = (round / total) * 100

  return (
    <div className="sticky top-0 z-30 h-12 border-b border-white/10 bg-[#07070d]/90 text-white backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1240px] items-center gap-3 px-3 sm:gap-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span aria-hidden="true" className="relative flex h-2.5 w-2.5">
            <span className="absolute inset-0 animate-ping rounded-full opacity-60" style={{ background: a.color }} />
            <span className="relative h-2.5 w-2.5 rounded-full" style={{ background: a.color, boxShadow: `0 0 10px ${a.glow}` }} />
          </span>
          <span className="font-mono text-lg font-semibold tabular-nums tracking-tight" style={{ color: a.color }}>{year}</span>
          <span className="hidden truncate text-sm text-white/60 sm:inline">{era.appName}</span>
        </div>

        <span className="hidden font-mono text-xs text-white/50 md:inline">
          Manche <b className="text-white">{round + 1}</b>/{total}
        </span>

        <div className="ml-auto flex items-center gap-3 sm:gap-5">
          <span
            className={`hidden rounded-full px-2.5 py-1 font-mono text-[11px] sm:inline ${bonus ? 'text-black' : 'bg-white/5 text-white/40'}`}
            style={bonus ? { background: a.color } : undefined}
            title="Bonus de rapidité : répondre tôt rapporte plus"
          >
            {bonus ? `Bonus +${bonus}` : 'Sans bonus'}
          </span>

          <span className="flex items-baseline gap-1.5" aria-label={`Score : ${score} points`}>
            <span className="hidden text-[10px] uppercase tracking-widest text-white/40 sm:inline">Score</span>
            <AnimatePresence mode="popLayout">
              <motion.b
                key={score}
                initial={{ y: -12, opacity: 0, scale: 1.3 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 12, opacity: 0 }}
                className="font-mono text-lg tabular-nums"
              >
                {score}
              </motion.b>
            </AnimatePresence>
          </span>

          <motion.span
            key={lives}
            animate={lives < 3 ? { x: [0, -4, 4, -2, 2, 0] } : {}}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-0.5"
            aria-label={`${lives} vie${lives > 1 ? 's' : ''} restante${lives > 1 ? 's' : ''}`}
            role="img"
          >
            {[0, 1, 2].map((i) => <Heart key={i} full={i < lives} />)}
          </motion.span>

          {onHelp && (
            <button onClick={onHelp} aria-label="Revoir le tutoriel" className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 font-mono text-sm text-white/60 hover:bg-white/10 hover:text-white">
              ?
            </button>
          )}
          <Link to="/" aria-label="Quitter la partie" className="flex h-7 w-7 items-center justify-center rounded-full text-white/50 hover:bg-white/10 hover:text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </Link>
        </div>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 h-[2px] bg-white/5"
        role="progressbar"
        aria-label="Progression du voyage"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={round}
      >
        <motion.div
          className="h-full"
          initial={false}
          animate={{ width: `${progress}%` }}
          style={{ background: `linear-gradient(90deg, transparent, ${a.color})`, boxShadow: `0 0 8px ${a.glow}` }}
        />
      </div>
    </div>
  )
}
