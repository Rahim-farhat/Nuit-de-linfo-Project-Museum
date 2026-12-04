import MediaBlock from '../MediaBlock'
import { EraAds } from './Ads'
import { CommentThread, PostList, fmt, type FeedProps } from './common'

const ERA_ID = '2036'

export default function HoloFeed({ posts, onSeen, year = 2036 }: FeedProps) {
  return (
    <div
      className="min-h-screen pb-32 text-white"
      style={{ background: 'radial-gradient(circle at 20% 10%,#2a1b5e 0,transparent 45%),radial-gradient(circle at 80% 60%,#0f4c75 0,transparent 45%),#05030f' }}
    >
      <header className="mx-auto flex max-w-xl items-center justify-between px-4 py-4">
        <span className="bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-amber-200 bg-clip-text text-2xl font-extrabold text-transparent">
          HoloFeed
        </span>
        <span className="text-xs text-cyan-200/80">✦ synchro stable</span>
      </header>
      <div className="mx-auto flex max-w-[1240px] items-start justify-center gap-6 px-3">
        <aside className="sticky top-16 hidden w-60 shrink-0 space-y-4 py-3 xl:block">
          <EraAds eraId={ERA_ID} side="left" />
        </aside>
        <PostList
          posts={posts}
          onSeen={onSeen}
          className="w-full max-w-xl space-y-5 px-4"
        render={(p, i) => (
          <article
            className="holo-border rounded-3xl p-4 shadow-[0_0_40px_rgba(125,249,255,0.12)] backdrop-blur-xl"
            style={{ transform: `translateX(${i % 2 === 0 ? -4 : 4}px)` }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl ring-2 ring-fuchsia-300/60" aria-hidden="true">
                {p.author.avatarEmoji}
              </div>
              <div className="leading-tight">
                <b>{p.author.name}</b>
                <div className="text-xs text-white/60">@{p.author.handle} · {p.timeLabel}</div>
              </div>
              <span className="ml-auto rounded-full bg-cyan-400/15 px-2 py-0.5 text-[11px] text-cyan-200">✓ IA vérifiée</span>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-white/90">{p.content}</p>
            {p.media && <MediaBlock media={p.media} className="mt-3 h-44 w-full rounded-2xl opacity-90" />}
            <div className="mt-3 flex gap-4 text-sm text-white/70">
              <span>🧠 {fmt(p.likes)} neuro-likes</span>
              <span>💫 {p.comments ?? 0} échos</span>
            </div>
            <CommentThread post={p} eraId={ERA_ID} variant="holo" year={year} />
          </article>
        )}
        />
        <aside className="sticky top-16 hidden w-60 shrink-0 space-y-4 py-3 xl:block">
          <EraAds eraId={ERA_ID} side="right" />
        </aside>
      </div>
    </div>
  )
}
