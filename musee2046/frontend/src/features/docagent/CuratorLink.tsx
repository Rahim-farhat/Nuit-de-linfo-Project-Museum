import { Link } from 'react-router-dom'

/** Entry point to the curator space (DocAgent), styled for the dark home screen. */
export default function CuratorLink() {
  return (
    <Link
      to="/curateur"
      className="group mt-4 flex w-full max-w-md items-center gap-5 rounded-2xl border border-white/15 bg-white/[0.04] px-6 py-5 text-left backdrop-blur transition hover:border-white/35 hover:bg-white/[0.08]"
    >
      <span className="flex-1">
        <span className="block font-mono text-[10px] uppercase tracking-[0.25em] text-amber-200/80">Nouveau · DocAgent</span>
        <span className="mt-1 block text-xl text-white" style={{ fontFamily: '"Iowan Old Style", "Palatino Linotype", Georgia, serif' }}>
          Espace curateur
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-white/60">
          Transformez un texte en souvenir jouable. Analyse, vérification et rédaction assistées, validées par vous.
        </span>
      </span>
      <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition group-hover:translate-x-1 group-hover:border-white/50">
        →
      </span>
    </Link>
  )
}
