// Single entry point for all content access.
// An AI backend will replace the local JSON implementation later.
import erasData from '../../../data/eras.json'
import eventsData from '../../../data/events.json'
import type { Era, GameEvent, Post } from '../types'

const eras = erasData as Era[]
const events = eventsData as GameEvent[]

export function getEras(): Era[] {
  return eras
}

export function getEvents(): GameEvent[] {
  return events
}

export function getEvent(id: string): GameEvent | undefined {
  return events.find((e) => e.id === id)
}

export function getEventsByEra(eraId: string): GameEvent[] {
  return events.filter((e) => e.eraId === eraId)
}

export function pickRandomEvent(eraId: string): GameEvent {
  const pool = getEventsByEra(eraId)
  return pool[Math.floor(Math.random() * pool.length)]
}

export function getSortedPosts(event: GameEvent): Post[] {
  return [...event.posts].sort((a, b) => a.clueLevel - b.clueLevel)
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function getChoices(event: GameEvent): string[] {
  return shuffle([event.answer, ...event.decoys])
}
