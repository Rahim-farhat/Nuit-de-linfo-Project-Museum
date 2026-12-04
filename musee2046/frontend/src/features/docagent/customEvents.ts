import type { GameEvent } from '../../types'
import { BASE } from './api'

const ERAS = ['2006', '2016', '2026', '2036', '2046']

/** Minimal shape check so a malformed custom event can never break the game. */
function isValid(e: any): e is GameEvent {
  return (
    e && typeof e.id === 'string' && ERAS.includes(e.eraId) && typeof e.year === 'number' && typeof e.answer === 'string' && e.answer &&
    Array.isArray(e.decoys) && e.decoys.length === 3 && e.decoys.every((d: unknown) => typeof d === 'string') &&
    Array.isArray(e.posts) && e.posts.length >= 6 && e.posts.length <= 8 &&
    e.posts.every((p: any) => p && typeof p.content === 'string' && p.author && [1, 2, 3].includes(p.clueLevel)) &&
    e.exhibit && ['title', 'room', 'description', 'descriptionFacile', 'impact'].every((k) => typeof e.exhibit[k] === 'string')
  )
}

/** Human-validated events published by DocAgent. Returns [] if the backend is offline or invalid. */
export async function loadCustomEvents(): Promise<GameEvent[]> {
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 2000)
    const res = await fetch(`${BASE}/events/custom`, { signal: ctrl.signal })
    clearTimeout(t)
    if (!res.ok) return []
    const data = await res.json()
    return Array.isArray(data) ? data.filter(isValid) : []
  } catch {
    return []
  }
}
