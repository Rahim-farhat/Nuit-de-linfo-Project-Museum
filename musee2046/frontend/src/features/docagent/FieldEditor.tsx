import { wordDiff } from './diff'
import type { Pending } from '../../types/docagent'

interface Props {
  label: string
  path: string
  committed: string
  pending: Pending
  setPending: (p: Pending) => void
  onAccept: (path: string) => void
  rows?: number
}

export function DiffView({ before, after }: { before: string; after: string }) {
  return (
    <p className="rounded border border-slate-300 bg-white p-2 text-sm leading-relaxed" aria-label="Différences : suppressions barrées en rouge, ajouts en vert">
      {wordDiff(before, after).map((d, i) =>
        d.type === 'same' ? (
          <span key={i}>{d.text}</span>
        ) : d.type === 'add' ? (
          <ins key={i} className="bg-green-100 text-green-900 no-underline">{d.text}</ins>
        ) : (
          <del key={i} className="bg-red-100 text-red-800">{d.text}</del>
        ),
      )}
    </p>
  )
}

export default function FieldEditor({ label, path, committed, pending, setPending, onAccept, rows = 2 }: Props) {
  const p = pending[path]
  const id = `f-${path}`
  const change = (v: string) => {
    const next = { ...pending }
    if (v === committed) delete next[path]
    else next[path] = { value: v, by: 'human' }
    setPending(next)
  }
  const refuse = () => {
    const next = { ...pending }
    delete next[path]
    setPending(next)
  }
  return (
    <div className="mb-3">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
        {p?.by === 'ia' && <span className="ml-2 rounded bg-violet-100 px-1.5 py-0.5 text-xs font-normal text-violet-800">Généré par IA</span>}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={p ? p.value : committed}
        onChange={(e) => change(e.target.value)}
        className="w-full rounded border border-slate-300 bg-white p-2 text-sm"
      />
      {p && (
        <div className="mt-1 space-y-1" role="group" aria-label={`Modification en attente : ${label}`}>
          {p.note && <p className="text-xs text-slate-500">{p.note}</p>}
          <DiffView before={committed} after={p.value} />
          <div className="flex gap-2">
            <button onClick={() => onAccept(path)} className="rounded bg-green-700 px-3 py-1 text-sm font-semibold text-white">Accepter</button>
            <button onClick={refuse} className="rounded border border-slate-400 px-3 py-1 text-sm">Refuser</button>
          </div>
        </div>
      )}
    </div>
  )
}
