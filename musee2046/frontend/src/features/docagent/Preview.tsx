import type React from 'react'
import Facelook from '../../components/feeds/Facelook'
import Instapound from '../../components/feeds/Instapound'
import ZFeed from '../../components/feeds/ZFeed'
import HoloFeed from '../../components/feeds/HoloFeed'
import MindShare from '../../components/feeds/MindShare'
import type { FeedProps } from '../../components/feeds/common'
import type { GameEvent } from '../../types'

const FEEDS: Record<string, (p: FeedProps) => React.ReactElement> = {
  '2006': Facelook, '2016': Instapound, '2026': ZFeed, '2036': HoloFeed, '2046': MindShare,
}
const noop = () => {}

export default function Preview({ event }: { event: GameEvent }) {
  const Feed = FEEDS[event.eraId] ?? Facelook
  const posts = [...event.posts].sort((a, b) => a.clueLevel - b.clueLevel)
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
      <div className="max-h-[520px] overflow-y-auto rounded border border-slate-300" tabIndex={0} aria-label="Aperçu du fil de jeu">
        <Feed posts={posts} onSeen={noop} />
      </div>
      <aside className="h-fit border-4 border-double border-[#3d3326] bg-[#fffaf0] p-4 text-[#3d3326]" style={{ fontFamily: 'Georgia, serif' }}>
        <p className="text-xs uppercase tracking-widest">{event.exhibit.room}</p>
        <h4 className="text-xl font-bold">{event.exhibit.title}</h4>
        <p className="text-sm italic">{event.exhibit.year}</p>
        <p className="mt-2 text-sm">{event.exhibit.description}</p>
        <p className="mt-2 border-t border-[#3d3326]/30 pt-2 text-xs"><b>Impact :</b> {event.exhibit.impact}</p>
      </aside>
    </div>
  )
}
