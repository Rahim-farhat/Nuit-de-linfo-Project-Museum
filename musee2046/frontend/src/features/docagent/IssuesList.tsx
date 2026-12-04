import type { Issue } from '../../types/docagent'

const STYLE = {
  error: 'bg-red-100 text-red-800 border-red-300',
  warning: 'bg-amber-100 text-amber-900 border-amber-300',
  info: 'bg-sky-100 text-sky-800 border-sky-300',
}
const LABEL = { error: 'Erreur', warning: 'Attention', info: 'Info' }

interface Props {
  issues: Issue[]
  busyId: string | null
  onApply: (i: Issue) => void
}

export default function IssuesList({ issues, busyId, onApply }: Props) {
  if (!issues.length) return <p className="text-sm text-green-800">✓ Aucun problème détecté.</p>
  return (
    <ul className="space-y-2">
      {issues.map((i) => (
        <li key={i.id} className={`rounded border p-3 text-sm ${STYLE[i.severity]}`}>
          <span className="mr-2 rounded bg-white/70 px-1.5 py-0.5 text-xs font-bold uppercase">{LABEL[i.severity]}</span>
          {i.message}
          {i.path && (
            <div className="mt-2">
              <button
                onClick={() => onApply(i)}
                disabled={busyId === i.id}
                className="rounded border border-current bg-white/80 px-2 py-1 text-xs font-semibold disabled:opacity-50"
              >
                {i.suggestion ? 'Appliquer la suggestion' : busyId === i.id ? 'Recherche…' : 'Proposer une correction'}
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
