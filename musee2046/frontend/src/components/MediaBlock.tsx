import type { Media } from '../types'

interface Props {
  media: Media
  className?: string
  emojiSize?: string
}

export default function MediaBlock({ media, className = '', emojiSize = 'text-6xl' }: Props) {
  return (
    <div
      role="img"
      aria-label={media.alt}
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: media.gradient }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: 'radial-gradient(circle at 25% 15%, rgba(255,255,255,0.38), transparent 55%)' }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.32) 100%)' }}
      />
      <div aria-hidden="true" className="absolute h-3/4 w-3/4 rounded-full border border-white/25" />
      <div aria-hidden="true" className="absolute h-1/2 w-1/2 rounded-full border border-white/15" />
      <span
        aria-hidden="true"
        className={`media-bob relative drop-shadow-[0_12px_20px_rgba(0,0,0,0.35)] ${emojiSize}`}
      >
        {media.emoji}
      </span>
    </div>
  )
}
