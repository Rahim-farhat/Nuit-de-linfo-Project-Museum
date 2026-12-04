import type React from 'react'
import { useState } from 'react'
import { chat } from './api'
import type { ChatResponse } from '../../types/docagent'
import { BRASS, Icon, SERIF } from './ui'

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
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: 'ia', text: 'Je peux corriger, reformuler, simplifier, vérifier ou résumer le souvenir en cours. Chaque proposition vous est soumise avant d’être appliquée.' },
  ])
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
    <section aria-label="Demandez à DocAgent" className="flex flex-col rounded-2xl border border-stone-200 bg-white">
      <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
        <h3 className="text-lg text-stone-900" style={SERIF}>Demandez à DocAgent</h3>
        <span className="flex items-center gap-1.5 text-xs text-stone-500">
          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${hasEvent ? 'bg-emerald-600' : 'bg-stone-300'}`} />
          {hasEvent ? 'Souvenir chargé' : 'Aucun souvenir'}
        </span>
      </div>
      <div className="max-h-[26rem] min-h-[10rem] space-y-4 overflow-y-auto px-5 py-4" role="log" aria-live="polite">
        {msgs.map((m, i) =>
          m.role === 'user' ? (
            <p key={i} className="ml-8 rounded-xl bg-stone-100 px-3.5 py-2 text-sm text-stone-900">{m.text}</p>
          ) : (
            <div key={i} className="border-l-2 pl-3" style={{ borderColor: BRASS }}>
              <p className="text-sm leading-relaxed text-stone-800">{m.text}</p>
              {i > 0 && <p className="mt-1 text-[10px] uppercase tracking-wider text-stone-400">Généré par IA</p>}
            </div>
          ),
        )}
        {busy && <p className="text-sm text-stone-400">Rédaction de la réponse…</p>}
      </div>
      <div className="border-t border-stone-200 px-5 py-4">
        <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Suggestions">
          {CHIPS.map((c) => (
            <button key={c} onClick={() => ask(c)} disabled={busy} className="rounded-full border border-stone-200 px-2.5 py-1 text-xs text-stone-600 transition hover:border-stone-400 hover:text-stone-900 disabled:opacity-40">
              {c}
            </button>
          ))}
        </div>
        <form onSubmit={send} className="flex items-center gap-2 rounded-xl border border-stone-200 bg-[#faf9f6] py-1 pl-3.5 pr-1 focus-within:border-stone-400">
          <label htmlFor="chat-in" className="sr-only">Votre message</label>
          <input
            id="chat-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={hasEvent ? 'Ex. : raccourcis la fiche du musée' : 'Posez une question…'}
            className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
          />
          <button disabled={busy || !input.trim()} aria-label="Envoyer" className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-900 text-white transition hover:bg-stone-700 disabled:opacity-30">
            <Icon name="send" className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </section>
  )
}
