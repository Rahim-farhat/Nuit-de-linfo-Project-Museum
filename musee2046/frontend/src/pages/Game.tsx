import type React from 'react'
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from '../components/Modal'
import TimeJump from '../components/TimeJump'
import Facelook from '../components/feeds/Facelook'
import Instapound from '../components/feeds/Instapound'
import ZFeed from '../components/feeds/ZFeed'
import HoloFeed from '../components/feeds/HoloFeed'
import MindShare from '../components/feeds/MindShare'
import type { FeedProps } from '../components/feeds/common'
import { getChoices, getEras, getSortedPosts, pickRandomEvent } from '../services/content'
import { saveBestScore, unlock } from '../lib/storage'
import type { GameEvent } from '../types'

const FEEDS: Record<string, (p: FeedProps) => React.ReactElement> = {
  '2006': Facelook,
  '2016': Instapound,
  '2026': ZFeed,
  '2036': HoloFeed,
  '2046': MindShare,
}

type Phase = 'play' | 'result' | 'jump' | 'end'

export default function Game() {
  const eras = getEras()
  const [run, setRun] = useState(0)
  return <Run key={run} eras={eras} onRestart={() => setRun((r) => r + 1)} />
}

function Run({ eras, onRestart }: { eras: ReturnType<typeof getEras>; onRestart: () => void }) {
  const events = useMemo<GameEvent[]>(() => eras.map((e) => pickRandomEvent(e.id)), [eras])
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [found, setFound] = useState(0)
  const [seen, setSeen] = useState(1)
  const [phase, setPhase] = useState<Phase>('play')
  const [guessOpen, setGuessOpen] = useState(false)
  const [eliminated, setEliminated] = useState<string[]>([])
  const [gain, setGain] = useState(0)
  const [message, setMessage] = useState('')
  const [best, setBest] = useState(0)

  const era = eras[round]
  const event = events[round]
  const posts = useMemo(() => getSortedPosts(event), [event])
  const choices = useMemo(() => getChoices(event), [event])
  const Feed = FEEDS[era.id]
  const onSeen = useCallback((n: number) => setSeen((s) => Math.max(s, n)), [])
  const over = lives <= 0

  const finish = (finalScore: number) => {
    setBest(saveBestScore(finalScore))
    setPhase('end')
  }

  const guess = (choice: string) => {
    if (choice === event.answer) {
      const g = 100 + (seen <= 2 ? 50 : seen <= 4 ? 25 : 0)
      setGain(g)
      setScore((s) => s + g)
      setFound((f) => f + 1)
      unlock(event.id)
      setGuessOpen(false)
      setMessage(`Bonne réponse ! +${g} points. Souvenir débloqué : ${event.exhibit.title}.`)
      setPhase('result')
    } else {
      const left = lives - 1
      setLives(left)
      setEliminated((el) => [...el, choice])
      setMessage(`Mauvaise réponse. Il te reste ${left} vie${left > 1 ? 's' : ''}.`)
      if (left <= 0) {
        setGuessOpen(false)
        finish(score)
      }
    }
  }

  const next = () => {
    if (round >= eras.length - 1) {
      finish(score)
    } else {
      setPhase('jump')
    }
  }

  const afterJump = () => {
    setRound((r) => r + 1)
    setSeen(1)
    setEliminated([])
    setMessage('')
    setPhase('play')
  }

  if (phase === 'end') {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#0b0b12] p-6 text-center">
        <h1 className="text-4xl font-black">{over ? 'Mémoire effacée…' : 'Voyage terminé !'}</h1>
        <p className="max-w-md text-white/70">
          {over
            ? 'Tes souvenirs du futur se sont dissipés. Mais ceux que tu as sauvés sont au musée.'
            : 'Tu as traversé 40 ans de futur. Les souvenirs sauvés sont conservés au musée.'}
        </p>
        <div className="text-6xl font-black text-amber-300" aria-live="polite">{score} pts</div>
        <p>Souvenirs sauvés : <b>{found}/{eras.length}</b> · Meilleur score : <b>{best}</b></p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/musee" className="rounded-full bg-white px-6 py-3 font-bold text-black">Mon musée</Link>
          <button onClick={onRestart} className="rounded-full border border-white/40 px-6 py-3 font-bold">Rejouer</button>
        </div>
      </main>
    )
  }

  return (
    <div>
      <div className="sticky top-0 z-30 flex h-12 items-center justify-between gap-2 bg-black/90 px-3 text-sm text-white backdrop-blur">
        <span className="flex min-w-0 items-center gap-2 truncate font-bold">
          <span className="shrink-0 rounded bg-amber-400 px-2 py-0.5 font-black tracking-wide text-black">{era.yearRange}</span>
          <span className="truncate">{era.appName}</span>
        </span>
        <span>Score <b>{score}</b></span>
        <span aria-label={`${lives} vies restantes`}>{'❤️'.repeat(lives)}{'🖤'.repeat(3 - lives)}</span>
        <span>Manche {round + 1}/{eras.length}</span>
      </div>

      <div role="status" aria-live="polite" className="sr-only">{message}</div>

      <Feed key={event.id} posts={posts} onSeen={onSeen} year={Number(era.id)} />

      {phase === 'play' && (
        <button
          onClick={() => setGuessOpen(true)}
          className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full bg-amber-400 px-8 py-4 text-lg font-black text-black shadow-2xl ring-4 ring-black/30 hover:bg-amber-300"
        >
          J'ai deviné !
        </button>
      )}

      {phase === 'play' && eliminated.length > 0 && !guessOpen && (
        <div className="fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-full bg-red-600 px-4 py-1 text-sm font-bold text-white">
          Raté ! Continue de scroller…
        </div>
      )}

      {guessOpen && (
        <Modal label="Quel événement ?" onClose={() => setGuessOpen(false)} className="bg-white text-black">
          <h2 className="mb-1 text-xl font-black">Quel événement ?</h2>
          <p className="mb-3 text-sm text-gray-600">Tu as vu {seen} post{seen > 1 ? 's' : ''}. Échap pour revenir au fil.</p>
          <div className="flex flex-col gap-2">
            {choices.map((c) => {
              const out = eliminated.includes(c)
              return (
                <button
                  key={c}
                  disabled={out}
                  onClick={() => guess(c)}
                  className="rounded-xl border-2 border-black px-4 py-3 text-left font-semibold hover:bg-amber-100 disabled:border-gray-300 disabled:text-gray-300 disabled:line-through"
                >
                  {c}
                </button>
              )
            })}
          </div>
        </Modal>
      )}

      {phase === 'result' && (
        <Modal label="Souvenir débloqué" onClose={next} className="bg-[#fbf6ea] text-[#3d3326]">
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">✓ Correct ! +{gain} points</p>
          <div className="mt-3 border-4 border-double border-[#3d3326] p-4" style={{ fontFamily: 'Georgia, serif' }}>
            <p className="text-xs uppercase tracking-widest">{event.exhibit.room}</p>
            <h2 className="text-2xl font-bold">{event.exhibit.title}</h2>
            <p className="text-sm italic">{event.exhibit.year}</p>
            <p className="mt-2 text-sm leading-relaxed">{event.exhibit.description}</p>
          </div>
          <button onClick={next} className="mt-4 w-full rounded-full bg-[#3d3326] py-3 font-bold text-white">
            {round >= eras.length - 1 ? 'Terminer le voyage →' : 'Saut temporel →'}
          </button>
        </Modal>
      )}

      {phase === 'jump' && <TimeJump from={Number(era.id)} to={Number(eras[round + 1].id)} onDone={afterJump} />}
    </div>
  )
}
