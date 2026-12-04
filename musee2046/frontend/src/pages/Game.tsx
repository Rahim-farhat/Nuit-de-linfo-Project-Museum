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
import GameHud from '../components/game/GameHud'
import GuessDialog from '../components/game/GuessDialog'
import { potentialPoints } from '../components/game/theme'
import Tutorial, { hasSeenTutorial } from '../components/game/Tutorial'
import { getChoices, getEras, getEvents, getSortedPosts, shuffle } from '../services/content'
import { saveBestScore, unlock } from '../lib/storage'
import type { Era, GameEvent } from '../types'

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

function Run({ eras, onRestart }: { eras: Era[]; onRestart: () => void }) {
  const events = useMemo<GameEvent[]>(() => shuffle(getEvents()), [])
  const erasById = useMemo(() => new Map(eras.map((e) => [e.id, e])), [eras])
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
  const [tutorial, setTutorial] = useState(() => !hasSeenTutorial())

  const event = events[round]
  const era = erasById.get(event.eraId)!
  const posts = useMemo(
    () => getSortedPosts(event).map((p) => ({ ...p, timeLabel: `${p.timeLabel} · ${event.year}` })),
    [event],
  )
  const choices = useMemo(() => getChoices(event), [event])
  const Feed = FEEDS[event.eraId]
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
      if (left <= 0) {
        setGuessOpen(false)
        finish(score)
      }
    }
  }

  const next = () => {
    if (round >= events.length - 1) {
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
            : 'Tu as exploré toutes les années du futur. Les souvenirs sauvés sont conservés au musée.'}
        </p>
        <div className="text-6xl font-black text-amber-300" aria-live="polite">{score} pts</div>
        <p>Souvenirs sauvés : <b>{found}/{events.length}</b> · Meilleur score : <b>{best}</b></p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/musee" className="rounded-full bg-white px-6 py-3 font-bold text-black">Mon musée</Link>
          <button onClick={onRestart} className="rounded-full border border-white/40 px-6 py-3 font-bold">Rejouer</button>
        </div>
      </main>
    )
  }

  return (
    <div>
      <GameHud era={era} year={event.year} score={score} lives={lives} round={round} total={events.length} seen={seen} onHelp={() => setTutorial(true)} />
      {tutorial && <Tutorial onClose={() => setTutorial(false)} />}

      <div role="status" aria-live="polite" className="sr-only">{message}</div>

      <Feed key={event.id} posts={posts} onSeen={onSeen} year={event.year} />

      {phase === 'play' && (
        <button
          onClick={() => setGuessOpen(true)}
          className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full bg-amber-400 py-3 pl-7 pr-3 text-lg font-black text-black shadow-2xl ring-4 ring-black/30 transition hover:bg-amber-300"
        >
          J'ai deviné !
          <span className="rounded-full bg-black/85 px-2.5 py-1 font-mono text-xs font-semibold text-amber-300">+{potentialPoints(seen)}</span>
        </button>
      )}

      {guessOpen && (
        <GuessDialog
          eraId={event.eraId}
          eraLabel={`${event.year} · ${era.appName}`}
          round={round}
          total={events.length}
          choices={choices}
          eliminated={eliminated}
          lives={lives}
          seen={seen}
          onGuess={guess}
          onClose={() => setGuessOpen(false)}
        />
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
            {round >= events.length - 1 ? 'Terminer le voyage →' : 'Saut temporel →'}
          </button>
        </Modal>
      )}

      {phase === 'jump' && <TimeJump from={event.year} to={events[round + 1].year} onDone={afterJump} />}
    </div>
  )
}
