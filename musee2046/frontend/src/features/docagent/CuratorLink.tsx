import { Link } from 'react-router-dom'

/** Prominent entry point to the curator space (DocAgent). */
export default function CuratorLink() {
  return (
    <Link
      to="/curateur"
      className="group mt-2 flex max-w-md items-center gap-4 rounded-2xl border border-violet-300/40 bg-gradient-to-r from-violet-600/30 to-fuchsia-600/30 px-5 py-4 text-left backdrop-blur transition hover:border-violet-200 hover:from-violet-600/50 hover:to-fuchsia-600/50"
    >
      <span aria-hidden="true" className="text-3xl">✨</span>
      <span className="flex-1">
        <span className="flex items-center gap-2 font-bold text-white">
          Espace curateur
          <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[11px] font-black uppercase text-black">DocAgent · IA</span>
        </span>
        <span className="block text-sm text-white/75">Créez un souvenir à partir d'un texte : des agents IA analysent, vérifient et rédigent, vous validez.</span>
      </span>
      <span aria-hidden="true" className="text-xl text-white transition group-hover:translate-x-1">→</span>
    </Link>
  )
}
