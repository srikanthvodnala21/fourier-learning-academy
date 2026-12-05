import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Readout, Toggle } from '../../components/ui/controls'
import { Plot, piTicks } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { fmt } from '../common'

const FNS = {
  sine: { label: 'sin x', tex: '\\sin x', F: (x: number) => -Math.cos(x), Ftex: '-\\cos x', f: Math.sin, a: 0, b: Math.PI, dom: [-0.5, 2 * Math.PI + 0.5] as [number, number], pi: true },
  parabola: { label: 'x²', tex: 'x^2', F: (x: number) => x ** 3 / 3, Ftex: '\\tfrac{x^3}{3}', f: (x: number) => x * x, a: 0, b: 2, dom: [-2.5, 2.5] as [number, number], pi: false },
  line: { label: '2x − 1', tex: '2x-1', F: (x: number) => x * x - x, Ftex: 'x^2 - x', f: (x: number) => 2 * x - 1, a: -1, b: 2, dom: [-2.5, 2.5] as [number, number], pi: false },
  sinsq: { label: 'sin² x', tex: '\\sin^2 x', F: (x: number) => x / 2 - Math.sin(2 * x) / 4, Ftex: '\\tfrac{x}{2}-\\tfrac{\\sin 2x}{4}', f: (x: number) => Math.sin(x) ** 2, a: 0, b: 2 * Math.PI, dom: [-0.5, 2 * Math.PI + 0.5] as [number, number], pi: true },
}
type Key = keyof typeof FNS
type Rule = 'left' | 'mid' | 'right'

/** Riemann sums: thin rectangles approach the exact area (definite integral). Toggle the antiderivative (indefinite integral). */
export default function IntegralExplorer({ initial = 'sine' }: { initial?: Key }) {
  const [k, setK] = useState<Key>(initial)
  const F = FNS[k]
  const [n, setN] = useState(6)
  const [rule, setRule] = useState<Rule>('mid')
  const [a, setA] = useState(F.a)
  const [b, setB] = useState(F.b)
  const [anti, setAnti] = useState(false)
  const change = (v: Key) => {
    setK(v)
    setA(FNS[v].a)
    setB(FNS[v].b)
  }
  const dx = (b - a) / n
  const { xs, ys, sum } = useMemo(() => {
    const xs: number[] = []
    const ys: number[] = []
    let sum = 0
    for (let i = 0; i < n; i++) {
      const x = a + (i + (rule === 'left' ? 0 : rule === 'mid' ? 0.5 : 1)) * dx
      const y = F.f(x)
      xs.push(a + (i + 0.5) * dx)
      ys.push(y)
      sum += y * dx
    }
    return { xs, ys, sum }
  }, [a, n, rule, dx, F])
  const exact = F.F(b) - F.F(a)
  const ymax = k === 'parabola' ? 6.5 : k === 'line' ? 4.5 : 1.6
  const pos = ys.map((v) => Math.max(0, v))
  const neg = ys.map((v) => Math.min(0, v))
  const series = useMemo(
    () => [
      { kind: 'bar' as const, x: xs, y: pos, color: 'c5', barWidth: Math.abs(dx) * 0.96, alpha: 0.55 },
      { kind: 'bar' as const, x: xs, y: neg, color: 'c4', barWidth: Math.abs(dx) * 0.96, alpha: 0.55 },
      { fn: F.f, color: 'c1', width: 2.5 },
      ...(anti ? [{ fn: (x: number) => F.F(x) - F.F(a), color: 'c3', width: 2, dash: [6, 4] }] : []),
    ],
    [xs, pos, neg, dx, F, anti, a],
  )
  return (
    <WidgetFrame
      title="Integral = area under the curve"
      subtitle="Green counts as positive area, pink as negative"
      actions={<Segmented size="sm" value={k} onChange={change} options={(Object.keys(FNS) as Key[]).map((v) => ({ value: v, label: FNS[v].label }))} />}
      controls={
        <>
          <Slider label="Number of rectangles n" value={n} min={1} max={200} step={1} onChange={setN} />
          <Slider label={<>Lower limit <TeX tex="a" /></>} value={a} min={F.dom[0]} max={b - 0.05} step={0.01} onChange={setA} />
          <Slider label={<>Upper limit <TeX tex="b" /></>} value={b} min={a + 0.05} max={F.dom[1]} step={0.01} onChange={setB} />
          <div className="flex flex-col gap-2">
            <Segmented size="sm" value={rule} onChange={setRule} options={[{ value: 'left', label: 'Left' }, { value: 'mid', label: 'Midpoint' }, { value: 'right', label: 'Right' }]} />
            <Toggle label="Show antiderivative F(x) − F(a)" checked={anti} onChange={setAnti} />
          </div>
        </>
      }
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label={`Sum of ${n} rectangles`} value={fmt(sum, 5)} color="var(--c5)" />
          <Readout label="Exact integral F(b) − F(a)" value={fmt(exact, 5)} color="var(--c3)" />
          <Readout label="Error" value={Math.abs(sum - exact).toExponential(2)} />
        </div>
      }
    >
      <TeX block tex={`\\int_{${fmt(a)}}^{${fmt(b)}} ${F.tex}\\,dx = \\Big[${F.Ftex}\\Big]_{${fmt(a)}}^{${fmt(b)}} = ${fmt(exact, 4)}`} />
      <Plot
        ariaLabel="Riemann sum rectangles under a curve"
        xDomain={F.dom}
        yDomain={[-ymax * 0.6, ymax]}
        xTicks={F.pi ? piTicks(F.dom[0], F.dom[1]) : undefined}
        series={series}
        vlines={[{ at: a, color: 'c2', label: 'a' }, { at: b, color: 'c2', label: 'b' }]}
        height={270}
      />
    </WidgetFrame>
  )
}
