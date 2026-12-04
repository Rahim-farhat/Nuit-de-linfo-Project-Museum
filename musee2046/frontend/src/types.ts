export interface Era {
  id: string
  appName: string
  yearRange: string
  isFuture: boolean
}

export interface Author {
  name: string
  handle: string
  avatarEmoji: string
}

export interface Media {
  emoji: string
  gradient: string
  alt: string
}

export interface Comment {
  author: Author
  text: string
  likes: number
  timeLabel: string
}

export interface Post {
  id: string
  type: 'text' | 'photo'
  author: Author
  content: string
  media?: Media
  likes: number
  comments?: number
  timeLabel: string
  clueLevel: 1 | 2 | 3
}

export interface Exhibit {
  title: string
  year: number
  room: string
  description: string
  descriptionFacile: string
  impact: string
}

export interface GameEvent {
  id: string
  eraId: string
  year: number
  answer: string
  decoys: string[]
  posts: Post[]
  exhibit: Exhibit
}
