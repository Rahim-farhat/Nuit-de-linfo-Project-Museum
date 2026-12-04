import type { Issue } from '../../types/docagent'
import { Icon } from './ui'

const META = {
  error: { label: 'Erreur', dot: 'bg-red-600', text: 'text-red-700' },
  warning: { label: 'Attention', dot: 'bg-amber-500', text: 'text-amber-700' },
  info: { label: 'Info', dot: 'bg-stone-400', text: 'text-stone-500' },
}

interface Props {
  issues: Issue[]
  busyId: string | null
  onApply: (i: Issue) => void
}

export default function IssuesList({ issues, busyId, onApply }: Props) {
  if (!issues.length)
    return (
      <p className="flex items-center gap-2 text-sm text-stone-700">
        <Icon name="check" className="h-4 w-4 text-emerald-700" /> Aucun problème détecté.
      </p>
    )
  const count = (s: Issue['severity']) => issues.filter((i) => i.severity === s).length
  return (
    <div>
      <p className="mb-3 flex flex-wrap gap-4 text-xs text-stone-500">
        {(['error', 'warning', 'info'] as const).map((s) => (
          <span key={s} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${META[s].dot}`} />
            <span className="font-mono text-stone-800">{count(s)}</span> {META[s].label.toLowerCase()}
          </span>
        ))}
      </p>
      <ul className="divide-y divide-stone-200 border-y border-stone-200">
        {issues.map((i) => (
          <li key={i.id} className="flex gap-3 py-3.5">
            <span aria-hidden="true" className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${META[i.severity].dot}`} />
            <div className="min-w-0 flex-1">
              <p className={`text-[11px] font-semibold uppercase tracking-wider ${META[i.severity].text}`}>{META[i.severity].label}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-stone-800">{i.message}</p>
              {i.path && (
                <button
                  onClick={() => onApply(i)}
                  disabled={busyId === i.id}
                  className="mt-1.5 inline-flex items-center gap-1 text-sm font-medium text-stone-900 underline-offset-4 hover:underline disabled:opacity-50"
                >
                  {i.suggestion ? 'Appliquer la suggestion' : busyId === i.id ? 'Recherche d’une correction…' : 'Proposer une correction'}
                  <Icon name="arrow" className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
