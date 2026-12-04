import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import type { Post } from '../../types'
import { getComments } from './comments'

export interface FeedProps {
  posts: Post[]
  onSeen: (count: number) => void
  year?: number
}

export const fmt = (n: number) => n.toLocaleString('fr-FR')

/** Renders posts and reports how many have been scrolled into view. */
export function PostList({
  posts,
  onSeen,
  render,
  className = '',
}: FeedProps & { render: (p: Post, i: number) => ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null)
  const max = useRef(0)

  useEffect(() => {
    max.current = 0
    const els = root.current?.querySelectorAll<HTMLElement>('[data-i]')
    if (!els) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const n = Number((e.target as HTMLElement).dataset.i) + 1
            if (n > max.current) {
              max.current = n
              onSeen(n)
            }
          }
        }
      },
      { threshold: 0.3 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts])

  return (
    <div ref={root} className={className}>
      {posts.map((p, i) => (
        <div key={p.id} data-i={i}>
          {render(p, i)}
        </div>
      ))}
    </div>
  )
}

export type CommentVariant = 'wall' | 'insta' | 'thread' | 'holo' | 'memory'

/** Era-styled comment thread under a post. Comments are generated deterministically per post. */
export function CommentThread({ post, eraId, variant, year }: { post: Post; eraId: string; variant: CommentVariant; year?: number }) {
  const comments = useMemo(() => getComments(post, eraId), [post, eraId])
  const when = (t: string) => (year ? `${t} · ${year}` : t)

  if (variant === 'wall') {
    return (
      <div className="mt-1 bg-[#edeff4] px-2 py-1.5">
        {comments.map((c, i) => (
          <p key={i} className="py-0.5 text-[11px] leading-snug">
            <b className="text-[#3b5998]">{c.author.name}</b> {c.text}
            <span className="text-[#90949c]"> · {when(c.timeLabel)}</span>
          </p>
        ))}
      </div>
    )
  }

  if (variant === 'insta') {
    return (
      <div className="space-y-1 px-3 pt-1.5 text-sm">
        {comments.map((c, i) => (
          <p key={i}>
            <b>{c.author.handle}</b> {c.text}
            <span className="pl-1 align-middle text-xs text-[#8e8e8e]">{when(c.timeLabel)}</span>
          </p>
        ))}
      </div>
    )
  }

  if (variant === 'thread') {
    return (
      <div className="mt-2 space-y-2 border-l-2 border-[#2f3336] pl-3">
        {comments.map((c, i) => (
          <div key={i} className="text-[13px]">
            <span className="font-bold text-[#e7e9ea]">{c.author.name}</span>{' '}
            <span className="text-[#71767b]">@{c.author.handle} · {when(c.timeLabel)}</span>
            <p className="whitespace-pre-wrap text-[#e7e9ea]">{c.text}</p>
            <p className="mt-0.5 text-xs text-[#71767b]">💬 {c.likes}</p>
          </div>
        ))}
      </div>
    )
  }

  if (variant === 'holo') {
    return (
      <div className="mt-3 space-y-2 rounded-2xl bg-white/5 p-3 ring-1 ring-cyan-300/20">
        {comments.map((c, i) => (
          <div key={i} className="flex items-start gap-2 text-[13px] leading-snug text-white/80">
            <span aria-hidden="true">{c.author.avatarEmoji}</span>
            <p>
              <b className="text-cyan-200">{c.author.name}</b> {c.text}
              <span className="text-white/40"> · {when(c.timeLabel)}</span>
            </p>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="mt-3 space-y-1.5 border-l-2 border-[#e9b872]/60 pl-3">
      {comments.map((c, i) => (
        <p key={i} className="text-[15px] italic leading-relaxed text-[#6b5d45]">
          « {c.text} » <span className="text-xs not-italic text-[#8a7a62]">— {c.author.name}, {when(c.timeLabel)}</span>
        </p>
      ))}
    </div>
  )
}
