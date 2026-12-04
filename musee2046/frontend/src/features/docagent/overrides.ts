import type { Exhibit } from '../../types'

const KEY = 'musee2046.docagent.overrides'
export type ExhibitField = 'title' | 'description' | 'descriptionFacile' | 'impact'
type Store = Record<string, Partial<Record<ExhibitField, string>>>

export const exhibitKey = (e: Exhibit) => `${e.year}-${e.title}`

function read(): Store {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Store
  } catch {
    return {}
  }
}

export function getOverrides(e: Exhibit): Partial<Record<ExhibitField, string>> {
  return read()[exhibitKey(e)] ?? {}
}

export function saveOverride(e: Exhibit, field: ExhibitField, value: string): void {
  try {
    const s = read()
    s[exhibitKey(e)] = { ...s[exhibitKey(e)], [field]: value }
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* storage unavailable */
  }
}

export function clearOverrides(e: Exhibit): void {
  try {
    const s = read()
    delete s[exhibitKey(e)]
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* storage unavailable */
  }
}

/** Exhibit with the human-accepted DocAgent edits applied. */
export const withOverrides = (e: Exhibit): Exhibit => ({ ...e, ...getOverrides(e) })
