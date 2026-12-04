import { useState } from 'react'
import MediaBlock from '../MediaBlock'
import { CommentThread, PostList, fmt, type FeedProps } from './common'

const ERA_ID = '2026'
const NAV = ['🏠 Accueil', '🔍 Explorer', '🔔 Notifications', '✉️ Messages', '👤 Profil']
const TRENDS = ['#MondeDeDemain', 'Traduction en direct', 'Algues', 'Énergie propre', '#PourVous']

const Verified = () => (
  <span aria-label="Compte certifié" role="img" className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#1d9bf0] text-[10px] font-bold text-white">
    ✓
  </span>
)

export default function ZFeed({ posts, onSeen, year = 2026 }: FeedProps) {
  const [tab, setTab] = useState<'pour' | 'abo'>('pour')
  return (
    <div className="min-h-screen bg-black pb-32 text-[#e7e9ea]">
      <div className="mx-auto flex max-w-[1000px] justify-center">
        <nav aria-label="Navigation" className="sticky top-12 hidden h-fit w-56 shrink-0 space-y-1 p-3 sm:block">
          <div className="mb-2 text-4xl font-black">Z</div>
          {NAV.map((n) => (
            <div key={n} className="rounded-full px-3 py-2 text-lg hover:bg-white/10">
              {n}
            </div>
          ))}
          <div className="mt-3 rounded-full bg-[#1d9bf0] py-3 text-center font-bold text-white">Poster</div>
        </nav>
        <main className="w-full max-w-[600px] border-x border-[#2f3336]">
          <div className="sticky top-12 z-10 flex border-b border-[#2f3336] bg-black/90 backdrop-blur" role="tablist">
            {(['pour', 'abo'] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`flex-1 py-3 text-[15px] hover:bg-white/5 ${tab === t ? 'font-bold' : 'text-[#71767b]'}`}
              >
                <span className={`inline-block border-b-4 pb-2 ${tab === t ? 'border-[#1d9bf0]' : 'border-transparent'}`}>
                  {t === 'pour' ? 'Pour vous' : 'Abonnements'}
                </span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 border-b border-[#2f3336] bg-gradient-to-r from-[#1d9bf0]/15 to-transparent px-4 py-2 text-sm">
            <span className="rounded-full bg-[#1d9bf0] px-2.5 py-0.5 font-black text-white">{year}</span>
            <span className="text-[#e7e9ea]">Fil capté en direct depuis <b>{year}</b> — le futur est là, et il est bizarre.</span>
          </div>
          <PostList
            posts={posts}
            onSeen={onSeen}
            render={(p) => (
              <article className="flex gap-3 border-b border-[#2f3336] px-4 py-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#16181c] text-xl" aria-hidden="true">
                  {p.author.avatarEmoji}
                </div>
                <div className="min-w-0 flex-1 text-[15px]">
                  <div className="flex flex-wrap items-center">
                    <b>{p.author.name}</b>
                    {p.author.handle.length % 2 === 0 && <Verified />}
                    <span className="ml-1 text-[#71767b]">@{p.author.handle} · {p.timeLabel}</span>
                  </div>
                  <p className="mt-0.5 whitespace-pre-wrap">{p.content}</p>
                  {p.media && <MediaBlock media={p.media} className="mt-2 h-52 w-full rounded-2xl border border-[#2f3336]" />}
                  <div className="mt-2 flex justify-between pr-6 text-[13px] text-[#71767b]" aria-label="Statistiques">
                    <span>💬 {fmt(p.comments ?? 0)}</span>
                    <span>🔁 {fmt(Math.round(p.likes * 0.3))}</span>
                    <span>♡ {fmt(p.likes)}</span>
                    <span>📊 {fmt(p.likes * 18)}</span>
                  </div>
                  <CommentThread post={p} eraId={ERA_ID} variant="thread" />
                </div>
              </article>
            )}
          />
        </main>
        <aside className="sticky top-12 hidden h-fit w-72 shrink-0 p-3 lg:block">
          <div className="rounded-2xl bg-[#16181c] p-4">
            <h2 className="mb-2 text-xl font-bold">Tendances pour vous</h2>
            {TRENDS.map((t, i) => (
              <div key={t} className="py-2 text-sm">
                <div className="text-xs text-[#71767b]">Tendance n°{i + 1}</div>
                <b>{t}</b>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}
