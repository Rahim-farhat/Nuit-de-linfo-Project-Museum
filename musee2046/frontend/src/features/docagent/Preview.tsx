import type React from 'react'
import Facelook from '../../components/feeds/Facelook'
import Instapound from '../../components/feeds/Instapound'
import ZFeed from '../../components/feeds/ZFeed'
import HoloFeed from '../../components/feeds/HoloFeed'
import MindShare from '../../components/feeds/MindShare'
import type { FeedProps } from '../../components/feeds/common'
import type { GameEvent } from '../../types'
import { getEras } from '../../services/content'
import { SERIF } from './ui'

const FEEDS: Record<string, (p: FeedProps) => React.ReactElement> = {
  '2006': Facelook, '2016': Instapound, '2026': ZFeed, '2036': HoloFeed, '2046': MindShare,
}
const noop = () => {}

export default function Preview({ event }: { event: GameEvent }) {
  const Feed = FEEDS[event.eraId] ?? Facelook
  const app = getEras().find((e) => e.id === event.eraId)?.appName ?? ''
  const posts = [...event.posts].sort((a, b) => a.clueLevel - b.clueLevel)
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
      <figure className="overflow-hidden rounded-xl border border-stone-200">
        <figcaption className="flex items-center justify-between border-b border-stone-200 bg-[#faf9f6] px-3 py-2 text-xs text-stone-500">
          <span>Vue joueur</span>
          <span className="font-mono">{event.eraId} · {app}</span>
        </figcaption>
        {/* side rails of the feeds are hidden in this narrow frame */}
        <div className="max-h-[540px] overflow-y-auto [&_aside]:hidden" tabIndex={0} aria-label="Aperçu du fil de jeu">
          <Feed posts={posts} onSeen={noop} year={event.year} />
        </div>
      </figure>
      <aside className="h-fit self-start rounded-sm border border-stone-300 bg-[#fdfbf6] p-5 text-stone-800 shadow-[0_1px_0_#e7e5e4,0_12px_30px_-18px_rgba(0,0,0,.35)]" style={SERIF}>
        <p className="text-[10px] uppercase tracking-[0.2em] text-stone-500">{event.exhibit.room}</p>
        <h4 className="mt-2 text-xl leading-snug">{event.exhibit.title}</h4>
        <p className="mt-1 text-sm italic text-stone-500">{event.exhibit.year}</p>
        <div className="my-3 h-px bg-stone-300" />
        <p className="text-sm leading-relaxed">{event.exhibit.description}</p>
        <p className="mt-3 text-xs leading-relaxed text-stone-600"><span className="uppercase tracking-wider">Impact</span> — {event.exhibit.impact}</p>
      </aside>
    </div>
  )
}
