import type { GameEvent } from '../../types'
import type { Issue, Summary } from '../../types/docagent'

function download(name: string, mime: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

export const exportJson = (ev: GameEvent) => download(`${ev.id}.json`, 'application/json', JSON.stringify(ev, null, 2))

export function exportMarkdown(ev: GameEvent, issues: Issue[], summary: Summary | null) {
  const lines = [
    `# ${ev.exhibit.title} (${ev.year})`,
    '',
    `*${ev.exhibit.room} · époque ${ev.eraId}*`,
    '',
    summary ? `${summary.summary}\n` : '',
    `## Description\n${ev.exhibit.description}\n`,
    `## Lecture facile\n${ev.exhibit.descriptionFacile}\n`,
    `## Impact\n${ev.exhibit.impact}\n`,
    `## Quiz\n- Réponse : **${ev.answer}**\n${ev.decoys.map((d) => `- Leurre : ${d}`).join('\n')}\n`,
    `## Posts`,
    ...ev.posts.map((p) => `- (indice ${p.clueLevel}) **${p.author.name}** : ${p.content}`),
    '',
  ]
  if (summary) {
    lines.push('## Résumé structuré', ...summary.key_points.map((k) => `- ${k}`), '')
  }
  if (issues.length) lines.push('## Points relevés', ...issues.map((i) => `- [${i.severity}] ${i.message}`), '')
  lines.push('_Généré par IA, validé par un humain._')
  download(`${ev.id}.md`, 'text/markdown', lines.join('\n'))
}
