import { useMemo, useRef, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { PlayPause, Segmented, Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { coefficientsFor, shapeFunction, type SeriesShape } from '../../math/fourierSeries'
import { SHAPE_LABEL } from './shapes'
import { useAnimationClock } from '../../hooks/useAnimation'
import { fmt } from '../common'

/**
 * How a Fourier coefficient is measured: multiply the signal by the basis wave, then integrate over one
 * period (×2). Animated sweep accumulates the integral from left to right.
 */
export default function CoefficientExtractor({ shape: initial = 'square' }: { shape?: SeriesShape }) {
  const [shape, setShape] = useState<SeriesShape>(initial)
  const [kind, setKind] = useState<'sin' | 'cos'>('sin')
  const [n, setN] = useState(1)
  const [playing, setPlaying] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { t, reset } = useAnimationClock(playing, ref, 0.25)
  const sweep = playing ? Math.min(1, t) : 1
  const f = useMemo(() => shapeFunction(shape), [shape])
  const basis = useMemo(() => (x: number) => (kind === 'sin' ? Math.sin(2 * Math.PI * n * x) : Math.cos(2 * Math.PI * n * x)), [kind, n])
  const prod = useMemo(() => (x: number) => f(x) * basis(x), [f, basis])
  const running = useMemo(() => {
    const M = 2000
    let s = 0
    for (let i = 0; i < M * sweep; i++) s += prod((i + 0.5) / M) / M
    return 2 * s
  }, [prod, sweep])
  const exact = coefficientsFor(shape, 12)
  const truth = kind === 'sin' ? exact.b[n] : exact.a[n]
  const visible = useMemo(() => (x: number) => (x <= sweep ? prod(x) : NaN), [prod, sweep])
  const name = kind === 'sin' ? `b_{${n}}` : `a_{${n}}`
  return (
    <WidgetFrame
      title="Extracting one coefficient: multiply and integrate"
      actions={
        <>
          <Segmented size="sm" value={shape} onChange={setShape} options={(['square', 'triangle', 'sawtooth', 'halfwave'] as SeriesShape[]).map((s) => ({ value: s, label: SHAPE_LABEL[s] }))} />
          <PlayPause playing={playing} onToggle={() => { if (!playing || sweep >= 1) reset(); setPlaying(!playing) }} />
        </>
      }
      controls={
        <>
          <Segmented value={kind} onChange={setKind} options={[{ value: 'sin', label: 'sine basis → bₙ' }, { value: 'cos', label: 'cosine basis → aₙ' }]} />
          <Slider label={<>Harmonic <TeX tex="n" /></>} value={n} min={1} max={8} step={1} onChange={setN} />
        </>
      }
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label={`2 × area so far (${Math.round(sweep * 100)}% of the period)`} value={fmt(running, 4)} color="var(--c3)" />
          <Readout label="Exact coefficient" value={fmt(truth, 4)} color="var(--c5)" />
          <Readout label="Meaning" value={Math.abs(truth) < 1e-6 ? `harmonic ${n} is absent` : `harmonic ${n} is present`} mono={false} />
        </div>
      }
    >
      <TeX block tex={`${name} = 2\\int_0^1 f(x)\\,\\${kind}(2\\pi \\cdot ${n}\\, x)\\,dx`} />
      <div ref={ref} className="grid gap-2">
        <Plot ariaLabel="Signal and basis wave" zoom="none" height={130} xDomain={[0, 1]} yDomain={[-1.3, 1.3]} series={[{ fn: f, color: 'c1', width: 2.5 }, { fn: basis, color: 'c2', width: 2, dash: [5, 4] }]} />
        <Plot
          ariaLabel="Product of signal and basis with area shaded"
          zoom="none"
          height={170}
          xDomain={[0, 1]}
          yDomain={[-1.3, 1.3]}
          series={[
            { fn: (x) => (x <= sweep ? Math.max(0, prod(x)) : NaN), color: 'c5', width: 0.1, fill: 0.45 },
            { fn: (x) => (x <= sweep ? Math.min(0, prod(x)) : NaN), color: 'c4', width: 0.1, fill: 0.45 },
            { fn: prod, color: 'muted', width: 1, alpha: 0.4 },
            { fn: visible, color: 'c3', width: 2 },
          ]}
          vlines={sweep < 1 ? [{ at: sweep, color: 'c3' }] : []}
        />
      </div>
    </WidgetFrame>
  )
}
