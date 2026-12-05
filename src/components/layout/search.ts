import { ALL_LESSONS, lessonPath } from '../../content/catalog'
import { LAB_TOOLS } from '../../pages/labTools'

export interface SearchItem {
  kind: 'lesson' | 'lab' | 'page'
  title: string
  subtitle: string
  path: string
  haystack: string
}

export const SEARCH_INDEX: SearchItem[] = [
  ...ALL_LESSONS.map(({ module, lesson }) => ({
    kind: 'lesson' as const,
    title: lesson.title,
    subtitle: `Module ${module.number} · ${module.title}`,
    path: lessonPath(module.id, lesson.id),
    haystack: [lesson.title, lesson.blurb, ...lesson.topics, module.title].join(' ').toLowerCase(),
  })),
  ...LAB_TOOLS.map((t) => ({ kind: 'lab' as const, title: t.title, subtitle: 'Laboratory', path: `/lab/${t.id}`, haystack: `${t.title} ${t.description} ${t.keywords} lab laboratory`.toLowerCase() })),
  { kind: 'page', title: 'My progress', subtitle: 'Progress', path: '/progress', haystack: 'progress completed score dashboard' },
  { kind: 'page', title: 'Final assessment', subtitle: 'Assessment', path: '/assessment', haystack: 'final assessment exam test quiz' },
]

/** Rank items: all query words must appear; title matches and word starts score higher. */
export function search(query: string, limit = 12): SearchItem[] {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const scored: { item: SearchItem; score: number }[] = []
  for (const item of SEARCH_INDEX) {
    let score = 0
    let ok = true
    const title = item.title.toLowerCase()
    for (const w of words) {
      const i = item.haystack.indexOf(w)
      if (i < 0) {
        ok = false
        break
      }
      score += title.includes(w) ? 10 : 3
      if (title.startsWith(w) || title.includes(' ' + w)) score += 4
    }
    if (ok) scored.push({ item, score: score + (item.kind === 'lesson' ? 1 : 0) })
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.item)
}
