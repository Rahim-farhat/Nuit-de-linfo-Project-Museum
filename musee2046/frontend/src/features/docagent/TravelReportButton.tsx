import { useEffect, useRef, useState } from 'react'
import type { Exhibit } from '../../types'
import type { Summary } from '../../types/docagent'
import { summarize } from './api'

interface Props {
  unlockedExhibits: Exhibit[]
  score: number
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

function toMarkdown(r: Summary, ex: Exhibit[], score: number) {
  const list = (t: string, a: string[]) => (a.length ? [`## ${t}`, ...a.map((x) => `- ${x}`), ''] : [])
  return [
    `# ${r.title}`, '', `**Score : ${score}** · **Souvenirs : ${ex.length}**`, '', r.summary, '',
    '## Souvenirs retrouvés', ...ex.map((e) => `- ${e.year} · ${e.title} (${e.room})`), '',
    ...list('Points clés', r.key_points), ...list("Points d'attention", r.points_of_attention), ...list('Pour la suite', r.next_steps),
    '_Généré par IA, validé par un humain._',
  ].join('\n')
}

function printHtml(r: Summary, ex: Exhibit[], score: number) {
  const ul = (a: string[]) => `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(r.title)}</title>
<style>body{font-family:Georgia,serif;max-width:700px;margin:2rem auto;color:#222}h1{border-bottom:2px solid #222}small{color:#666}</style></head><body>
<h1>${esc(r.title)}</h1><p><b>Score : ${score}</b> · <b>Souvenirs : ${ex.length}</b></p><p>${esc(r.summary)}</p>
<h2>Souvenirs retrouvés</h2>${ul(ex.map((e) => `${e.year} · ${e.title} (${e.room})`))}
${r.key_points.length ? `<h2>Points clés</h2>${ul(r.key_points)}` : ''}
${r.points_of_attention.length ? `<h2>Points d'attention</h2>${ul(r.points_of_attention)}` : ''}
${r.next_steps.length ? `<h2>Pour la suite</h2>${ul(r.next_steps)}` : ''}
<p><small>Généré par IA, validé par un humain. Rapport non conservé.</small></p></body></html>`
  const f = document.createElement('iframe')
  f.style.cssText = 'position:fixed;width:0;height:0;border:0'
  document.body.appendChild(f)
  f.contentDocument!.open()
  f.contentDocument!.write(html)
  f.contentDocument!.close()
  f.onload = () => undefined
  setTimeout(() => {
    f.contentWindow?.focus()
    f.contentWindow?.print()
    setTimeout(() => f.remove(), 2000)
  }, 200)
}

export default function TravelReportButton({ unlockedExhibits, score }: Props) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [report, setReport] = useState<Summary | null>(null)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    box.current?.querySelector<HTMLElement>('button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const generate = async () => {
    setOpen(true)
    if (report) return
    setBusy(true)
    setError('')
    try {
      const r = await summarize({ score, exhibits: unlockedExhibits.map((e) => ({ year: e.year, title: e.title, room: e.room, impact: e.impact })) }, 'travel_report')
      setReport(r.summary)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const download = () => {
    if (!report) return
    const url = URL.createObjectURL(new Blob([toMarkdown(report, unlockedExhibits, score)], { type: 'text/markdown' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'rapport-de-voyage.md'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <button onClick={generate} className="rounded-full border border-white/40 px-6 py-3 font-semibold text-white hover:bg-white/10">
        Rapport de voyage
      </button>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div ref={box} role="dialog" aria-modal="true" aria-label="Rapport de voyage" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-left text-stone-900">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-2xl text-stone-900" style={{ fontFamily: '"Iowan Old Style", "Palatino Linotype", Georgia, serif' }}>Rapport de voyage</h2>
              <button onClick={() => setOpen(false)} className="rounded border px-2 py-1 text-sm">Fermer</button>
            </div>
            <div role="status" aria-live="polite">
              {busy && <p className="italic text-stone-500">DocAgent rédige votre rapport…</p>}
            </div>
            {error && <p role="alert" className="rounded bg-red-100 p-2 text-sm text-red-800">{error}</p>}
            {report && (
              <div className="text-sm">
                <p className="font-bold">{report.title} <span className="rounded-full border border-stone-300 px-2 py-0.5 text-[10px] font-normal uppercase tracking-wider text-stone-500">Généré par IA</span></p>
                <p className="my-2">{report.summary}</p>
                {([['Points clés', report.key_points], ["Points d'attention", report.points_of_attention], ['Pour la suite', report.next_steps]] as const).map(
                  ([t, a]) => a.length > 0 && <div key={t}><b>{t}</b><ul className="mb-2 list-disc pl-5">{a.map((x) => <li key={x}>{x}</li>)}</ul></div>,
                )}
                <div className="mt-3 flex gap-2">
                  <button onClick={download} className="rounded bg-stone-900 px-3 py-1.5 font-semibold text-white">Exporter en Markdown</button>
                  <button onClick={() => printHtml(report, unlockedExhibits, score)} className="rounded border border-stone-400 px-3 py-1.5 font-semibold">Imprimer / PDF</button>
                </div>
              </div>
            )}
            <p className="mt-3 text-[11px] text-stone-500">Généré par IA, validé par un humain. Rapport non conservé.</p>
          </div>
        </div>
      )}
    </>
  )
}
