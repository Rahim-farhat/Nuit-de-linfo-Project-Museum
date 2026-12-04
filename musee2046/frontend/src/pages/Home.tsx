import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { getBestScore } from '../lib/storage'
import CuratorLink from '../features/docagent/CuratorLink'

export default function Home() {
  const best = getBestScore()
  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center"
      style={{ background: 'radial-gradient(circle at 50% 20%,#3b1f7a 0,#0b0b12 60%)' }}
    >
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-amber-200 bg-clip-text text-5xl font-black leading-tight text-transparent sm:text-7xl"
      >
        Scrollons l'Histoire
      </motion.h1>
      <p className="max-w-lg text-lg leading-relaxed text-white/80">
        Tu es un voyageur temporel. Mais tes souvenirs du futur s'effacent peu à peu. À chaque manche,
        une année au hasard entre 2006 et 2046 t'est révélée dans les dates des posts : lis le fil
        d'actualité de ce monde et devine la grande avancée de l'humanité que tout le monde y raconte.
        Trois vies, ensuite la mémoire s'efface. Chaque réussite devient une pièce de ton musée.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/jeu" className="rounded-full bg-amber-400 px-8 py-4 text-lg font-black text-black hover:bg-amber-300">
          Commencer le voyage
        </Link>
        <Link to="/musee" className="rounded-full border-2 border-white/50 px-8 py-4 text-lg font-bold hover:bg-white/10">
          Mon musée
        </Link>
      </div>
      {best > 0 && <p className="text-sm text-white/60">Meilleur score : {best}</p>}
      <CuratorLink />
    </main>
  )
}
