import type { Media } from '../../types'
import { EraAds } from './Ads'
import { CommentThread, PostList, fmt, type FeedProps } from './common'

const ERA_ID = '2036'
const CHANNELS = ['Pour toi', 'Orbite', 'Terre', 'Océans', 'Santé', 'Créations']
const PLACES = ['Lyon', 'Selene Base', 'Orbite basse', 'Nairobi', 'Station Aurora', 'Atlantis-3']
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

/* Scoped styles for the 2036 spatial-computing look (prefixed hf-). */
const CSS = `
.hf-aurora{animation:hf-drift 18s ease-in-out infinite alternate}
@keyframes hf-drift{0%{transform:translate3d(-4%,-2%,0) scale(1)}100%{transform:translate3d(5%,4%,0) scale(1.15)}}
.hf-border{background:linear-gradient(120deg,rgba(125,249,255,.6),rgba(192,132,252,.45),rgba(255,126,182,.4),rgba(253,230,138,.45),rgba(125,249,255,.6));background-size:300% 300%;animation:hf-shift 9s linear infinite}
@keyframes hf-shift{0%{background-position:0% 50%}100%{background-position:300% 50%}}
.hf-float{animation:hf-float 5s ease-in-out infinite;transform-style:preserve-3d}
@keyframes hf-float{0%,100%{transform:translateY(0) rotateY(-14deg)}50%{transform:translateY(-10px) rotateY(14deg)}}
.hf-scan{background:repeating-linear-gradient(0deg,rgba(125,249,255,.09) 0 1px,transparent 1px 4px);animation:hf-scan 6s linear infinite}
@keyframes hf-scan{to{background-position:0 120px}}
.hf-spin{animation:hf-spin 8s linear infinite}
@keyframes hf-spin{to{transform:rotate(360deg)}}
.hf-flicker{animation:hf-flicker 5s steps(1) infinite}
@keyframes hf-flicker{0%,100%{opacity:.95}61%{opacity:.7}62%{opacity:.95}}
.hf-stars{background-image:radial-gradient(1px 1px at 20px 30px,#fff,transparent),radial-gradient(1px 1px at 120px 80px,rgba(255,255,255,.7),transparent),radial-gradient(1.5px 1.5px at 200px 160px,rgba(125,249,255,.9),transparent),radial-gradient(1px 1px at 300px 40px,rgba(255,255,255,.6),transparent);background-size:340px 220px}
@media (prefers-reduced-motion: reduce){.hf-aurora,.hf-border,.hf-float,.hf-scan,.hf-spin,.hf-flicker{animation:none!important}}
`

/** Brain-wave sparkline shown next to neuro-likes. */
function Wave({ seed }: { seed: number }) {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const amp = (((seed >> (i % 16)) & 3) + 1) * 1.6
    return `${i * 5},${12 - Math.sin(i * 0.9 + (seed % 7)) * amp}`
  }).join(' ')
  return (
    <svg viewBox="0 0 115 24" className="h-5 w-20 text-cyan-300" aria-hidden="true">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

/** Media rendered as a hologram projected above an emitter. */
function Hologram({ media, tag }: { media: Media; tag: string }) {
  const grid = 'linear-gradient(rgba(125,249,255,.35) 1px,transparent 1px),linear-gradient(90deg,rgba(125,249,255,.35) 1px,transparent 1px)'
  return (
    <div role="img" aria-label={media.alt} className="relative mt-4 h-56 overflow-hidden rounded-2xl border border-cyan-200/10 bg-[#050414]" style={{ perspective: '600px' }}>
      <div aria-hidden="true" className="absolute inset-0 opacity-25 blur-3xl" style={{ background: media.gradient }} />
      <div
        aria-hidden="true"
        className="absolute inset-x-[-50%] bottom-0 h-1/2 origin-bottom"
        style={{ transform: 'rotateX(68deg)', backgroundImage: grid, backgroundSize: '32px 32px', maskImage: 'linear-gradient(to top,black,transparent)', WebkitMaskImage: 'linear-gradient(to top,black,transparent)' }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-8 left-1/2 h-40 w-52 -translate-x-1/2"
        style={{ background: 'linear-gradient(to top,rgba(125,249,255,.32),transparent)', clipPath: 'polygon(42% 100%,58% 100%,100% 0,0 0)' }}
      />
      <div aria-hidden="true" className="absolute bottom-6 left-1/2 h-4 w-28 -translate-x-1/2 rounded-[50%] bg-cyan-300/70 shadow-[0_0_30px_10px_rgba(125,249,255,.45)] blur-[2px]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-14 flex justify-center">
        <span className="hf-float hf-flicker text-7xl" style={{ filter: 'drop-shadow(0 0 18px rgba(125,249,255,.8)) saturate(1.3)' }}>
          {media.emoji}
        </span>
      </div>
      <div aria-hidden="true" className="hf-scan absolute inset-0 mix-blend-screen" />
      <span aria-hidden="true" className="absolute left-3 top-3 font-mono text-[10px] tracking-widest text-cyan-200/70">PROJECTION 3D · {tag}</span>
      <span aria-hidden="true" className="absolute right-3 top-3 flex items-center gap-1 font-mono text-[10px] text-cyan-200/70">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-400" /> LIVE
      </span>
    </div>
  )
}

const corner = 'pointer-events-none absolute h-3 w-3 border-cyan-200/50'

export default function HoloFeed({ posts, onSeen, year = 2036 }: FeedProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#04030c] pb-32 text-white">
      <style>{CSS}</style>
      <div aria-hidden="true" className="hf-stars pointer-events-none absolute inset-0 opacity-60" />
      <div aria-hidden="true" className="hf-aurora pointer-events-none absolute -left-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-fuchsia-600/25 blur-[120px]" />
      <div aria-hidden="true" className="hf-aurora pointer-events-none absolute -right-40 top-[30%] h-[32rem] w-[32rem] rounded-full bg-cyan-500/20 blur-[120px]" style={{ animationDelay: '-6s' }} />
      <div aria-hidden="true" className="hf-aurora pointer-events-none absolute bottom-0 left-1/3 h-[28rem] w-[28rem] rounded-full bg-indigo-600/25 blur-[120px]" style={{ animationDelay: '-12s' }} />

      <header className="relative mx-auto max-w-[1240px] px-4 pt-5">
        <div className="flex items-center justify-between rounded-2xl border border-cyan-300/15 bg-white/[0.03] px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="hf-spin h-8 w-8 rounded-full p-[2px]" style={{ background: 'conic-gradient(from 0deg,#7df9ff,#c084fc,#ff7eb6,#fde68a,#7df9ff)' }}>
              <span className="block h-full w-full rounded-full bg-[#06051a]" />
            </span>
            <span className="text-xl font-light tracking-[0.35em]">
              HOLO<b className="font-semibold text-cyan-200">FEED</b>
            </span>
          </div>
          <div className="hidden gap-2 font-mono text-[11px] text-cyan-100/80 sm:flex">
            <span className="rounded-full border border-cyan-300/20 px-2.5 py-1"><span className="text-emerald-300">●</span> neuro-lien 98 %</span>
            <span className="rounded-full border border-cyan-300/20 px-2.5 py-1">synchro stable</span>
            <span className="rounded-full border border-cyan-300/20 px-2.5 py-1">{year} · ère spatiale</span>
          </div>
        </div>
        <div aria-hidden="true" className="mt-4 flex justify-center gap-2 overflow-x-auto text-sm">
          {CHANNELS.map((c, i) => (
            <span
              key={c}
              className={`shrink-0 rounded-full px-4 py-1.5 ${i === 0 ? 'bg-cyan-300/15 text-cyan-100 shadow-[0_0_20px_rgba(125,249,255,.25)] ring-1 ring-cyan-300/40' : 'text-white/50'}`}
            >
              {c}
            </span>
          ))}
        </div>
      </header>

      <div className="relative mx-auto flex max-w-[1240px] items-start justify-center gap-6 px-3 pt-6">
        <aside className="sticky top-16 hidden w-60 shrink-0 space-y-4 py-3 xl:block">
          <EraAds eraId={ERA_ID} side="left" />
        </aside>
        <PostList
          posts={posts}
          onSeen={onSeen}
          className="w-full max-w-xl space-y-7 px-4"
          render={(p, i) => {
            const h = hash(p.id + p.content)
            return (
              <article className="group relative" style={{ transform: `translateX(${i % 2 ? 6 : -6}px)` }}>
                <div className="hf-border rounded-[26px] p-px shadow-[0_0_60px_-10px_rgba(125,249,255,.35)]">
                  <div className="relative overflow-hidden rounded-[25px] bg-[#090722]/85 p-5 backdrop-blur-2xl">
                    <span aria-hidden="true" className={`${corner} left-3 top-3 border-l border-t`} />
                    <span aria-hidden="true" className={`${corner} right-3 top-3 border-r border-t`} />
                    <span aria-hidden="true" className={`${corner} bottom-3 left-3 border-b border-l`} />
                    <span aria-hidden="true" className={`${corner} bottom-3 right-3 border-b border-r`} />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-y-10 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition duration-700 group-hover:translate-x-[400%] group-hover:opacity-100"
                    />

                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0" aria-hidden="true">
                        <span className="hf-spin absolute inset-0 rounded-full" style={{ background: 'conic-gradient(from 0deg,#7df9ff,#c084fc,#ff7eb6,#fde68a,#7df9ff)' }} />
                        <span className="absolute inset-[2px] flex items-center justify-center rounded-full bg-[#0b0926] text-xl">{p.author.avatarEmoji}</span>
                      </div>
                      <div className="min-w-0 leading-tight">
                        <p className="truncate font-medium tracking-wide">{p.author.name}</p>
                        <p className="truncate font-mono text-[11px] text-cyan-100/50">
                          @{p.author.handle} · {p.timeLabel} · {PLACES[h % PLACES.length]}
                        </p>
                      </div>
                      <div className="ml-auto flex shrink-0 flex-col items-end gap-1">
                        <span className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-cyan-100">✓ IA vérifiée</span>
                        <span className="font-mono text-[10px] text-white/40">authenticité {(97 + (h % 30) / 10).toFixed(1)} %</span>
                      </div>
                    </div>

                    <p className="mt-4 text-[15px] font-light leading-relaxed tracking-wide text-white/90">{p.content}</p>
                    {p.media && <Hologram media={p.media} tag={p.id.slice(-4).toUpperCase()} />}

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/70">
                      <span className="flex items-center gap-2">
                        <Wave seed={h} />
                        <b className="font-mono text-cyan-100">{fmt(p.likes)}</b> neuro-likes
                      </span>
                      <span>
                        <b className="font-mono text-fuchsia-200">{p.comments ?? 0}</b> échos
                      </span>
                      <span aria-hidden="true" className="ml-auto flex gap-2">
                        <span className="rounded-full border border-white/10 px-2.5 py-1">Ressentir</span>
                        <span className="rounded-full border border-white/10 px-2.5 py-1">Projeter</span>
                      </span>
                    </div>
                    <CommentThread post={p} eraId={ERA_ID} variant="holo" year={year} />
                  </div>
                </div>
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
