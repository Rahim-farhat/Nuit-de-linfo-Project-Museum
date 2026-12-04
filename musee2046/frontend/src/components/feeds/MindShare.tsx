import type { Media } from '../../types'
import { EraAds } from './Ads'
import { CommentThread, PostList, fmt, type FeedProps } from './common'

const ERA_ID = '2046'
const EMOTIONS = [
  { name: 'Nostalgie', color: '#c9a27a' },
  { name: 'Émerveillement', color: '#8fa9c9' },
  { name: 'Joie douce', color: '#e2b65c' },
  { name: 'Gratitude', color: '#b9a0c9' },
  { name: 'Sérénité', color: '#8fb59a' },
]
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

/* Scoped styles for the 2046 calm-technology look (prefixed ms-). */
const CSS = `
.ms-breathe{animation:ms-breathe 7s ease-in-out infinite}
@keyframes ms-breathe{0%,100%{transform:scale(.92);opacity:.75}50%{transform:scale(1.06);opacity:1}}
.ms-morph{animation:ms-morph 16s ease-in-out infinite}
@keyframes ms-morph{0%,100%{border-radius:42px 30px 46px 28px/32px 44px 30px 40px}33%{border-radius:30px 46px 32px 44px/44px 30px 42px 32px}66%{border-radius:46px 34px 28px 42px/30px 40px 46px 34px}}
.ms-drift{animation:ms-drift 24s ease-in-out infinite alternate}
@keyframes ms-drift{to{transform:translate3d(6%,8%,0) scale(1.1)}}
.ms-wave{animation:ms-wave 6s ease-in-out infinite}
@keyframes ms-wave{0%,100%{transform:translateX(0)}50%{transform:translateX(-12px)}}
.ms-grain{background-image:radial-gradient(rgba(61,51,38,.06) 1px,transparent 1px);background-size:3px 3px}
@media (prefers-reduced-motion: reduce){.ms-breathe,.ms-morph,.ms-drift,.ms-wave{animation:none!important}}
`

/** Emotional resonance drawn as a soft wave: amplitude follows the value. */
function Resonance({ value, color }: { value: number; color: string }) {
  const amp = 2 + value / 14
  const d = 'M0 12 ' + Array.from({ length: 9 }, (_, i) => `Q ${i * 30 + 15} ${i % 2 ? 12 + amp : 12 - amp} ${i * 30 + 30} 12`).join(' ')
  return (
    <svg viewBox="0 0 270 24" preserveAspectRatio="none" className="ms-wave h-6 w-[calc(100%+12px)]" aria-hidden="true">
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" opacity=".85" />
      <path d={d} transform="translate(0 3)" fill="none" stroke={color} strokeWidth="1" opacity=".35" />
    </svg>
  )
}

/** Media rendered as a hazy, half-remembered image. */
function Dream({ media }: { media: Media }) {
  const mask = 'radial-gradient(ellipse at center, black 50%, transparent 78%)'
  return (
    <div role="img" aria-label={media.alt} className="relative mt-5 h-44 overflow-hidden rounded-[2rem]" style={{ maskImage: mask, WebkitMaskImage: mask }}>
      <div aria-hidden="true" className="absolute inset-0 opacity-70" style={{ background: media.gradient, filter: 'saturate(.6) sepia(.25)' }} />
      <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-[7rem] opacity-40 blur-xl">{media.emoji}</div>
      <div aria-hidden="true" className="ms-breathe absolute inset-0 flex items-center justify-center text-6xl" style={{ filter: 'sepia(.2) saturate(.85)' }}>
        {media.emoji}
      </div>
    </div>
  )
}

export default function MindShare({ posts, onSeen, year = 2046 }: FeedProps) {
  return (
    <div
      className="relative min-h-screen overflow-hidden bg-[#f4ede1] pb-32 text-[#3d3326]"
      style={{ fontFamily: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif' }}
    >
      <style>{CSS}</style>
      <div aria-hidden="true" className="ms-grain pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="ms-drift pointer-events-none absolute -left-32 top-20 h-[30rem] w-[30rem] rounded-full bg-[#f6c9a8]/40 blur-[100px]" />
      <div aria-hidden="true" className="ms-drift pointer-events-none absolute -right-32 top-[45%] h-[28rem] w-[28rem] rounded-full bg-[#c9dcc4]/50 blur-[100px]" style={{ animationDelay: '-10s' }} />

      <header className="relative mx-auto max-w-xl px-6 pb-6 pt-12 text-center">
        <div aria-hidden="true" className="relative mx-auto mb-6 h-24 w-24">
          <span className="ms-breathe absolute inset-0 rounded-full bg-[radial-gradient(circle,#f3c99a_0%,rgba(243,201,154,0)_70%)]" />
          <span className="ms-breathe absolute inset-5 rounded-full bg-[radial-gradient(circle,#fff6e8,#efd2ad)] shadow-[0_0_40px_rgba(233,184,114,.6)]" style={{ animationDelay: '-2s' }} />
        </div>
        <h1 className="text-4xl font-light tracking-[0.2em]">MindShare</h1>
        <p className="mt-2 text-sm italic text-[#8a7a62]">souvenirs partagés · {year}</p>
        <p className="mt-5 text-[11px] uppercase tracking-[0.25em] text-[#a8977c]">humeur collective : sereine · 21 °C · ciel stable</p>
        <p className="mt-1 text-xs italic text-[#a8977c]">Respirez. Vous êtes en lien avec 3 482 esprits.</p>
      </header>

      <div className="relative mx-auto flex max-w-[1240px] items-start justify-center gap-6 px-3">
        <aside className="sticky top-16 hidden w-60 shrink-0 space-y-4 py-3 xl:block">
          <EraAds eraId={ERA_ID} side="left" />
        </aside>
        <div className="relative w-full max-w-xl">
          <div aria-hidden="true" className="absolute bottom-0 left-8 top-0 w-px bg-gradient-to-b from-transparent via-[#e2c9a3] to-transparent" />
          <PostList
            posts={posts}
            onSeen={onSeen}
            className="space-y-10 pb-4 pl-14 pr-5 pt-2"
            render={(p, i) => {
              const h = hash(p.id + p.content)
              const emo = EMOTIONS[h % EMOTIONS.length]
              const res = Math.min(100, 20 + Math.round(p.likes / 5))
              return (
                <article className="relative">
                  <span aria-hidden="true" className="absolute -left-[1.875rem] top-9 h-3 w-3 rounded-full shadow-[0_0_0_6px_rgba(233,184,114,.18)]" style={{ background: emo.color }} />
                  <div
                    className="ms-morph relative border border-white/70 bg-[#fffaf1]/80 p-7 shadow-[0_10px_40px_-12px_rgba(120,95,50,.25)] backdrop-blur"
                    style={{ animationDelay: `-${i * 3}s` }}
                  >
                    <div className="mb-3 flex items-center gap-3 text-sm text-[#8a7a62]">
                      <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f3e6d0] text-lg">{p.author.avatarEmoji}</span>
                      <span>{p.author.name}</span>
                      <span className="ml-auto italic">{p.timeLabel}</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] uppercase tracking-[0.15em] text-[#6b5d45]" style={{ background: `${emo.color}26` }}>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: emo.color }} />
                      {emo.name}
                    </span>
                    <p className="relative mt-3 text-[19px] leading-relaxed">
                      <span aria-hidden="true" className="absolute -left-4 -top-5 text-5xl text-[#e9b872]/40">“</span>
                      {p.content}
                    </p>
                    {p.media && <Dream media={p.media} />}
                    <div className="mt-5">
                      <div className="flex items-baseline justify-between text-[11px] uppercase tracking-[0.18em] text-[#a8977c]">
                        <span>résonance émotionnelle</span>
                        <span className="font-mono normal-case tracking-normal">{res} %</span>
                      </div>
                      <div className="mt-1 overflow-hidden" role="img" aria-label={`Résonance émotionnelle : ${res} %`}>
                        <Resonance value={res} color={emo.color} />
                      </div>
                      <p className="mt-1 text-xs italic text-[#a8977c]">ressenti par {fmt(p.likes)} esprits</p>
                    </div>
                    <CommentThread post={p} eraId={ERA_ID} variant="memory" year={year} />
                  </div>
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
