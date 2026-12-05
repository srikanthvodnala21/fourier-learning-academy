import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { fmt } from '../common'

const FNS = {
  square: { label: 'x²', tex: 'f(x)=x^2', dtex: "f'(x)=2x", f: (x: number) => x * x, d: (x: number) => 2 * x, y: [-2, 6] as [number, number] },
  sine: { label: 'sin x', tex: 'f(x)=\\sin x', dtex: "f'(x)=\\cos x", f: Math.sin, d: Math.cos, y: [-2, 2] as [number, number] },
  cubic: { label: 'x³ − 3x', tex: 'f(x)=x^3-3x', dtex: "f'(x)=3x^2-3", f: (x: number) => x ** 3 - 3 * x, d: (x: number) => 3 * x * x - 3, y: [-5, 5] as [number, number] },
  exp: { label: 'eˣ', tex: 'f(x)=e^x', dtex: "f'(x)=e^x", f: Math.exp, d: Math.exp, y: [-1, 7] as [number, number] },
}
type Key = keyof typeof FNS

/** A secant line through x and x+h becomes the tangent as h → 0; its slope traces the derivative curve. */
export default function DerivativeExplorer({ initial = 'square' }: { initial?: Key }) {
  const [k, setK] = useState<Key>(initial)
  const [x0, setX0] = useState(1)
  const [h, setH] = useState(1)
  const F = FNS[k]
  const secant = (F.f(x0 + h) - F.f(x0)) / h
  const exact = F.d(x0)
  const top = useMemo(
    () => [
      { fn: F.f, color: 'c1', width: 2.5 },
      { fn: (x: number) => F.f(x0) + secant * (x - x0), color: 'c3', width: 2, dash: [6, 4] },
      { fn: (x: number) => F.f(x0) + exact * (x - x0), color: 'c5', width: 1.5, alpha: 0.7 },
    ],
    [F, x0, secant, exact],
  )
  const bottom = useMemo(() => [{ fn: F.d, color: 'c4', width: 2.5 }], [F])
  return (
    <WidgetFrame
      title="Derivative = slope of the tangent line"
      actions={<Segmented size="sm" value={k} onChange={setK} options={(Object.keys(FNS) as Key[]).map((v) => ({ value: v, label: FNS[v].label }))} />}
      controls={
        <>
          <Slider label={<>Point <TeX tex="x" /></>} value={x0} min={-2.5} max={2.5} step={0.01} onChange={setX0} />
          <Slider label={<>Step <TeX tex="h" /> (secant → tangent)</>} value={h} min={0.001} max={2} step={0.001} onChange={setH} format={(v) => v.toFixed(3)} />
        </>
      }
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="Secant slope (f(x+h)−f(x))/h" value={fmt(secant, 4)} color="var(--c3)" />
          <Readout label="Exact derivative f′(x)" value={fmt(exact, 4)} color="var(--c5)" />
          <Readout label="Difference" value={Math.abs(secant - exact).toExponential(2)} />
        </div>
      }
    >
      <div className="mb-1 flex flex-wrap gap-4"><TeX tex={F.tex} /><TeX tex={F.dtex} /></div>
      <Plot ariaLabel="Function with secant and tangent lines" xDomain={[-3, 3]} yDomain={F.y} series={top} height={220} markers={[{ x: x0, y: F.f(x0), color: 'accent' }, { x: x0 + h, y: F.f(x0 + h), color: 'c3' }]} />
      <div className="mt-2 text-xs text-muted">Below: the derivative curve f′(x). The dot is the slope at your point.</div>
      <Plot ariaLabel="Derivative curve" xDomain={[-3, 3]} yDomain={[-4, 6]} series={bottom} height={150} markers={[{ x: x0, y: exact, color: 'c5' }]} />
    </WidgetFrame>
  )
}
