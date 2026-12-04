import type React from 'react'
import { useState } from 'react'
import { chat } from './api'
import type { ChatResponse } from '../../types/docagent'

interface Msg {
  role: 'user' | 'ia'
  text: string
}

interface Props {
  hasEvent: boolean
  context: () => unknown
  onResult: (r: ChatResponse) => void
}

const CHIPS = ['Simplifie la description', 'Vérifie la cohérence', "Résume l'événement", 'Rends le post 1 plus drôle']

export default function ChatPanel({ hasEvent, context, onResult }: Props) {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'ia', text: 'Bonjour ! Je corrige, reformule, simplifie, vérifie et résume. Générez un souvenir pour que je puisse travailler dessus.' }])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)

  const ask = async (message: string) => {
    if (!message || busy) return
    setInput('')
    setMsgs((m) => [...m, { role: 'user', text: message }])
    setBusy(true)
    try {
      const r = await chat(message, context())
      setMsgs((m) => [...m, { role: 'ia', text: r.reply }])
      onResult(r)
    } catch (err) {
      setMsgs((m) => [...m, { role: 'ia', text: (err as Error).message }])
    } finally {
      setBusy(false)
    }
  }
  const send = (e: React.FormEvent) => {
    e.preventDefault()
    ask(input.trim())
  }

  return (
    <section aria-label="Demandez à DocAgent" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <h3 className="bg-gradient-to-r from-violet-700 to-fuchsia-600 px-4 py-3 font-bold text-white">💬 Demandez à DocAgent</h3>
      <div className="p-3">
        <div className="mb-3 max-h-80 space-y-2 overflow-y-auto" role="log" aria-live="polite">
          {msgs.map((m, i) => (
            <p key={i} className={`rounded-2xl px-3 py-2 text-sm ${m.role === 'user' ? 'ml-8 rounded-br-sm bg-slate-900 text-white' : 'mr-8 rounded-bl-sm bg-violet-50'}`}>
              {m.text}
              {m.role === 'ia' && i > 0 && <span className="mt-1 block text-[11px] text-violet-700">Généré par IA</span>}
            </p>
          ))}
          {busy && <p className="animate-pulse text-sm italic text-slate-500">DocAgent réfléchit…</p>}
        </div>
        <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label="Suggestions">
          {CHIPS.map((c) => (
            <button key={c} onClick={() => ask(c)} disabled={busy} className="rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs text-violet-800 hover:bg-violet-100 disabled:opacity-40">
              {c}
            </button>
          ))}
        </div>
        <form onSubmit={send} className="flex gap-2">
          <label htmlFor="chat-in" className="sr-only">Votre message</label>
          <input
            id="chat-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={hasEvent ? 'Votre demande…' : 'Posez une question ou générez un souvenir'}
            className="min-w-0 flex-1 rounded-full border border-slate-300 px-3 py-2 text-sm"
          />
          <button disabled={busy || !input.trim()} className="rounded-full bg-violet-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">Envoyer</button>
        </form>
      </div>
    </section>
  )
}
