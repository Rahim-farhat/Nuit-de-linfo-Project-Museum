import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getEras } from '../../services/content'
import type { GameEvent } from '../../types'
import type { ChatResponse, GenerateResponse, Issue, Pending, Summary, Trace } from '../../types/docagent'
import { editText, generateStream, publish, summarize, uploadFile } from './api'
import { getPath, setPath } from './diff'
import { exportJson, exportMarkdown } from './exportDoc'
import FieldEditor from './FieldEditor'
import IssuesList from './IssuesList'
import ChatPanel from './ChatPanel'
import AgentPipeline, { AGENTS, emptySteps, type AgentId, type Steps } from './AgentPipeline'
import Preview from './Preview'

const AGENT_LABEL: Record<string, string> = {
  orchestrator: 'Orchestrateur', analyst: 'Analyste', researcher: 'Chercheur', checker: 'Vérificateur', writer: 'Rédacteur', synthesizer: 'Synthétiseur',
}

const section = 'mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'
const num = 'inline-flex h-7 w-7 items-center justify-center rounded-full bg-violet-700 text-sm font-bold text-white'
const h2 = 'mb-3 flex flex-wrap items-center gap-2 text-lg font-bold'

export default function CuratorPage() {
  const eras = getEras()
  const [text, setText] = useState('')
  const [eraId, setEraId] = useState(eras[2]?.id ?? eras[0].id)
  const [fileName, setFileName] = useState('')
  const [loading, setLoading] = useState(false)
  const [steps, setSteps] = useState<Steps>(emptySteps())
  const [selected, setSelected] = useState<AgentId | null>(null)
  const manual = useRef(false)
  const [started, setStarted] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState<GenerateResponse | null>(null)
  const [event, setEvent] = useState<GameEvent | null>(null)
  const [issues, setIssues] = useState<Issue[]>([])
  const [traces, setTraces] = useState<Trace[]>([])
  const [pending, setPending] = useState<Pending>({})
  const [summary, setSummary] = useState<Summary | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [validated, setValidated] = useState(false)
  const [published, setPublished] = useState(false)

  const addTraces = (t: Trace[]) => setTraces((cur) => [...cur, ...t])
  const fail = (e: unknown) => setError((e as Error).message)

  const onFile = async (f: File | undefined) => {
    if (!f) return
    setError('')
    setFileName(f.name)
    try {
      setText((await uploadFile(f)).text)
      setStatus(`Document « ${f.name} » chargé (traité en mémoire, non conservé).`)
    } catch (e) {
      fail(e)
    }
  }

  const generate = async () => {
    setError('')
    setLoading(true)
    setStarted(true)
    setSteps(emptySteps())
    setSelected('analyst')
    manual.current = false
    setResult(null)
    setEvent(null)
    setIssues([])
    setTraces([])
    setPending({})
    setSummary(null)
    setValidated(false)
    setPublished(false)
    setStatus('Les agents travaillent…')
    try {
      await generateStream(text, eraId, (m) => {
        if (m.final) {
          setResult(m.final)
          setEvent(m.final.event)
          setIssues(m.final.issues)
          setTraces(m.final.traces)
          setStatus(`Terminé : ${m.final.issues.length} point(s) relevé(s).`)
          return
        }
        const id = m.agent as AgentId
        setSteps((s) => ({ ...s, [id]: { status: m.status!, trace: m.trace ?? s[id].trace, result: m.result ?? s[id].result } }))
        if (m.status === 'start') {
          if (!manual.current) setSelected(id)
          setStatus(`${AGENTS.find((a) => a.id === id)?.label} au travail…`)
        }
      })
    } catch (e) {
      fail(e)
      setStatus('')
    } finally {
      setLoading(false)
    }
  }

  const acceptField = (path: string) => {
    if (!event || !pending[path]) return
    const raw = pending[path].value
    const val = path === 'year' ? Number(raw) : raw
    if (path === 'year' && !Number.isFinite(val)) return setError("L'année doit être un nombre.")
    let next = setPath(event, path, val)
    if (path === 'year') next = setPath(next, 'exhibit.year', val)
    setEvent(next)
    const rest = { ...pending }
    delete rest[path]
    setPending(rest)
    setStatus('Modification acceptée.')
  }

  const applyIssue = async (i: Issue) => {
    if (!event || !i.path) return
    setError('')
    if (i.suggestion) {
      const cur = getPath(event, i.suggestion.path)
      setPending((p) => ({ ...p, [i.suggestion!.path]: { value: String(i.suggestion!.value), by: 'ia', note: `Suggestion pour : ${i.message}` } }))
      setStatus(`Suggestion prête pour « ${i.suggestion.path} » (actuel : ${String(cur)}). Acceptez-la ou refusez-la dans « Modifier ».`)
      return
    }
    const cur = getPath(event, i.path)
    if (typeof cur !== 'string') return setError('Ce champ ne peut pas être corrigé automatiquement.')
    setBusyId(i.id)
    try {
      const r = await editText(cur, `Corrige ce problème : ${i.message}`, event.eraId)
      addTraces(r.traces)
      setPending((p) => ({ ...p, [i.path!]: { value: r.text, by: 'ia', note: `Correction proposée pour : ${i.message}` } }))
      setStatus('Correction proposée : vérifiez le diff dans « Modifier ».')
    } catch (e) {
      fail(e)
    } finally {
      setBusyId(null)
    }
  }

  const onChat = (r: ChatResponse) => {
    addTraces(r.traces)
    if (r.proposals.length) {
      setPending((p) => {
        const n = { ...p }
        r.proposals.forEach((x) => (n[x.path] = { value: x.after, by: 'ia', note: 'Proposé via le chat' }))
        return n
      })
      setStatus(`${r.proposals.length} modification(s) proposée(s) dans « Modifier ».`)
    }
    if (r.issues.length || r.intent === 'check') setIssues(r.issues)
    if (r.summary) setSummary(r.summary)
  }

  const doSummary = async () => {
    if (!event) return
    setError('')
    try {
      const r = await summarize({ event, issues })
      setSummary(r.summary)
      addTraces(r.traces)
    } catch (e) {
      fail(e)
    }
  }

  const doPublish = async () => {
    if (!event) return
    setError('')
    try {
      const r = await publish(event)
      setPublished(true)
      setStatus(`Publié dans le jeu (${r.total} souvenir(s) personnalisé(s)).`)
    } catch (e) {
      fail(e)
    }
  }

  const pendingCount = Object.keys(pending).length
  const hasErrors = issues.some((i) => i.severity === 'error')
  const fieldProps = { pending, setPending, onAccept: acceptField }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-100 to-white text-slate-900">
      <div className="mx-auto max-w-6xl p-4 sm:p-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-violet-800 via-fuchsia-700 to-amber-500 p-5 text-white shadow-lg">
          <div>
            <h1 className="text-3xl font-black">Espace curateur, DocAgent</h1>
            <p className="text-sm text-white/85">Transformez un texte brut en souvenir jouable : 5 agents, vérifiés par vous.</p>
          </div>
          <Link to="/" className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold hover:bg-white/30">← Accueil</Link>
        </header>

        <div role="status" aria-live="polite" className="sr-only">{status}</div>
        {status && <p className="mb-3 rounded bg-slate-200 px-3 py-2 text-sm">{status}</p>}
        {error && <p role="alert" className="mb-3 rounded border border-red-300 bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>}

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div>
            <section className={section}>
              <h2 className={h2}><span className={num}>1</span> Document source</h2>
              <label htmlFor="src" className="mb-1 block text-sm font-semibold">Texte brut, notes ou description de l'événement</label>
              <textarea id="src" rows={6} value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded border border-slate-300 p-2 text-sm" />
              <div className="mt-3 flex flex-wrap items-end gap-4">
                <div>
                  <label htmlFor="file" className="mb-1 block text-sm font-semibold">…ou un document (.txt, .md, .pdf)</label>
                  <input id="file" type="file" accept=".txt,.md,.pdf" onChange={(e) => onFile(e.target.files?.[0])} className="text-sm" />
                  {fileName && <span className="ml-2 text-xs text-slate-500">{fileName}</span>}
                </div>
                <div>
                  <label htmlFor="era" className="mb-1 block text-sm font-semibold">Époque du fil</label>
                  <select id="era" value={eraId} onChange={(e) => setEraId(e.target.value)} className="rounded border border-slate-300 p-1.5 text-sm">
                    {eras.map((e) => <option key={e.id} value={e.id}>{e.yearRange} · {e.appName}</option>)}
                  </select>
                </div>
                <button onClick={generate} disabled={loading || !text.trim()} className="rounded-full bg-violet-700 px-6 py-2.5 font-bold text-white shadow hover:bg-violet-800 disabled:opacity-40">
                  {loading ? 'Génération…' : 'Générer le souvenir'}
                </button>
              </div>
            </section>

            {started && (
              <section className={section} aria-label="Progression des agents">
                <h2 className={h2}><span className={num}>2</span> Les agents au travail <span className="text-xs font-normal text-slate-500">(cliquez sur un agent pour voir son résultat)</span></h2>
                <AgentPipeline steps={steps} selected={selected} onSelect={(id) => { manual.current = true; setSelected(id) }} />
                {result?.warnings.map((w) => <p key={w} className="mt-2 text-sm text-amber-800">⚠ {w}</p>)}
              </section>
            )}

            {result && (
              <section className={section}>
                <h2 className={h2}><span className={num}>3</span> Problèmes relevés <span className="ml-2 rounded bg-violet-100 px-1.5 py-0.5 text-xs font-normal text-violet-800">Généré par IA</span></h2>
                <IssuesList issues={issues} busyId={busyId} onApply={applyIssue} />
              </section>
            )}

            {event && (
              <>
                <section className={section}>
                  <h2 className={h2}><span className={num}>4</span> Aperçu dans le jeu <span className="ml-2 rounded bg-violet-100 px-1.5 py-0.5 text-xs font-normal text-violet-800">Généré par IA</span></h2>
                  <Preview event={event} />
                </section>

                <section className={section}>
                  <h2 className={h2}><span className={num}>5</span> Modifier (aperçu des changements avant validation)</h2>
                  <p className="mb-3 text-sm text-slate-600">Toute modification (la vôtre, une suggestion ou le chat) apparaît en diff : acceptez ou refusez.</p>
                  <div className="grid gap-x-4 sm:grid-cols-2">
                    <FieldEditor label="Réponse" path="answer" committed={event.answer} {...fieldProps} />
                    <FieldEditor label="Année" path="year" committed={String(event.year)} rows={1} {...fieldProps} />
                    {event.decoys.map((d, i) => <FieldEditor key={i} label={`Leurre ${i + 1}`} path={`decoys.${i}`} committed={d} rows={1} {...fieldProps} />)}
                  </div>
                  <FieldEditor label="Fiche musée : titre" path="exhibit.title" committed={event.exhibit.title} rows={1} {...fieldProps} />
                  <FieldEditor label="Fiche musée : description" path="exhibit.description" committed={event.exhibit.description} rows={3} {...fieldProps} />
                  <FieldEditor label="Fiche musée : lecture facile" path="exhibit.descriptionFacile" committed={event.exhibit.descriptionFacile} rows={3} {...fieldProps} />
                  <FieldEditor label="Fiche musée : impact" path="exhibit.impact" committed={event.exhibit.impact} {...fieldProps} />
                  {event.posts.map((p, i) => (
                    <FieldEditor key={p.id} label={`Post ${i + 1} (indice ${p.clueLevel}) — ${p.author.name}`} path={`posts.${i}.content`} committed={p.content} rows={2} {...fieldProps} />
                  ))}
                </section>

                <section className={section}>
                  <h2 className={h2}><span className={num}>6</span> Résumé structuré</h2>
                  <button onClick={doSummary} className="rounded border border-slate-400 px-3 py-1.5 text-sm font-semibold">Générer un résumé structuré</button>
                  {summary && (
                    <div className="mt-3 text-sm">
                      <h3 className="font-bold">{summary.title} <span className="rounded bg-violet-100 px-1.5 py-0.5 text-xs font-normal text-violet-800">Généré par IA</span></h3>
                      <p className="my-1">{summary.summary}</p>
                      {summary.key_points.length > 0 && <><b>Points clés</b><ul className="list-disc pl-5">{summary.key_points.map((k) => <li key={k}>{k}</li>)}</ul></>}
                      {summary.points_of_attention.length > 0 && <><b>Points d'attention</b><ul className="list-disc pl-5">{summary.points_of_attention.map((k) => <li key={k}>{k}</li>)}</ul></>}
                      {summary.next_steps.length > 0 && <><b>Prochaines étapes</b><ul className="list-disc pl-5">{summary.next_steps.map((k) => <li key={k}>{k}</li>)}</ul></>}
                    </div>
                  )}
                </section>

                <section className={section}>
                  <h2 className={h2}><span className={num}>7</span> Export et publication</h2>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => exportJson(event)} className="rounded border border-slate-400 px-3 py-1.5 text-sm font-semibold">Exporter en JSON</button>
                    <button onClick={() => exportMarkdown(event, issues, summary)} className="rounded border border-slate-400 px-3 py-1.5 text-sm font-semibold">Exporter en Markdown</button>
                  </div>
                  <div className="mt-4 border-t pt-3">
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={validated} onChange={(e) => setValidated(e.target.checked)} className="h-4 w-4" />
                      J'ai relu et validé
                    </label>
                    {pendingCount > 0 && <p className="mt-1 text-xs text-amber-800">{pendingCount} modification(s) en attente : acceptez ou refusez-les avant de publier.</p>}
                    {hasErrors && <p className="mt-1 text-xs text-red-700">Des erreurs sont encore signalées : corrigez-les ou vérifiez-les avant de publier.</p>}
                    <button
                      onClick={doPublish}
                      disabled={!validated || pendingCount > 0 || published}
                      className="mt-2 rounded bg-green-700 px-4 py-2 font-bold text-white disabled:opacity-40"
                    >
                      {published ? 'Publié ✓' : 'Publier dans le jeu'}
                    </button>
                  </div>
                </section>
              </>
            )}

            {traces.length > 0 && (
              <section className={section}>
                <h2 className={h2}>Ce qu'ont fait les agents</h2>
                <table className="w-full text-left text-sm">
                  <thead><tr><th className="pb-1">Agent</th><th>Action</th><th className="text-right">Durée</th></tr></thead>
                  <tbody>
                    {traces.map((t, i) => (
                      <tr key={i} className="border-t">
                        <td className="py-1 pr-2 font-semibold">{AGENT_LABEL[t.agent] ?? t.agent}</td>
                        <td className="pr-2">{t.action}</td>
                        <td className="text-right">{t.duration_ms} ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}
          </div>

          <div className="lg:sticky lg:top-4 lg:h-fit">
            <ChatPanel
              hasEvent={!!event}
              onResult={onChat}
              context={() => ({ event, issues, sourceText: text })}
            />
          </div>
        </div>

        <footer className="mt-8 border-t pt-4 text-center text-xs text-slate-600">
          Généré par IA, validé par un humain. Vos documents ne sont pas conservés.
        </footer>
      </div>
    </main>
  )
}
