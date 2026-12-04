import MediaBlock from '../MediaBlock'
import { EraAds } from './Ads'
import { CommentThread, PostList, type FeedProps } from './common'

const ERA_ID = '2046'

export default function MindShare({ posts, onSeen, year = 2046 }: FeedProps) {
  return (
    <div className="min-h-screen bg-[#f6efe2] pb-32 text-[#3d3326]" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
      <header className="mx-auto max-w-xl px-6 pb-2 pt-8 text-center">
        <h1 className="text-3xl tracking-wide">MindShare</h1>
        <p className="mt-1 text-sm italic text-[#8a7a62]">souvenirs partagés</p>
      </header>
      <div className="mx-auto flex max-w-[1240px] items-start justify-center gap-6 px-3">
        <aside className="sticky top-16 hidden w-60 shrink-0 space-y-4 py-3 xl:block">
          <EraAds eraId={ERA_ID} side="left" />
        </aside>
        <PostList
          posts={posts}
          onSeen={onSeen}
          className="w-full max-w-xl space-y-6 px-5 pt-4"
        render={(p, i) => {
          const res = Math.min(100, 20 + Math.round(p.likes / 5))
          return (
            <article
              className={`rounded-[2rem] bg-[#fffaf0] p-5 shadow-[0_6px_24px_rgba(120,95,50,0.12)] ${i % 2 === 0 ? 'mr-8 rounded-bl-md' : 'ml-8 rounded-br-md'}`}
            >
              <div className="mb-2 flex items-center gap-2 text-sm text-[#8a7a62]">
                <span aria-hidden="true" className="text-xl">{p.author.avatarEmoji}</span>
                <span>{p.author.name}</span>
                <span className="ml-auto italic">{p.timeLabel}</span>
              </div>
              <p className="text-lg leading-relaxed">« {p.content} »</p>
              {p.media && <MediaBlock media={p.media} className="mt-3 h-36 w-full rounded-3xl opacity-80" emojiSize="text-5xl" />}
              <div className="mt-4 text-xs text-[#8a7a62]">
                <div className="mb-1">résonance émotionnelle</div>
                <div className="h-2 overflow-hidden rounded-full bg-[#eadfc8]" role="img" aria-label={`Résonance émotionnelle : ${res} %`}>
                  <div className="h-full rounded-full bg-gradient-to-r from-[#e9b872] to-[#d98c6a]" style={{ width: `${res}%` }} />
                </div>
              </div>
              <CommentThread post={p} eraId={ERA_ID} variant="memory" year={year} />
            </article>
          )
        }}
        />
        <aside className="sticky top-16 hidden w-60 shrink-0 space-y-4 py-3 xl:block">
          <EraAds eraId={ERA_ID} side="right" />
        </aside>
      </div>
    </div>
  )
}
