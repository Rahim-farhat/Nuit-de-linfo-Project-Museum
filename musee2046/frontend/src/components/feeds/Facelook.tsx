import MediaBlock from '../MediaBlock'
import { EraAds } from './Ads'
import { CommentThread, PostList, type FeedProps } from './common'

const ERA_ID = '2006'
const MENU = ['👤 Profil', '👥 Amis', '📷 Photos', '📅 Évènements', '✉️ Messages', '🎮 Applications']

export default function Facelook({ posts, onSeen, year = 2006 }: FeedProps) {
  return (
    <div className="min-h-screen bg-[#e9eaed] pb-32 text-[11px] text-[#333]" style={{ fontFamily: 'Tahoma, Verdana, sans-serif' }}>
      <div className="bg-[#3b5998] px-3 py-1.5">
        <div className="mx-auto flex max-w-[780px] items-center gap-4">
          <span className="text-[20px] font-bold lowercase tracking-tight text-white" style={{ fontFamily: 'Verdana, sans-serif' }}>
            facelook
          </span>
          <input aria-label="Rechercher" placeholder="Rechercher" className="h-5 w-40 rounded-sm border border-[#2d4373] px-1 text-[11px]" />
          <span className="ml-auto hidden gap-3 text-[11px] font-bold text-white sm:flex">
            <span>accueil</span>
            <span>profil</span>
            <span>amis</span>
          </span>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1080px] items-start gap-3 bg-white px-3 py-3 shadow">
        <aside className="hidden w-36 shrink-0 sm:block">
          <ul className="space-y-1">
            {MENU.map((m) => (
              <li key={m} className="border-b border-[#e5e5e5] py-1 font-bold text-[#3b5998]">
                {m}
              </li>
            ))}
          </ul>
          <div className="mt-3 rounded-sm border border-[#ccc] bg-[#edeff4] p-2 text-[10px] leading-relaxed text-[#555]">
            <b className="text-[#3b5998]">Statut :</b> c'est compliqué 😅
            <br />
            👉 Pokes (3) · Top' amis (12)
            <br />
            🎵 Le single qui tourne en boucle : « Crazy » de Gnarls Barkley
          </div>
          <div className="mt-3">
            <EraAds eraId={ERA_ID} side="left" />
          </div>
        </aside>
        <main className="min-w-0 flex-1">
          <div className="mb-3 flex items-center justify-between border-b border-[#ccc] pb-2">
            <span className="text-[13px] font-bold text-[#3b5998]">Fil d'actualité</span>
          </div>
          <div className="mb-3 border border-[#ccc] bg-[#edeff4] p-2 text-[11px] text-[#555]">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="text-base">🙂</span>
              <span className="flex-1 rounded-sm border border-[#ccc] bg-white px-2 py-1 text-[#90949c]">
                Qu'as-tu en tête ?
              </span>
              <span className="rounded-sm bg-[#3b5998] px-2 py-1 font-bold text-white">Partager</span>
            </div>
            <p className="mt-1.5">
              <b className="text-[#3b5998]">Bienvenue sur facelook !</b> Retrouve tes amis du lycée,
              pokes-les et n'oublie pas de signer leur skyblog.
            </p>
          </div>
          <PostList
            posts={posts}
            onSeen={onSeen}
            render={(p) => (
              <article className="mb-3 flex gap-2 border-b border-[#e5e5e5] pb-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#ccc] bg-[#dfe3ee] text-2xl" aria-hidden="true">
                  {p.author.avatarEmoji}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] leading-snug">
                    <b className="text-[#3b5998]">{p.author.name}</b> {p.content}
                  </p>
                  {p.media && <MediaBlock media={p.media} className="mt-2 h-32 w-48 border border-[#ccc]" emojiSize="text-5xl" />}
                  <p className="mt-1 text-[#808080]">
                    {p.timeLabel} · <span className="text-[#3b5998]">J'aime</span> · <span className="text-[#3b5998]">Commenter</span>
                  </p>
                  <p className="mt-1 bg-[#edeff4] px-1.5 py-1 text-[#555]">
                    👍 {p.likes} personne{p.likes > 1 ? 's' : ''} aime{p.likes > 1 ? 'nt' : ''} ça · {p.comments ?? 0} commentaires
                  </p>
                  <CommentThread post={p} eraId={ERA_ID} variant="wall" year={year} />
                </div>
              </article>
            )}
          />
        </main>
        <aside className="hidden w-48 shrink-0 lg:block">
          <EraAds eraId={ERA_ID} side="right" />
        </aside>
      </div>
    </div>
  )
}
