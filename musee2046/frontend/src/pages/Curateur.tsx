import { Link } from 'react-router-dom'

export default function Curateur() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">Espace curateur (bientôt : DocAgent)</h1>
      <Link to="/" className="underline">← Retour à l'accueil</Link>
    </main>
  )
}
