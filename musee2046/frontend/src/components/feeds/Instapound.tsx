import MediaBlock from '../MediaBlock'
import { EraAds } from './Ads'
import { CommentThread, PostList, fmt, type FeedProps } from './common'

const ERA_ID = '2016'

export default function Instapound({ posts, onSeen, year = 2016 }: FeedProps) {
  const stories = Array.from(new Map(posts.map((p) => [p.author.handle, p.author])).values())
  return (
    <div className="min-h-screen bg-[#fafafa] pb-32 text-[#262626]">
      <header className="border-b border-[#dbdbdb] bg-white">
        <div className="mx-auto flex max-w-[470px] items-center justify-between px-4 py-2.5">
          <span className="text-2xl font-semibold italic" style={{ fontFamily: '"Brush Script MT", "Segoe Script", cursive' }}>
            Instapound
          </span>
          <span aria-hidden="true" className="flex gap-3 text-xl">
            ♡ ✈
          </span>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1240px] items-start justify-center gap-6 px-3">
        <aside className="sticky top-16 hidden w-60 shrink-0 space-y-4 py-3 xl:block">
          <EraAds eraId={ERA_ID} side="left" />
        </aside>
        <div className="w-full max-w-[470px]">
          <div className="flex gap-3 overflow-x-auto border-b border-[#dbdbdb] bg-white px-3 py-3" aria-label="Stories">
          {stories.map((a) => (
            <div key={a.handle} className="flex w-16 shrink-0 flex-col items-center gap-1">
              <div className="rounded-full p-[2px]" style={{ background: 'linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)' }}>
                <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-[#efefef] text-2xl" aria-hidden="true">
                  {a.avatarEmoji}
                </div>
              </div>
              <span className="w-full truncate text-center text-[11px]">{a.handle}</span>
            </div>
          ))}
        </div>
        <PostList
          posts={posts}
          onSeen={onSeen}
          render={(p, i) => {
            const other = posts[(i + 1) % posts.length].author.handle
            return (
              <article className="mb-3 border-y border-[#dbdbdb] bg-white sm:rounded-sm sm:border">
                <div className="flex items-center gap-2 px-3 py-2">
                  <div className="rounded-full p-[2px]" style={{ background: 'linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)' }}>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#efefef]" aria-hidden="true">
                      {p.author.avatarEmoji}
                    </div>
                  </div>
                  <b className="text-sm">{p.author.handle}</b>
                  <span className="ml-auto text-lg" aria-hidden="true">⋯</span>
                </div>
                <MediaBlock
                  media={p.media ?? { emoji: p.author.avatarEmoji, gradient: 'linear-gradient(135deg,#ddd,#bbb)', alt: `Photo de ${p.author.handle}` }}
                  className="aspect-square w-full"
                  emojiSize="text-8xl"
                />
                <div className="flex gap-4 px-3 pt-2 text-2xl" aria-hidden="true">
                  <span>♡</span>
                  <span>💬</span>
                  <span>➤</span>
                  <span className="ml-auto">🔖</span>
                </div>
                <p className="px-3 pt-1 text-sm font-semibold">
                  Aimé par {other} et {fmt(p.likes)} autres
                </p>
                <p className="px-3 pt-1 text-sm">
                  <b>{p.author.handle}</b> {p.content}
                </p>
                <CommentThread post={p} eraId={ERA_ID} variant="insta" year={year} />
                <p className="px-3 pt-1 text-sm font-semibold text-[#8e8e8e]">
                  {p.comments ?? 0} commentaires au total
                </p>
                <p className="px-3 pb-3 pt-1 text-[10px] uppercase text-[#8e8e8e]">il y a {p.timeLabel}</p>
              </article>
            )
          }}
        />
        </div>
        <aside className="sticky top-16 hidden w-60 shrink-0 space-y-4 py-3 xl:block">
          <EraAds eraId={ERA_ID} side="right" />
        </aside>
      </div>
    </div>
  )
}
