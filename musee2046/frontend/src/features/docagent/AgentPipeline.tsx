import type React from 'react'
import type { Issue, Trace } from '../../types/docagent'
import { AiTag, BRASS, Icon, SERIF } from './ui'

export type AgentId = 'analyst' | 'researcher' | 'writer' | 'checker' | 'fix'
export interface StepState {
  status: 'wait' | 'start' | 'done' | 'error' | 'skipped'
  trace?: Trace
  result?: any
}
export type Steps = Record<AgentId, StepState>

export const AGENTS: { id: AgentId; label: string; task: string; role: string }[] = [
  { id: 'analyst', label: 'Analyste', task: 'Analyse', role: "Extrait l'événement, l'année, la salle et les faits." },
  { id: 'researcher', label: 'Chercheur', task: 'Recherche', role: 'Compare avec les souvenirs déjà exposés au musée.' },
  { id: 'writer', label: 'Rédacteur', task: 'Rédaction', role: 'Écrit les posts, les leurres et la fiche du musée.' },
  { id: 'checker', label: 'Vérificateur', task: 'Vérification', role: 'Contrôle les dates, la cohérence et les anachronismes.' },
  { id: 'fix', label: 'Correcteur', task: 'Correction', role: "Répare ce qui peut l'être, puis fait revérifier." },
]
export const emptySteps = (): Steps => ({
  analyst: { status: 'wait' }, researcher: { status: 'wait' }, writer: { status: 'wait' }, checker: { status: 'wait' }, fix: { status: 'wait' },
})

const STATUS_TEXT = { done: 'terminé', start: 'en cours', error: 'erreur', skipped: 'ignoré', wait: 'en attente' }
const DOT: Record<string, string> = { error: 'bg-red-600', warning: 'bg-amber-500', info: 'bg-stone-400' }

function Node({ status, n }: { status: StepState['status']; n: number }) {
  if (status === 'done') return <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900 text-white"><Icon name="check" /></span>
  if (status === 'error') return <span className="flex h-8 w-8 items-center justify-center rounded-full border border-red-600 bg-white text-red-600"><Icon name="alert" /></span>
  if (status === 'skipped') return <span className="flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-stone-300 bg-white text-stone-400"><Icon name="dash" /></span>
  if (status === 'start')
    return (
      <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white font-mono text-xs" style={{ color: BRASS }}>
        <svg viewBox="0 0 32 32" className="absolute inset-0 h-8 w-8 animate-spin" aria-hidden="true">
          <circle cx="16" cy="16" r="15" fill="none" stroke="#e7e5e4" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="15" fill="none" stroke={BRASS} strokeWidth="1.5" strokeDasharray="24 100" strokeLinecap="round" />
        </svg>
        {n}
      </span>
    )
  return <span className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-300 bg-white font-mono text-xs text-stone-400">{n}</span>
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-3 py-1.5">
      <dt className="text-stone-500">{k}</dt>
      <dd className="text-stone-800">{children}</dd>
    </div>
  )
}

function Detail({ id, s }: { id: AgentId; s: StepState }) {
  const r = s.result
  if (s.status === 'wait') return <p className="text-stone-500">En attente de l'étape précédente.</p>
  if (s.status === 'start') return <p className="text-stone-600">Travail en cours…</p>
  if (!r) return null
  if (s.status === 'error') return <p className="text-red-700">{r.message}</p>
  if (id === 'analyst') {
    const a = r.analysis
    return (
      <dl className="divide-y divide-stone-200/70">
        <Row k="Événement">{a.answer || a.title}</Row>
        <Row k="Année retenue">
          <span className="font-mono">{r.year}</span>
          {a.year && a.year !== r.year && <span className="text-stone-500"> (le texte suggérait {a.year}, hors de l'époque)</span>}
        </Row>
        <Row k="Salle">{a.room}</Row>
        {a.summary && <Row k="Résumé">{a.summary}</Row>}
        {a.facts?.length > 0 && <Row k="Faits"><ul className="space-y-1">{a.facts.map((f: string) => <li key={f}>{f}</li>)}</ul></Row>}
        {a.keywords?.length > 0 && (
          <Row k="Mots-clés">
            <span className="flex flex-wrap gap-1.5">{a.keywords.map((k: string) => <span key={k} className="rounded border border-stone-200 bg-white px-1.5 py-0.5 text-xs">{k}</span>)}</span>
          </Row>
        )}
      </dl>
    )
  }
  if (id === 'researcher') {
    if (!r.duplicates.length && !r.same_year.length) return <p className="text-stone-700">Aucun doublon ni conflit de chronologie dans les collections.</p>
    return (
      <ul className="space-y-1.5">
        {r.duplicates.map((d: any) => <li key={d.id}>Proche de « {d.answer} » ({d.year}) <span className="font-mono text-xs text-stone-500">{Math.round(d.score * 100)} %</span></li>)}
        {r.same_year.map((d: any) => <li key={d.id} className="text-stone-600">Même année et même époque que « {d.answer} ».</li>)}
      </ul>
    )
  }
  if (id === 'writer') {
    const e = r.event
    return (
      <dl className="divide-y divide-stone-200/70">
        <Row k="Réponse">{e.answer}</Row>
        <Row k="Leurres">{e.decoys.join(' · ')}</Row>
        <Row k="Posts"><span className="font-mono">{e.posts.length}</span> <span className="text-stone-500">· indices {e.posts.map((p: any) => p.clueLevel).join(' ')}</span></Row>
        <Row k="Fiche">{e.exhibit.title}, {e.exhibit.room}</Row>
      </dl>
    )
  }
  if (id === 'checker') {
    const list: Issue[] = r.issues
    if (!list.length) return <p className="text-stone-700">Aucun problème détecté.</p>
    return (
      <ul className="space-y-1.5">
        {list.map((i) => (
          <li key={i.id} className="flex gap-2.5"><span aria-hidden="true" className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${DOT[i.severity]}`} />{i.message}</li>
        ))}
      </ul>
    )
  }
  if (s.status === 'skipped') return <p className="text-stone-700">{r.message}</p>
  return (
    <div className="space-y-2">
      <ul className="space-y-1.5">
        {r.fixed.map((m: string) => <li key={m} className="flex gap-2.5"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-stone-500" />{m}</li>)}
      </ul>
      <p className="text-stone-600">Après revérification : <span className="font-mono">{r.issues.length}</span> point(s) restant(s).</p>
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
  const idx = AGENTS.findIndex((a) => a.id === sel)
  const agent = AGENTS[idx]
  const passed = (s: StepState) => s.status === 'done' || s.status === 'skipped'
  return (
    <div>
      <ol className="grid grid-cols-5" aria-label="Étapes, dans l'ordre d'exécution">
        {AGENTS.map((a, i) => {
          const s = steps[a.id]
          return (
            <li key={a.id} className="relative flex justify-center">
              {i > 0 && <span aria-hidden="true" className={`absolute left-0 right-1/2 top-[19px] h-px ${passed(steps[AGENTS[i - 1].id]) ? 'bg-stone-900' : 'bg-stone-200'}`} />}
              {i < AGENTS.length - 1 && <span aria-hidden="true" className={`absolute left-1/2 right-0 top-[19px] h-px ${passed(s) ? 'bg-stone-900' : 'bg-stone-200'}`} />}
              <button
                onClick={() => onSelect(a.id)}
                aria-pressed={sel === a.id}
                aria-label={`${a.label} : ${STATUS_TEXT[s.status]}. Afficher le détail`}
                className="relative z-10 flex flex-col items-center gap-1.5 rounded-lg px-1 pb-2 pt-1"
              >
                <Node status={s.status} n={i + 1} />
                <span className={`text-[13px] ${sel === a.id ? 'font-semibold text-stone-900' : 'text-stone-600'}`}>{a.task}</span>
                <span className="font-mono text-[11px] text-stone-400">{s.trace ? `${(s.trace.duration_ms / 1000).toFixed(1)} s` : STATUS_TEXT[s.status]}</span>
                {sel === a.id && <span aria-hidden="true" className="absolute -bottom-px left-1/4 right-1/4 h-0.5 rounded-full" style={{ background: BRASS }} />}
              </button>
            </li>
          )
        })}
      </ol>

      <div className="mt-5 rounded-xl border border-stone-200 bg-[#faf9f6] p-5 text-sm" role="region" aria-live="polite" aria-label={`Détail : ${agent.label}`}>
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-stone-500">Étape {idx + 1} · {agent.label}</p>
            <p className="mt-0.5 text-lg text-stone-900" style={SERIF}>{agent.role}</p>
          </div>
          {steps[sel].status === 'done' && <AiTag />}
        </div>
        {steps[sel].trace && (
          <p className="mb-3 text-xs text-stone-500">
            {steps[sel].trace!.action} · <span className="font-mono">{steps[sel].trace!.duration_ms} ms</span>
          </p>
        )}
        <Detail id={sel} s={steps[sel]} />
      </div>
    </div>
  )
}
