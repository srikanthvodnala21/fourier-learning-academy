import { Fragment, type ReactNode } from 'react'
import { TeX } from './TeX'

/**
 * Tiny formatter for course text:
 *   blank line   → new paragraph
 *   $$…$$        → display formula (may sit inside a paragraph)
 *   $…$          → inline formula
 *   **bold**     → strong
 *   "- " lines   → bulleted list
 *   "| a | b |"  → table (first row is the header; separator rows are skipped)
 */
export function RichText({ text, className = '' }: { text: string; className?: string }) {
  const out: ReactNode[] = []
  let key = 0
  for (const para of text.trim().split(/\n\s*\n/)) {
    const groups: { kind: 'text' | 'list' | 'table'; lines: string[] }[] = []
    for (const raw of para.split('\n')) {
      const line = raw.trim()
      const kind = line.startsWith('- ') ? 'list' : line.startsWith('|') ? 'table' : 'text'
      const last = groups[groups.length - 1]
      if (last && last.kind === kind) last.lines.push(line)
      else groups.push({ kind, lines: [line] })
    }
    for (const g of groups) {
      if (g.kind === 'list') {
        out.push(<ul key={key++}>{g.lines.map((l, i) => <li key={i}>{inline(l.slice(2))}</li>)}</ul>)
      } else if (g.kind === 'table') {
        const rows = g.lines.filter((l) => !/^\|?[\s:|-]+\|?$/.test(l)).map((l) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
        const [head, ...body] = rows
        out.push(
          <div key={key++} className="my-4 overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-sm">
              <thead className="bg-surface-2/50"><tr>{head.map((c, i) => <th key={i} className="px-3 py-2 text-left font-semibold">{inline(c)}</th>)}</tr></thead>
              <tbody>{body.map((r, i) => <tr key={i} className="border-t border-line">{r.map((c, j) => <td key={j} className="px-3 py-2">{inline(c)}</td>)}</tr>)}</tbody>
            </table>
          </div>,
        )
      } else {
        const parts = g.lines.join(' ').split(/\$\$([\s\S]+?)\$\$/)
        parts.forEach((part, i) => {
          if (i % 2) out.push(<TeX key={key++} tex={part} block />)
          else if (part.trim()) out.push(<p key={key++}>{inline(part.trim())}</p>)
        })
      }
    }
  }
  return <div className={`prose-lesson ${className}`}>{out}</div>
}

export function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /\$\$([^$]+)\$\$|\$([^$]+)\$|\*\*([^*]+)\*\*/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(<Fragment key={i++}>{text.slice(last, m.index)}</Fragment>)
    if (m[1]) out.push(<TeX key={i++} tex={m[1]} block />)
    else if (m[2]) out.push(<TeX key={i++} tex={m[2]} />)
    else out.push(<strong key={i++}>{m[3]}</strong>)
    last = re.lastIndex
  }
  if (last < text.length) out.push(<Fragment key={i++}>{text.slice(last)}</Fragment>)
  return out
}

/** Inline-only variant for short labels (no paragraphs). */
export function Inline({ text }: { text: string }) {
  return <>{inline(text)}</>
}
