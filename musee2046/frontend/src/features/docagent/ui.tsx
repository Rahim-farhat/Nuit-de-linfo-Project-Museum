/** Shared visual language for DocAgent: paper, ink and brass. */
export const SERIF = { fontFamily: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif' }
export const BRASS = '#a07b3f'

/** Required AI Act label, kept discreet. */
export function AiTag({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-stone-500 ${className}`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: BRASS }} />
      Généré par IA
    </span>
  )
}

const PATHS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alert: 'M12 4 2.8 19.5h18.4L12 4z M12 10v4 M12 17h.01',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  upload: 'M12 16V4 M7 9l5-5 5 5 M4 20h16',
  download: 'M12 4v12 M7 11l5 5 5-5 M4 20h16',
  lock: 'M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  send: 'M4 12 20 4l-6 16-2.5-6.5z',
  dash: 'M7 12h10',
  pen: 'M4 20l4-1 11-11-3-3L5 16z M14 7l3 3',
  close: 'M6 6l12 12 M18 6 6 18',
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, className = 'h-4 w-4' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-40'
export const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-800 transition hover:border-stone-400 hover:bg-stone-50 disabled:opacity-40'
export const input =
  'w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-stone-400 focus:outline-none'
