import type { Issue, Trace } from '../../types/docagent'

export type AgentId = 'analyst' | 'researcher' | 'writer' | 'checker' | 'fix'
export interface StepState {
  status: 'wait' | 'start' | 'done' | 'error' | 'skipped'
  trace?: Trace
  result?: any
}
export type Steps = Record<AgentId, StepState>

export const AGENTS: { id: AgentId; label: string; icon: string; role: string }[] = [
  { id: 'analyst', label: 'Analyste', icon: '🔎', role: "Extrait l'événement, l'année et les faits" },
  { id: 'researcher', label: 'Chercheur', icon: '📚', role: 'Cherche doublons et conflits dans le jeu' },
  { id: 'writer', label: 'Rédacteur', icon: '✍️', role: 'Écrit les posts, leurres et la fiche musée' },
  { id: 'checker', label: 'Vérificateur', icon: '🛡️', role: 'Contrôle dates, cohérence, anachronismes' },
  { id: 'fix', label: 'Correction', icon: '🔧', role: 'Corrige les problèmes réparables' },
]
export const emptySteps = (): Steps => ({
  analyst: { status: 'wait' }, researcher: { status: 'wait' }, writer: { status: 'wait' }, checker: { status: 'wait' }, fix: { status: 'wait' },
})

const SEV: Record<string, string> = { error: 'text-red-700', warning: 'text-amber-700', info: 'text-sky-700' }

function Detail({ id, s }: { id: AgentId; s: StepState }) {
  const r = s.result
  if (s.status === 'wait') return <p className="text-slate-500">En attente de l'agent précédent…</p>
  if (s.status === 'start') return <p className="animate-pulse text-violet-700">Cet agent travaille en ce moment…</p>
  if (!r) return null
  if (s.status === 'error') return <p className="text-red-700">⚠ {r.message}</p>
  if (id === 'analyst') {
    const a = r.analysis
    return (
      <dl className="space-y-1">
        <div><b>Événement :</b> {a.answer || a.title}</div>
        <div><b>Année retenue :</b> {r.year}{a.year && a.year !== r.year ? ` (l'analyse proposait ${a.year}, hors de l'époque)` : ''}</div>
        <div><b>Salle :</b> {a.room}</div>
        {a.summary && <div><b>Résumé :</b> {a.summary}</div>}
        {a.facts?.length > 0 && <div><b>Faits :</b><ul className="list-disc pl-5">{a.facts.map((f: string) => <li key={f}>{f}</li>)}</ul></div>}
        {a.keywords?.length > 0 && <div className="flex flex-wrap gap-1">{a.keywords.map((k: string) => <span key={k} className="rounded bg-slate-200 px-1.5 text-xs">{k}</span>)}</div>}
      </dl>
    )
  }
  if (id === 'researcher') {
    return (
      <div className="space-y-1">
        {r.duplicates.length === 0 && r.same_year.length === 0 && <p>✓ Aucun doublon ni conflit de chronologie.</p>}
        {r.duplicates.map((d: any) => <p key={d.id}>⚠ Doublon possible : « {d.answer} » ({d.year}), similarité {Math.round(d.score * 100)} %</p>)}
        {r.same_year.map((d: any) => <p key={d.id}>ℹ Même année et même époque : « {d.answer} »</p>)}
      </div>
    )
  }
  if (id === 'writer') {
    const e = r.event
    return (
      <div className="space-y-1">
        <div><b>Réponse :</b> {e.answer}</div>
        <div><b>Leurres :</b> {e.decoys.join(' · ')}</div>
        <div><b>Posts :</b> {e.posts.length} (indices {e.posts.map((p: any) => p.clueLevel).join(', ')})</div>
        <div><b>Fiche :</b> {e.exhibit.title}, {e.exhibit.room}</div>
      </div>
    )
  }
  if (id === 'checker') {
    const list: Issue[] = r.issues
    return list.length ? (
      <ul className="space-y-1">{list.map((i) => <li key={i.id} className={SEV[i.severity]}>● {i.message}</li>)}</ul>
    ) : <p>✓ Aucun problème détecté.</p>
  }
  if (s.status === 'skipped') return <p>{r.message}</p>
  return (
    <div className="space-y-1">
      <p><b>Problèmes corrigés par le rédacteur :</b></p>
      <ul className="list-disc pl-5">{r.fixed.map((m: string) => <li key={m}>{m}</li>)}</ul>
      <p>Après revérification : <b>{r.issues.length}</b> point(s) restant(s).</p>
    </div>
  )
}

interface Props {
  steps: Steps
  selected: AgentId | null
  onSelect: (id: AgentId) => void
}

export default function AgentPipeline({ steps, selected, onSelect }: Props) {
  const sel = selected ?? 'analyst'
  return (
    <div>
      <ol className="flex flex-wrap items-stretch gap-y-2" aria-label="Agents, dans l'ordre d'exécution">
        {AGENTS.map((a, i) => {
          const s = steps[a.id]
          const tone =
            s.status === 'done' ? 'border-green-500 bg-green-50 text-green-900'
            : s.status === 'start' ? 'border-violet-500 bg-violet-50 text-violet-900 ring-2 ring-violet-300'
            : s.status === 'error' ? 'border-red-400 bg-red-50 text-red-800'
            : s.status === 'skipped' ? 'border-slate-300 bg-slate-100 text-slate-500'
            : 'border-slate-200 bg-white text-slate-400'
          const mark = { done: '✓', start: '⏳', error: '⚠', skipped: '–', wait: '○' }[s.status]
          return (
            <li key={a.id} className="flex items-center">
              <button
                onClick={() => onSelect(a.id)}
                aria-expanded={sel === a.id}
                aria-label={`${a.label} : ${{ done: 'terminé', start: 'en cours', error: 'erreur', skipped: 'ignoré', wait: 'en attente' }[s.status]}. Afficher le résultat`}
                className={`flex w-32 flex-col items-center rounded-xl border-2 px-2 py-2 text-center transition ${tone} ${sel === a.id ? 'shadow-md outline outline-2 outline-offset-2 outline-slate-900' : ''}`}
              >
                <span className={`text-2xl ${s.status === 'start' ? 'animate-bounce' : ''}`} aria-hidden="true">{a.icon}</span>
                <span className="text-sm font-bold">{a.label}</span>
                <span className="text-xs">{mark} {s.trace ? `${s.trace.duration_ms} ms` : s.status === 'start' ? 'en cours' : s.status === 'skipped' ? 'ignoré' : 'en attente'}</span>
              </button>
              {i < AGENTS.length - 1 && (
                <span aria-hidden="true" className={`mx-1 text-xl ${s.status === 'done' || s.status === 'skipped' ? 'text-green-600' : 'text-slate-300'}`}>→</span>
              )}
            </li>
          )
        })}
      </ol>
      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm" role="region" aria-live="polite" aria-label={`Résultat de l'agent ${AGENTS.find((a) => a.id === sel)?.label}`}>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          {AGENTS.find((a) => a.id === sel)?.icon} {AGENTS.find((a) => a.id === sel)?.label} — {AGENTS.find((a) => a.id === sel)?.role}
        </p>
        {steps[sel].trace && <p className="mb-2 text-xs text-slate-500">Action : {steps[sel].trace!.action}</p>}
        <Detail id={sel} s={steps[sel]} />
        <p className="mt-2 text-[11px] text-violet-700">Généré par IA</p>
      </div>
    </div>
  )
}
