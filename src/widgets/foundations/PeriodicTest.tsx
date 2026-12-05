import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { unitWave } from '../../math/signals'

const FUNCS = {
  sine: { label: 'sin', tex: 'f(t)=\\sin(2\\pi t)', fn: (t: number) => Math.sin(2 * Math.PI * t), period: 1 },
  square: { label: 'square', tex: 'f(t)=\\operatorname{square}(t/2)', fn: (t: number) => unitWave('square', t / 2), period: 2 },
  mix: { label: 'sum', tex: 'f(t)=\\sin(2\\pi t)+\\tfrac12\\sin(3\\pi t)', fn: (t: number) => Math.sin(2 * Math.PI * t) + 0.5 * Math.sin(3 * Math.PI * t), period: 2 },
  quasi: { label: 'irrational mix', tex: 'f(t)=\\sin(2\\pi t)+\\sin(2\\sqrt2\\,\\pi t)', fn: (t: number) => 0.6 * (Math.sin(2 * Math.PI * t) + Math.sin(2 * Math.SQRT2 * Math.PI * t)), period: null },
  decay: { label: 'decaying', tex: 'f(t)=e^{-t/2}\\sin(4\\pi t)', fn: (t: number) => Math.exp(-t / 2) * Math.sin(4 * Math.PI * t), period: null },
  parabola: { label: 'parabola', tex: 'f(t)=t^2/8', fn: (t: number) => (t * t) / 8 - 1, period: null },
} as const
type Key = keyof typeof FUNCS

/** Shift a copy of f by T. If the copy lands exactly on the original for some T > 0, f is periodic. */
export default function PeriodicTest() {
  const [k, setK] = useState<Key>('mix')
  const [T, setT] = useState(0.7)
  const F = FUNCS[k]
  const mismatch = useMemo(() => {
    let m = 0
    for (let i = 0; i <= 400; i++) {
      const t = -1 + (i / 400) * 5
      m = Math.max(m, Math.abs(F.fn(t) - F.fn(t + T)))
    }
    return m
  }, [F, T])
  const match = mismatch < 0.02
  const series = useMemo(
    () => [
      { fn: F.fn, color: 'c1', width: 3 },
      { fn: (t: number) => F.fn(t + T), color: match ? 'good' : 'c4', width: 2, dash: [6, 5] },
    ],
    [F, T, match],
  )
  return (
    <WidgetFrame
      title="Is it periodic? The shift test"
      subtitle="Slide a copy of the graph. If it lines up perfectly, the shift is a period."
      actions={<Segmented size="sm" value={k} onChange={setK} options={(Object.keys(FUNCS) as Key[]).map((v) => ({ value: v, label: FUNCS[v].label }))} />}
      controls={<Slider label={<>Shift <TeX tex="T" /></>} value={T} min={0.05} max={4} step={0.01} onChange={setT} unit="s" />}
      footer={
        <span>
          Largest gap between <TeX tex="f(t)" /> and <TeX tex="f(t+T)" />: <span className={`font-mono ${match ? 'text-good' : 'text-ink'}`}>{mismatch.toFixed(3)}</span>
          {match ? ' ✓ lined up, so T is a period!' : F.period ? ' Keep sliding.' : ' This function never lines up again: it is non-periodic.'}
        </span>
      }
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <TeX tex={F.tex} />
        <Legend items={[{ label: 'f(t)', color: 'var(--c1)' }, { label: 'f(t + T)', color: match ? 'var(--good)' : 'var(--c4)', dashed: true }]} />
      </div>
      <Plot ariaLabel="Function and its shifted copy" xDomain={[-1, 4]} yDomain={[-1.8, 1.8]} series={series} zoom="x" height={240} xLabel="t" />
    </WidgetFrame>
  )
}
