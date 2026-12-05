import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Readout } from '../../components/ui/controls'
import { Plot, piTicks } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { fmt } from '../common'

type Kind = 'sin' | 'cos'

/**
 * Multiply two sinusoids and integrate over one full period. The area is zero unless they have the same
 * frequency (and type), which is the orthogonality that powers Fourier analysis.
 */
export default function Orthogonality({ initial = { k1: 'sin', m: 2, k2: 'sin', n: 3 } }: { initial?: { k1: Kind; m: number; k2: Kind; n: number } }) {
  const [k1, setK1] = useState<Kind>(initial.k1)
  const [k2, setK2] = useState<Kind>(initial.k2)
  const [m, setM] = useState(initial.m)
  const [n, setN] = useState(initial.n)
  const f = useMemo(() => (x: number) => (k1 === 'sin' ? Math.sin(m * x) : Math.cos(m * x)), [k1, m])
  const g = useMemo(() => (x: number) => (k2 === 'sin' ? Math.sin(n * x) : Math.cos(n * x)), [k2, n])
  const prod = useMemo(() => (x: number) => f(x) * g(x), [f, g])
  const integral = useMemo(() => {
    const N = 4000
    let s = 0
    for (let i = 0; i < N; i++) s += prod(((i + 0.5) / N) * 2 * Math.PI)
    return (s * 2 * Math.PI) / N
  }, [prod])
  const zero = Math.abs(integral) < 1e-6
  const pos = useMemo(() => (x: number) => Math.max(0, prod(x)), [prod])
  const neg = useMemo(() => (x: number) => Math.min(0, prod(x)), [prod])
  const ticks = piTicks(0, 2 * Math.PI)
  const fTex = `\\${k1}(${m === 1 ? '' : m}x)`
  const gTex = `\\${k2}(${n === 1 ? '' : n}x)`
  return (
    <WidgetFrame
      title="Orthogonal waves: multiply, then measure the area"
      controls={
        <>
          <div className="flex flex-col gap-2">
            <Segmented size="sm" value={k1} onChange={setK1} options={['sin', 'cos'] as const} label="first function type" />
            <Slider label={<>first frequency <TeX tex="m" /></>} value={m} min={1} max={6} step={1} onChange={setM} />
          </div>
          <div className="flex flex-col gap-2">
            <Segmented size="sm" value={k2} onChange={setK2} options={['sin', 'cos'] as const} label="second function type" />
            <Slider label={<>second frequency <TeX tex="n" /></>} value={n} min={1} max={6} step={1} onChange={setN} />
          </div>
          <Readout label="∫ product dx over 0…2π" value={zero ? '0  (orthogonal)' : fmt(integral, 4)} color={zero ? 'var(--good)' : 'var(--c3)'} />
        </>
      }
      footer={zero ? 'The green area above the axis exactly cancels the pink area below. These two waves are orthogonal.' : `Same frequency and same type: the product is never negative on average, so the area is π ≈ ${fmt(Math.PI, 4)}.`}
    >
      <TeX block tex={`\\int_0^{2\\pi} ${fTex}\\,${gTex}\\,dx = ${zero ? '0' : '\\pi'}`} />
      <div className="grid gap-2">
        <Plot ariaLabel="The two waves" xDomain={[0, 2 * Math.PI]} yDomain={[-1.3, 1.3]} xTicks={ticks} height={140} zoom="none"
          series={[{ fn: f, color: 'c1', width: 2 }, { fn: g, color: 'c2', width: 2, dash: [6, 4] }]} />
        <Plot ariaLabel="Their product with positive and negative area shaded" xDomain={[0, 2 * Math.PI]} yDomain={[-1.1, 1.1]} xTicks={ticks} height={170} zoom="none"
          series={[{ fn: pos, color: 'c5', width: 0.1, fill: 0.45 }, { fn: neg, color: 'c4', width: 0.1, fill: 0.45 }, { fn: prod, color: 'c3', width: 2 }]} />
      </div>
    </WidgetFrame>
  )
}
