import { useEffect, useRef, type ReactNode } from 'react'
import type { Post } from '../../types'

export interface FeedProps {
  posts: Post[]
  onSeen: (count: number) => void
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
