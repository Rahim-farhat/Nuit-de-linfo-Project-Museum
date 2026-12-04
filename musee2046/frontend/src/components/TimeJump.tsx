import { useEffect, useState } from 'react'

interface Props {
  from: number
  to: number
  onDone: () => void
}

export default function TimeJump({ from, to, onDone }: Props) {
  const [year, setYear] = useState(from)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const total = reduced ? 400 : 1500
    const start = performance.now()
    const tick = setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / total)
      setYear(Math.round(from + (to - from) * t) + (t < 1 && !reduced ? Math.floor(Math.random() * 7) - 3 : 0))
    }, 50)
    const end = setTimeout(onDone, total)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') onDone()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      clearInterval(tick)
      clearTimeout(end)
      document.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      role="status"
      aria-label={`Saut temporel vers ${to}`}
      className="scan fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black text-white"
    >
      <div className="glitch bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-amber-200 bg-clip-text font-mono text-8xl font-black text-transparent sm:text-9xl">
        {year}
      </div>
      <p className="mt-4 text-sm uppercase tracking-[0.4em] text-white/60">saut temporel…</p>
      <button
        autoFocus
        onClick={onDone}
        className="mt-10 rounded-full border border-white/30 px-5 py-2 text-sm text-white/80 hover:bg-white/10"
      >
        Passer
      </button>
    </div>
  )
}
