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
      className={`flex items-center justify-center ${className}`}
      style={{ background: media.gradient }}
    >
      <span aria-hidden="true" className={emojiSize}>
        {media.emoji}
      </span>
    </div>
  )
}
