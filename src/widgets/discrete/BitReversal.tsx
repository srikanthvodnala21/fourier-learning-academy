import { useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented } from '../../components/ui/controls'
import { bitReverse } from '../../math/fft'

/** Index i is written in binary, the bits are mirrored, and the sample moves to that new index. */
export default function BitReversal() {
  const [N, setN] = useState(8)
  const [hover, setHover] = useState<number | null>(3)
  const bits = Math.log2(N)
  const rows = Array.from({ length: N }, (_, i) => ({ i, b: i.toString(2).padStart(bits, '0'), r: bitReverse(i, bits) }))
  const H = 30
  return (
    <WidgetFrame
      title="Bit reversal: where each sample goes before the butterflies"
      subtitle="Hover or tap a row"
      actions={<Segmented size="sm" value={String(N)} onChange={(v) => setN(Number(v))} options={[{ value: '4', label: 'N = 4' }, { value: '8', label: 'N = 8' }, { value: '16', label: 'N = 16' }]} />}
      footer="Mirroring the bits gives exactly the order produced by repeatedly splitting into even and odd samples. The lowest bit decides even/odd at the first split, so it becomes the highest bit of the new position."
    >
      <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-start">
        <table className="w-full font-mono text-sm">
          <thead className="text-xs text-muted"><tr><th className="py-1 text-left">index</th><th>binary</th><th>reversed</th><th className="text-right">new index</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.i} onMouseEnter={() => setHover(r.i)} onClick={() => setHover(r.i)} className={`cursor-pointer border-t border-line ${hover === r.i ? 'bg-accent/15' : ''}`}>
                <td className="py-1">{r.i}</td>
                <td className="text-center text-c1">{r.b}</td>
                <td className="text-center text-c4">{r.b.split('').reverse().join('')}</td>
                <td className="text-right">{r.r}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <svg width="190" height={N * H + 20} className="mx-auto" role="img" aria-label="Lines connecting natural order to bit-reversed order">
          <text x="20" y="12" fontSize="11" fill="var(--muted)" textAnchor="middle">natural</text>
          <text x="170" y="12" fontSize="11" fill="var(--muted)" textAnchor="middle">reversed</text>
          {rows.map((r) => {
            const active = hover === r.i
            return (
              <g key={r.i} opacity={hover === null || active ? 1 : 0.35}>
                <line x1="34" y1={r.i * H + 30} x2="156" y2={r.r * H + 30} stroke={active ? 'var(--accent)' : 'var(--border)'} strokeWidth={active ? 2.5 : 1.2} />
                <circle cx="20" cy={r.i * H + 30} r="11" fill="var(--surface-2)" stroke="var(--c1)" />
                <text x="20" y={r.i * H + 34} fontSize="11" textAnchor="middle" fill="var(--text)">x{r.i}</text>
              </g>
            )
          })}
          {rows.map((_, pos) => {
            const src = rows.find((r) => r.r === pos)!
            return (
              <g key={pos}>
                <circle cx="170" cy={pos * H + 30} r="11" fill="var(--surface-2)" stroke="var(--c4)" />
                <text x="170" y={pos * H + 34} fontSize="11" textAnchor="middle" fill="var(--text)">x{src.i}</text>
              </g>
            )
          })}
        </svg>
        <div className="rounded-xl border border-line p-3 text-sm">
          <div className="text-xs uppercase tracking-wider text-muted">FFT input order</div>
          <div className="mt-2 flex flex-wrap gap-1 font-mono">{rows.map((_, pos) => <span key={pos} className="rounded bg-surface-2 px-1.5">x{rows.find((r) => r.r === pos)!.i}</span>)}</div>
          {hover !== null && <p className="mt-3 text-muted">Sample x[{hover}] = {rows[hover].b}₂ is reversed to {rows[hover].b.split('').reverse().join('')}₂ = {rows[hover].r}, so it goes to position {rows[hover].r}.</p>}
        </div>
      </div>
    </WidgetFrame>
  )
}
