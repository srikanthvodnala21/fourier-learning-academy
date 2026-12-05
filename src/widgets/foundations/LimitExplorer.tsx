import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'

const CASES = {
  sinc: { label: 'sin x / x', tex: '\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1', a: 0, L: 1, fn: (x: number) => Math.sin(x) / x, dom: [-8, 8] as [number, number], ydom: [-0.5, 1.4] as [number, number] },
  hole: { label: '(x²−1)/(x−1)', tex: '\\lim_{x\\to 1}\\frac{x^2-1}{x-1} = 2', a: 1, L: 2, fn: (x: number) => (x * x - 1) / (x - 1), dom: [-2, 4] as [number, number], ydom: [-1, 5] as [number, number] },
  e: { label: '(1 + 1/n)ⁿ', tex: '\\lim_{n\\to\\infty}\\left(1+\\tfrac1n\\right)^n = e \\approx 2.71828', a: Infinity, L: Math.E, fn: (x: number) => (x > 0 ? (1 + 1 / x) ** x : NaN), dom: [0, 40] as [number, number], ydom: [1.5, 3] as [number, number] },
}
type Key = keyof typeof CASES

/** Approach a point from both sides and watch the values settle on the limit, even where f itself is undefined. */
export default function LimitExplorer() {
  const [k, setK] = useState<Key>('sinc')
  const [logh, setLogh] = useState(0)
  const C = CASES[k]
  const h = 10 ** logh
  const pts = C.a === Infinity ? [1 / h * 4] : [C.a - h, C.a + h]
  const vals = pts.map((x) => C.fn(x))
  const series = useMemo(() => [{ fn: C.fn, color: 'c1', width: 2.5 }], [C])
  const markers = pts.map((x, i) => ({ x, y: vals[i], color: i ? 'c4' : 'c3', label: `f(${+x.toPrecision(4)}) = ${vals[i].toFixed(6)}` }))
  return (
    <WidgetFrame
      title="Limits: getting closer without arriving"
      actions={<Segmented size="sm" value={k} onChange={(v) => { setK(v); setLogh(0) }} options={(Object.keys(CASES) as Key[]).map((v) => ({ value: v, label: CASES[v].label }))} />}
      controls={<Slider label={C.a === Infinity ? 'How large n is' : 'Distance h from the point'} value={logh} min={-4} max={0.5} step={0.05} onChange={setLogh} format={(v) => (C.a === Infinity ? `n = ${(4 / 10 ** v).toPrecision(3)}` : `h = ${(10 ** v).toPrecision(2)}`)} />}
      footer={
        <span>
          {C.a === Infinity ? 'As n grows, the value creeps up to e and never passes it.' : <>At <TeX tex={`x = ${C.a}`} /> the formula gives <TeX tex="0/0" /> (undefined: notice the hole), but from both sides the values squeeze toward <span className="font-mono text-ink">{C.L}</span>.</>}
          {'  '}Error now: <span className="font-mono text-ink">{Math.abs(vals[0] - C.L).toExponential(2)}</span>
        </span>
      }
    >
      <TeX tex={C.tex} block />
      <Plot
        ariaLabel="Limit graph"
        xDomain={C.dom}
        yDomain={C.ydom}
        series={series}
        markers={markers}
        hlines={[{ at: C.L, color: 'c5', label: `limit = ${+C.L.toFixed(5)}` }]}
        height={250}
        overlay={(ctx, sx, sy, p) => {
          if (C.a === Infinity) return
          ctx.fillStyle = p.bg
          ctx.strokeStyle = p.c1
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(sx(C.a), sy(C.L), 5, 0, 2 * Math.PI)
          ctx.fill()
          ctx.stroke()
        }}
      />
    </WidgetFrame>
  )
}
