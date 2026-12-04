import type { GameEvent } from '../types'

export type Severity = 'error' | 'warning' | 'info'

export interface Issue {
  id: string
  severity: Severity
  code: string
  message: string
  path: string | null
  suggestion?: { path: string; value: string | number }
}

export interface Trace {
  agent: string
  action: string
  duration_ms: number
}

export interface Summary {
  title: string
  summary: string
  key_points: string[]
  points_of_attention: string[]
  next_steps: string[]
  markdown: string
}

export interface GenerateResponse {
  label: string
  analysis: { title?: string; summary?: string; year?: number | null; room?: string; facts?: string[] }
  event: GameEvent | null
  issues: Issue[]
  traces: Trace[]
  warnings: string[]
}

export interface ChatResponse {
  label: string
  intent: string
  reply: string
  proposals: { path: string; before: string; after: string }[]
  issues: Issue[]
  summary: Summary | null
  traces: Trace[]
}

/** path -> proposed new value (text) not yet accepted by the human */
export type Pending = Record<string, { value: string; by: 'human' | 'ia'; note?: string }>
