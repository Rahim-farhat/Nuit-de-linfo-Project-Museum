import type { ChatResponse, GenerateResponse, Summary, Trace } from '../../types/docagent'
import type { GameEvent } from '../../types'

export const BASE = ((import.meta.env.VITE_DOCAGENT_URL as string | undefined) ?? 'http://localhost:8000').replace(/\/+$/, '')

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(BASE + path, init)
  } catch {
    throw new Error("Le serveur DocAgent est injoignable (lancez : uvicorn main:app --port 8000 dans docagent/).")
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(typeof body.detail === 'string' ? body.detail : `Erreur ${res.status}`)
  }
  return res.json()
}

const post = <T,>(path: string, body: unknown) =>
  req<T>(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

export const uploadFile = (file: File) => {
  const fd = new FormData()
  fd.append('file', file)
  return req<{ text: string }>('/upload', { method: 'POST', body: fd })
}
export const generateEvent = (text: string, eraId: string) => post<GenerateResponse>('/generate-event', { text, eraId })
export const editText = (text: string, instruction: string, eraId?: string) =>
  post<{ text: string; traces: Trace[] }>('/edit', { text, instruction, eraId })
export const chat = (message: string, context: unknown) => post<ChatResponse>('/chat', { message, context })
export const summarize = (data: unknown, type = 'event') => post<{ summary: Summary; traces: Trace[] }>('/summarize', { type, data })
export const publish = (event: GameEvent) => post<{ ok: boolean; total: number }>('/publish', { event, validated: true })

export interface StepMsg {
  agent?: string
  status?: 'start' | 'done' | 'error' | 'skipped'
  trace?: Trace
  result?: any
  final?: GenerateResponse
}

/** Streams the agent pipeline (NDJSON): one message per agent start/done, then `final`. */
export async function generateStream(text: string, eraId: string, onMsg: (m: StepMsg) => void): Promise<void> {
  let res: Response
  try {
    res = await fetch(BASE + '/generate-event/stream', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, eraId }) })
  } catch {
    throw new Error('Le serveur DocAgent est injoignable (lancez : uvicorn main:app --port 8000 dans docagent/).')
  }
  if (!res.ok || !res.body) {
    const body = await res.json().catch(() => ({}))
    throw new Error(typeof body.detail === 'string' ? body.detail : `Erreur ${res.status}`)
  }
  const reader = res.body.getReader()
  const dec = new TextDecoder()
  let buf = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buf += dec.decode(value, { stream: true })
    const lines = buf.split('\n')
    buf = lines.pop() ?? ''
    for (const l of lines) if (l.trim()) onMsg(JSON.parse(l))
  }
  if (buf.trim()) onMsg(JSON.parse(buf))
}
