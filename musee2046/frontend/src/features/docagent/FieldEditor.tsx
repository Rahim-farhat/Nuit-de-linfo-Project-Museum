import { wordDiff } from './diff'
import type { Pending } from '../../types/docagent'
import { AiTag, btnGhost, btnPrimary, input } from './ui'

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
    <p className="rounded-md bg-white px-3 py-2 text-sm leading-relaxed text-stone-800 ring-1 ring-stone-200" aria-label="Différences : suppressions barrées, ajouts surlignés">
      {wordDiff(before, after).map((d, i) =>
        d.type === 'same' ? (
          <span key={i}>{d.text}</span>
        ) : d.type === 'add' ? (
          <ins key={i} className="rounded-sm bg-emerald-100/80 text-emerald-900 no-underline">{d.text}</ins>
        ) : (
          <del key={i} className="rounded-sm bg-red-50 text-red-700/80">{d.text}</del>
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
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-stone-700">{label}</label>
      <textarea id={id} rows={rows} value={p ? p.value : committed} onChange={(e) => change(e.target.value)} className={`${input} resize-y`} />
      {p && (
        <div className="mt-2 rounded-lg border border-[#e8dfcc] bg-[#fbf8f1] p-3" role="group" aria-label={`Modification en attente : ${label}`}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-stone-600">Modification proposée {p.by === 'ia' ? 'par l’assistant' : 'par vous'}</p>
            {p.by === 'ia' && <AiTag />}
          </div>
          {p.note && <p className="mb-2 text-xs text-stone-500">{p.note}</p>}
          <DiffView before={committed} after={p.value} />
          <div className="mt-2.5 flex gap-2">
            <button onClick={() => onAccept(path)} className={`${btnPrimary} px-3 py-1.5 text-xs`}>Accepter</button>
            <button onClick={refuse} className={`${btnGhost} text-xs`}>Refuser</button>
          </div>
        </div>
      )}
    </div>
  )
}
