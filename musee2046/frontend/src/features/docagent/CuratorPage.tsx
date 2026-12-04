import type React from 'react'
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
import { AiTag, BRASS, Icon, SERIF, btnGhost, btnPrimary, input } from './ui'

const AGENT_LABEL: Record<string, string> = {
  orchestrator: 'Orchestrateur', analyst: 'Analyste', researcher: 'Chercheur', checker: 'Vérificateur', writer: 'Rédacteur', synthesizer: 'Synthétiseur',
}

const EXAMPLES = [
  { label: 'Dates contradictoires', era: '2026', text: "en 2052 je crois des gens ont inventé un truc pour nettoyer l'océan avec des algues, ça a marché en 2031" },
  {
    label: 'Texte complet',
    era: '2036',
    text: "En 2041, le premier réseau mondial de dessalement solaire est mis en service. Des stations côtières alimentées uniquement par l'énergie du soleil fournissent de l'eau potable à 300 millions de personnes dans les régions arides. Le coût de l'eau dessalée a été divisé par dix en dix ans grâce à de nouvelles membranes.",
  },
  { label: 'Informations manquantes', era: '2026', text: "Il paraît que des scientifiques ont fait un truc incroyable avec l'énergie, c'est propre et ça donne énormément d'électricité. Je crois que c'était en 2034 mais je sais plus où ni qui." },
]

function Section({ n, title, extra, children }: { n: string; title: string; extra?: React.ReactNode; children: React.ReactNode }) {
  const id = `sec-${n}`
  return (
    <section aria-labelledby={id} className="mb-6 rounded-2xl border border-stone-200 bg-white p-6 sm:p-7">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={id} className="flex items-baseline gap-3">
          <span className="font-mono text-xs" style={{ color: BRASS }}>{n}</span>
          <span className="text-2xl text-stone-900" style={SERIF}>{title}</span>
        </h2>
        {extra}
      </div>
      {children}
    </section>
  )
}

const sub = 'mb-3 mt-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500 first:mt-0'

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
      setStatus(`Suggestion prête pour « ${i.suggestion.path} » (actuel : ${String(cur)}). À accepter ou refuser dans « Relecture ».`)
      return
    }
    const cur = getPath(event, i.path)
    if (typeof cur !== 'string') return setError('Ce champ ne peut pas être corrigé automatiquement.')
    setBusyId(i.id)
    try {
      const r = await editText(cur, `Corrige ce problème : ${i.message}`, event.eraId)
      addTraces(r.traces)
      setPending((p) => ({ ...p, [i.path!]: { value: r.text, by: 'ia', note: `Correction proposée pour : ${i.message}` } }))
      setStatus('Correction proposée : vérifiez le diff dans « Relecture ».')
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
        r.proposals.forEach((x) => (n[x.path] = { value: x.after, by: 'ia', note: 'Proposé via la conversation' }))
        return n
      })
      setStatus(`${r.proposals.length} modification(s) proposée(s) dans « Relecture ».`)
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
    <main className="min-h-screen bg-[#f7f6f2] text-stone-900">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-[#f7f6f2]/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3 text-sm">
            <Link to="/" className="text-base text-stone-900" style={SERIF}>Scrollons l'Histoire</Link>
            <span className="text-stone-300">/</span>
            <span className="text-stone-600">Curation</span>
            <span className="rounded border border-stone-300 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-stone-500">DocAgent</span>
          </div>
          <nav className="flex items-center gap-5 text-sm text-stone-600">
            <span className="hidden items-center gap-1.5 text-stone-500 md:flex"><Icon name="lock" className="h-3.5 w-3.5" /> Traité en mémoire, rien n'est conservé</span>
            <Link to="/musee" className="hover:text-stone-900">Musée</Link>
            <Link to="/" className="hover:text-stone-900">Accueil</Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.18em]" style={{ color: BRASS }}>Espace curateur, DocAgent</p>
          <h1 className="mt-3 text-4xl leading-[1.1] text-stone-900 sm:text-5xl" style={SERIF}>Du texte brut au souvenir jouable.</h1>
          <p className="mt-4 leading-relaxed text-stone-600">
            Déposez des notes, un article ou un PDF. Cinq agents analysent, recoupent, rédigent et vérifient ; vous relisez chaque changement avant qu'il n'entre au musée.
          </p>
        </div>

        <div role="status" aria-live="polite" className="sr-only">{status}</div>
        {status && (
          <p className="mb-4 flex items-center gap-2 text-sm text-stone-600">
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${loading ? 'animate-pulse' : ''}`} style={{ background: BRASS }} />
            {status}
          </p>
        )}
        {error && (
          <p role="alert" className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </p>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <Section n="01" title="Source">
              <label htmlFor="src" className="mb-1.5 block text-[13px] font-medium text-stone-700">Texte brut, notes ou description de l'événement</label>
              <textarea
                id="src"
                rows={7}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Collez ici vos notes : ce qui s'est passé, quand, qui, et pourquoi c'est important…"
                className={`${input} resize-y leading-relaxed`}
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                <span className="flex flex-wrap items-center gap-1.5">
                  Exemples :
                  {EXAMPLES.map((ex) => (
                    <button
                      key={ex.label}
                      onClick={() => { setText(ex.text); setEraId(ex.era) }}
                      className="rounded-full border border-stone-200 px-2 py-0.5 text-stone-600 hover:border-stone-400 hover:text-stone-900"
                    >
                      {ex.label}
                    </button>
                  ))}
                </span>
                <span className="font-mono">{text.length} car.</span>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-[auto_1fr]">
                <div>
                  <p className="mb-1.5 text-[13px] font-medium text-stone-700">Document</p>
                  <label htmlFor="file" className={`${btnGhost} cursor-pointer`}>
                    <Icon name="upload" className="h-4 w-4" /> Importer .txt, .md, .pdf
                  </label>
                  <input id="file" type="file" accept=".txt,.md,.pdf" onChange={(e) => onFile(e.target.files?.[0])} className="sr-only" />
                  {fileName && <p className="mt-1 max-w-[14rem] truncate text-xs text-stone-500">{fileName}</p>}
                </div>
                <div>
                  <p id="era-label" className="mb-1.5 text-[13px] font-medium text-stone-700">Époque du fil</p>
                  <div role="group" aria-labelledby="era-label" className="flex flex-wrap gap-1 rounded-lg border border-stone-200 bg-[#faf9f6] p-1">
                    {eras.map((e) => (
                      <button
                        key={e.id}
                        onClick={() => setEraId(e.id)}
                        aria-pressed={eraId === e.id}
                        className={`flex-1 rounded-md px-2.5 py-1.5 text-left transition ${eraId === e.id ? 'bg-white shadow-sm ring-1 ring-stone-200' : 'hover:bg-white/60'}`}
                      >
                        <span className={`block font-mono text-xs ${eraId === e.id ? 'text-stone-900' : 'text-stone-500'}`}>{e.yearRange}</span>
                        <span className="block truncate text-[11px] text-stone-500">{e.appName}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-stone-100 pt-5">
                <p className="text-xs text-stone-500">Environ 15 secondes. Rien n'est publié sans votre validation.</p>
                <button onClick={generate} disabled={loading || !text.trim()} className={btnPrimary}>
                  {loading ? 'Génération…' : 'Générer le souvenir'} <Icon name="arrow" className="h-4 w-4" />
                </button>
              </div>
            </Section>

            {started && (
              <Section n="02" title="Les agents au travail" extra={<span className="text-xs text-stone-500">Cliquez sur une étape pour voir son travail</span>}>
                <AgentPipeline steps={steps} selected={selected} onSelect={(id) => { manual.current = true; setSelected(id) }} />
                {result?.warnings.map((w) => <p key={w} className="mt-3 text-sm text-amber-800">{w}</p>)}
              </Section>
            )}

            {result && (
              <Section n="03" title="Points relevés" extra={<AiTag />}>
                <IssuesList issues={issues} busyId={busyId} onApply={applyIssue} />
              </Section>
            )}

            {event && (
              <>
                <Section n="04" title="Aperçu dans le jeu" extra={<AiTag />}>
                  <Preview event={event} />
                </Section>

                <Section
                  n="05"
                  title="Relecture"
                  extra={pendingCount > 0 ? <span className="font-mono text-xs" style={{ color: BRASS }}>{pendingCount} en attente</span> : undefined}
                >
                  <p className="mb-5 text-sm text-stone-600">Chaque modification, la vôtre, une suggestion ou une proposition de l'assistant, s'affiche en différences. Rien n'est appliqué sans votre accord.</p>
                  <h3 className={sub}>Quiz</h3>
                  <div className="grid gap-x-5 sm:grid-cols-2">
                    <FieldEditor label="Réponse" path="answer" committed={event.answer} {...fieldProps} />
                    <FieldEditor label="Année" path="year" committed={String(event.year)} rows={1} {...fieldProps} />
                    {event.decoys.map((d, i) => <FieldEditor key={i} label={`Leurre ${i + 1}`} path={`decoys.${i}`} committed={d} rows={1} {...fieldProps} />)}
                  </div>
                  <h3 className={sub}>Fiche du musée</h3>
                  <FieldEditor label="Titre" path="exhibit.title" committed={event.exhibit.title} rows={1} {...fieldProps} />
                  <FieldEditor label="Description" path="exhibit.description" committed={event.exhibit.description} rows={3} {...fieldProps} />
                  <FieldEditor label="Lecture facile" path="exhibit.descriptionFacile" committed={event.exhibit.descriptionFacile} rows={3} {...fieldProps} />
                  <FieldEditor label="Impact" path="exhibit.impact" committed={event.exhibit.impact} {...fieldProps} />
                  <h3 className={sub}>Posts du fil</h3>
                  {event.posts.map((p, i) => (
                    <FieldEditor key={p.id} label={`Post ${i + 1} · indice ${p.clueLevel} · ${p.author.name}`} path={`posts.${i}.content`} committed={p.content} rows={2} {...fieldProps} />
                  ))}
                </Section>

                <Section n="06" title="Résumé structuré" extra={summary ? <AiTag /> : undefined}>
                  {!summary ? (
                    <button onClick={doSummary} className={btnGhost}>Générer le résumé</button>
                  ) : (
                    <div className="text-sm">
                      <h3 className="text-xl text-stone-900" style={SERIF}>{summary.title}</h3>
                      <p className="mt-2 leading-relaxed text-stone-700">{summary.summary}</p>
                      <div className="mt-5 grid gap-5 sm:grid-cols-3">
                        {([['Points clés', summary.key_points], ["Points d'attention", summary.points_of_attention], ['Prochaines étapes', summary.next_steps]] as const).map(([t, list]) => (
                          <div key={t}>
                            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">{t}</p>
                            {list.length ? (
                              <ul className="space-y-1.5 text-stone-700">{list.map((k) => <li key={k} className="leading-relaxed">{k}</li>)}</ul>
                            ) : <p className="text-stone-400">—</p>}
                          </div>
                        ))}
                      </div>
                      <button onClick={doSummary} className="mt-5 text-xs text-stone-500 underline-offset-4 hover:underline">Régénérer</button>
                    </div>
                  )}
                </Section>

                <Section n="07" title="Export et publication">
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => exportJson(event)} className={btnGhost}><Icon name="download" className="h-4 w-4" /> JSON</button>
                    <button onClick={() => exportMarkdown(event, issues, summary)} className={btnGhost}><Icon name="download" className="h-4 w-4" /> Markdown</button>
                  </div>
                  <div className="mt-6 rounded-xl border border-stone-200 bg-[#faf9f6] p-5">
                    <label className="flex cursor-pointer items-start gap-3 text-sm text-stone-800">
                      <input type="checkbox" checked={validated} onChange={(e) => setValidated(e.target.checked)} className="mt-0.5 h-4 w-4 accent-stone-900" />
                      <span>
                        J'ai relu et validé
                        <span className="block text-xs text-stone-500">Je confirme que le contenu est exact et adapté au jeu.</span>
                      </span>
                    </label>
                    {pendingCount > 0 && <p className="mt-3 text-xs text-amber-800">{pendingCount} modification(s) en attente : acceptez ou refusez-les avant de publier.</p>}
                    {hasErrors && <p className="mt-2 text-xs text-red-700">Des erreurs restent signalées : vérifiez-les avant de publier.</p>}
                    <div className="mt-4 flex items-center gap-3">
                      <button onClick={doPublish} disabled={!validated || pendingCount > 0 || published} className={btnPrimary}>
                        {published ? <><Icon name="check" className="h-4 w-4" /> Publié</> : 'Publier dans le jeu'}
                      </button>
                      {published && <span className="text-sm text-emerald-700">Le souvenir rejoint les collections.</span>}
                    </div>
                  </div>
                </Section>
              </>
            )}

            {traces.length > 0 && (
              <Section n="—" title="Ce qu'ont fait les agents">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-[0.12em] text-stone-500">
                      <th className="pb-2 font-medium">Agent</th>
                      <th className="pb-2 font-medium">Action</th>
                      <th className="pb-2 text-right font-medium">Durée</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {traces.map((t, i) => (
                      <tr key={i}>
                        <td className="py-2 pr-3 font-medium text-stone-900">{AGENT_LABEL[t.agent] ?? t.agent}</td>
                        <td className="py-2 pr-3 text-stone-600">{t.action}</td>
                        <td className="py-2 text-right font-mono text-xs text-stone-500">{t.duration_ms} ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Section>
            )}
          </div>

          <div className="lg:sticky lg:top-20 lg:h-fit">
            <ChatPanel hasEvent={!!event} onResult={onChat} context={() => ({ event, issues, sourceText: text })} />
          </div>
        </div>

        <footer className="mt-12 border-t border-stone-200 pt-6 text-center text-xs text-stone-500">
          Généré par IA, validé par un humain. Vos documents ne sont pas conservés.
        </footer>
      </div>
    </main>
  )
}
