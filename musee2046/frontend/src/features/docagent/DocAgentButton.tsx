import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import type { Exhibit } from '../../types'
import type { Summary } from '../../types/docagent'
import { chat, editText, summarize } from './api'
import { DiffView } from './FieldEditor'
import { clearOverrides, saveOverride, withOverrides, type ExhibitField } from './overrides'

interface Proposal {
  field: ExhibitField
  before: string
  after: string
}
const FIELDS: ExhibitField[] = ['title', 'description', 'descriptionFacile', 'impact']
const LABELS: Record<ExhibitField, string> = { title: 'Titre', description: 'Description', descriptionFacile: 'Lecture facile', impact: 'Impact' }

const ACTIONS = [
  { id: 'facile', label: 'Lecture facile' },
  { id: 'corriger', label: 'Corriger' },
  { id: 'reformuler', label: 'Reformuler' },
  { id: 'verifier', label: 'Vérifier' },
  { id: 'resumer', label: 'Résumer' },
] as const

export default function DocAgentButton({ exhibit }: { exhibit: Exhibit }) {
  const [open, setOpen] = useState(false)
  const [, tick] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [info, setInfo] = useState<Summary | null>(null)
  const [reply, setReply] = useState('')
  const [input, setInput] = useState('')
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  const cur = withOverrides(exhibit)

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector<HTMLElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const rewrite = (field: ExhibitField, source: string, instruction: string) =>
    run(async () => {
      const r = await editText(source, instruction)
      setInfo(null)
      setProposals([{ field, before: cur[field], after: r.text }])
    })

  const action = (id: (typeof ACTIONS)[number]['id']) => {
    if (id === 'facile') return rewrite('descriptionFacile', cur.description, 'Réécris en lecture facile : phrases très courtes, mots simples, une idée par phrase.')
    if (id === 'corriger') return rewrite('description', cur.description, "Corrige l'orthographe, la grammaire et la ponctuation sans changer le sens.")
    if (id === 'reformuler') return rewrite('description', cur.description, 'Reformule de façon claire et vivante, sans ajouter de faits.')
    return run(async () => {
      const r = await summarize(cur, id === 'verifier' ? 'verification' : 'exhibit')
      setProposals([])
      setInfo(r.summary)
    })
  }

  const send = (e: React.FormEvent) => {
    e.preventDefault()
    const message = input.trim()
    if (!message) return
    setInput('')
    run(async () => {
      const ev = { id: 'exhibit', eraId: '', year: cur.year, answer: cur.title, posts: [], decoys: [], exhibit: cur }
      const r = await chat(message, { event: ev, issues: [], sourceText: '' })
      setReply(r.reply)
      setInfo(r.summary)
      setProposals(
        r.proposals
          .map((p) => ({ field: p.path.replace('exhibit.', '') as ExhibitField, before: p.before, after: p.after }))
          .filter((p) => FIELDS.includes(p.field)),
      )
    })
  }

  const accept = (p: Proposal) => {
    saveOverride(exhibit, p.field, p.after)
    setProposals((l) => l.filter((x) => x !== p))
    tick((n) => n + 1)
  }

  return (
    <>
      <button ref={trigger} onClick={() => setOpen(true)} className="rounded-full border-2 border-violet-700 bg-white px-4 py-2 text-sm font-bold text-violet-800 hover:bg-violet-50">
        ✨ DocAgent
      </button>
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label="DocAgent : assistant de rédaction"
          className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col overflow-y-auto bg-white p-4 text-left text-slate-900 shadow-2xl"
          style={{ fontFamily: 'system-ui, sans-serif' }}
        >
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-black">DocAgent</h2>
            <button onClick={() => { setOpen(false); trigger.current?.focus() }} aria-label="Fermer DocAgent" className="rounded border px-2 py-1 text-sm">Fermer</button>
          </div>
          <p className="mb-3 text-xs text-slate-600">Sur : <b>{cur.title}</b></p>

          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Actions rapides">
            {ACTIONS.map((a) => (
              <button key={a.id} disabled={busy} onClick={() => action(a.id)} className="rounded-full bg-violet-700 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40">
                {a.label}
              </button>
            ))}
          </div>

          <div role="status" aria-live="polite">
            {busy && <p className="mb-2 text-sm italic text-slate-500">DocAgent travaille…</p>}
            {reply && <p className="mb-2 rounded bg-violet-50 p-2 text-sm">{reply} <span className="block text-[11px] text-violet-700">Généré par IA</span></p>}
          </div>
          {error && <p role="alert" className="mb-2 rounded bg-red-100 p-2 text-sm text-red-800">{error}</p>}

          {proposals.map((p) => (
            <div key={p.field + p.after} className="mb-3 rounded border border-slate-300 p-2" role="group" aria-label={`Proposition : ${LABELS[p.field]}`}>
              <p className="mb-1 text-sm font-semibold">{LABELS[p.field]} <span className="ml-1 rounded bg-violet-100 px-1.5 py-0.5 text-xs font-normal text-violet-800">Généré par IA</span></p>
              <DiffView before={p.before} after={p.after} />
              <div className="mt-2 flex gap-2">
                <button onClick={() => accept(p)} className="rounded bg-green-700 px-3 py-1 text-sm font-semibold text-white">Accepter</button>
                <button onClick={() => setProposals((l) => l.filter((x) => x !== p))} className="rounded border border-slate-400 px-3 py-1 text-sm">Refuser</button>
              </div>
            </div>
          ))}

          {info && (
            <div className="mb-3 rounded border border-slate-300 p-2 text-sm">
              <p className="font-bold">{info.title} <span className="rounded bg-violet-100 px-1.5 py-0.5 text-xs font-normal text-violet-800">Généré par IA</span></p>
              <p className="my-1">{info.summary}</p>
              {[...info.key_points, ...info.points_of_attention].length > 0 && (
                <ul className="list-disc pl-5">{[...info.key_points, ...info.points_of_attention].map((k) => <li key={k}>{k}</li>)}</ul>
              )}
            </div>
          )}

          <details className="mb-3 text-sm">
            <summary className="cursor-pointer font-semibold">Version actuelle de la fiche</summary>
            {FIELDS.map((f) => <p key={f} className="mt-1"><b>{LABELS[f]} :</b> {cur[f]}</p>)}
            <button onClick={() => { clearOverrides(exhibit); tick((n) => n + 1) }} className="mt-2 rounded border border-slate-400 px-2 py-1 text-xs">Revenir à l'original</button>
          </details>

          <form onSubmit={send} className="mt-auto flex gap-2 pt-2">
            <label htmlFor="da-chat" className="sr-only">Votre demande à DocAgent</label>
            <input id="da-chat" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ex. : simplifie l'impact" className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1.5 text-sm" />
            <button disabled={busy} className="rounded bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40">Envoyer</button>
          </form>
          <p className="mt-2 text-[11px] text-slate-500">Généré par IA, validé par un humain. Rien n'est enregistré sans votre accord.</p>
        </div>
      )}
    </>
  )
}
