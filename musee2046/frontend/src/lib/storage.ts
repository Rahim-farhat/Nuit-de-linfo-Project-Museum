const UNLOCKED = 'musee2046.unlocked'
const BEST = 'musee2046.best'

export function getUnlocked(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(UNLOCKED) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export function unlock(id: string): void {
  try {
    const cur = getUnlocked()
    if (!cur.includes(id)) localStorage.setItem(UNLOCKED, JSON.stringify([...cur, id]))
  } catch {
    /* storage unavailable */
  }
}

export function getBestScore(): number {
  try {
    return Number(localStorage.getItem(BEST) ?? 0) || 0
  } catch {
    return 0
  }
}

export function saveBestScore(score: number): number {
  const best = Math.max(score, getBestScore())
  try {
    localStorage.setItem(BEST, String(best))
  } catch {
    /* storage unavailable */
  }
  return best
}
