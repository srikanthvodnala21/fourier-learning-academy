import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'

type Family = 'linear' | 'quadratic' | 'cubic' | 'exponential' | 'logarithm' | 'sine' | 'absolute'

const FAMILIES: Record<Family, { label: string; tex: (a: number, b: number, c: number) => string; f: (x: number, a: number, b: number, c: number) => number; linear: boolean; ranges: [number, number][] }> = {
  linear: { label: 'Linear', tex: (a, b) => `f(x) = ${n(a)}x ${sg(b)}`, f: (x, a, b) => a * x + b, linear: true, ranges: [[-3, 3], [-5, 5], [0, 0]] },
  quadratic: { label: 'Quadratic', tex: (a, b, c) => `f(x) = ${n(a)}x^2 ${sg(b)}x ${sg(c)}`, f: (x, a, b, c) => a * x * x + b * x + c, linear: false, ranges: [[-2, 2], [-4, 4], [-4, 4]] },
  cubic: { label: 'Cubic', tex: (a, b) => `f(x) = ${n(a)}x^3 ${sg(b)}x`, f: (x, a, b) => a * x ** 3 + b * x, linear: false, ranges: [[-1, 1], [-4, 4], [0, 0]] },
  exponential: { label: 'Exponential', tex: (a, b) => `f(x) = ${n(a)}\\cdot ${n(b)}^{x}`, f: (x, a, b) => a * b ** x, linear: false, ranges: [[0.2, 3], [0.3, 3], [0, 0]] },
  logarithm: { label: 'Logarithm', tex: (a, b) => `f(x) = ${n(a)}\\log_{${n(b)}}(x)`, f: (x, a, b) => (x > 0 ? (a * Math.log(x)) / Math.log(b) : NaN), linear: false, ranges: [[0.2, 3], [1.5, 10], [0, 0]] },
  sine: { label: 'Sine', tex: (a, b, c) => `f(x) = ${n(a)}\\sin(${n(b)}x ${sg(c)})`, f: (x, a, b, c) => a * Math.sin(b * x + c), linear: false, ranges: [[0.2, 3], [0.2, 4], [-3, 3]] },
  absolute: { label: 'Absolute', tex: (a, b) => `f(x) = ${n(a)}|x ${sg(-b)}|`, f: (x, a, b) => a * Math.abs(x - b), linear: false, ranges: [[-2, 2], [-3, 3], [0, 0]] },
}
const PARAM_DEFAULT: Record<Family, [number, number, number]> = {
  linear: [2, 1, 0], quadratic: [1, 0, -2], cubic: [0.5, -2, 0], exponential: [1, 2, 0], logarithm: [1, 2, 0], sine: [2, 1, 0], absolute: [1, 0, 0],
}
function n(v: number) {
  return String(+v.toFixed(2))
}
function sg(v: number) {
  return v < 0 ? `- ${n(-v)}` : `+ ${n(v)}`
}

export default function FunctionPlotter({ families, initial = 'linear', title }: { families?: Family[]; initial?: Family; title?: string }) {
  const list = (families ?? (Object.keys(FAMILIES) as Family[])) as Family[]
  const [fam, setFam] = useState<Family>(initial)
  const [params, setParams] = useState<Record<Family, [number, number, number]>>(PARAM_DEFAULT)
  const [x0, setX0] = useState(1)
  const F = FAMILIES[fam]
  const [a, b, c] = params[fam]
  const set = (i: number, v: number) => setParams((p) => ({ ...p, [fam]: p[fam].map((o, j) => (j === i ? v : o)) as [number, number, number] }))
  const y0 = F.f(x0, a, b, c)
  const series = useMemo(() => [{ fn: (x: number) => F.f(x, a, b, c), color: 'c1', width: 2.5 }], [F, a, b, c])
  const names = ['a', 'b', 'c']

  return (
    <WidgetFrame
      title={title ?? 'Function machine and graph'}
      actions={list.length > 1 ? <Segmented size="sm" value={fam} onChange={setFam} options={list.map((f) => ({ value: f, label: FAMILIES[f].label }))} /> : undefined}
      controls={
        <>
          {F.ranges.map(([lo, hi], i) => (lo === hi ? null : <Slider key={i} label={<TeX tex={names[i]} />} value={params[fam][i]} min={lo} max={hi} step={0.1} onChange={(v) => set(i, v)} />))}
          <Slider label={<>input <TeX tex="x" /></>} value={x0} min={-5} max={5} step={0.1} onChange={setX0} />
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <TeX tex={F.tex(a, b, c)} className="text-lg" />
        <div className="flex items-center gap-2 font-mono text-sm">
          <span className="rounded-lg border border-line px-2 py-1">x = {x0.toFixed(1)}</span>
          <span className="text-muted">→ f →</span>
          <span className="rounded-lg border border-c3/60 bg-c3/10 px-2 py-1 text-ink">{isFinite(y0) ? y0.toFixed(3) : 'undefined'}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs ${F.linear ? 'bg-c5/15 text-c5' : 'bg-c4/15 text-c4'}`}>{F.linear ? 'linear' : 'nonlinear'}</span>
        </div>
      </div>
      <Plot
        ariaLabel={`Graph of ${F.label} function`}
        xDomain={[-5, 5]}
        yDomain={[-6, 6]}
        series={series}
        markers={isFinite(y0) ? [{ x: x0, y: y0, color: 'c3', label: `(${x0.toFixed(1)}, ${y0.toFixed(2)})` }] : []}
        vlines={[{ at: x0, color: 'c3', dash: [3, 4] }]}
        height={280}
      />
    </WidgetFrame>
  )
}
