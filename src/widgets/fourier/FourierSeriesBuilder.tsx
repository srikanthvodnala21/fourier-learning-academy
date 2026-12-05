import { useEffect, useMemo, useRef, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, PlayPause, Segmented, Slider, Toggle, Readout, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { coefficientsFor, partialSum, shapeFunction, type SeriesShape } from '../../math/fourierSeries'
import { SHAPE_LABEL, SHAPE_COEFF_TEX } from './shapes'
import { fmt } from '../common'

const n2 = (v: number) => {
  const s = Math.abs(v) < 5e-4 ? '0' : v.toFixed(3)
  return s
}

/**
 * Build a periodic waveform from its Fourier series, one harmonic at a time.
 * Shows original vs reconstruction, individual harmonics, live coefficients, the equation, and the error.
 */
export default function FourierSeriesBuilder({
  shape: initialShape = 'square', N: initialN = 1, shapes = ['square', 'triangle', 'sawtooth', 'halfwave', 'pulse'], maxN = 60, showGibbs = false, title,
}: { shape?: SeriesShape; N?: number; shapes?: SeriesShape[]; maxN?: number; showGibbs?: boolean; title?: string }) {
  const [shape, setShape] = useState<SeriesShape>(initialShape)
  const [N, setN] = useState(initialN)
  const [showParts, setShowParts] = useState(true)
  const [showErr, setShowErr] = useState(false)
  const [auto, setAuto] = useState(false)
  const c = useMemo(() => coefficientsFor(shape, maxN), [shape, maxN])
  const f = useMemo(() => shapeFunction(shape), [shape])
  const S = useMemo(() => (x: number) => partialSum(c, x, N), [c, N])

  const timer = useRef<number | undefined>(undefined)
  useEffect(() => {
    if (!auto) return
    timer.current = window.setInterval(() => setN((n) => (n >= Math.min(maxN, 25) ? (setAuto(false), n) : n + 1)), 700)
    return () => window.clearInterval(timer.current)
  }, [auto, maxN])

  const stats = useMemo(() => {
    let se = 0
    let peak = -Infinity
    const M = 2000
    for (let i = 0; i < M; i++) {
      const x = i / M
      const e = S(x) - f(x)
      se += e * e
      peak = Math.max(peak, S(x))
    }
    return { rms: Math.sqrt(se / M), peak }
  }, [S, f])

  const parts = useMemo(() => {
    if (!showParts) return []
    const out = []
    for (let n = 1; n <= Math.min(N, 12); n++) {
      if (Math.abs(c.a[n]) < 1e-9 && Math.abs(c.b[n]) < 1e-9) continue
      out.push({ fn: (x: number) => c.a[n] * Math.cos(2 * Math.PI * n * x) + c.b[n] * Math.sin(2 * Math.PI * n * x), color: 'c2', width: 1, alpha: 0.45 })
    }
    return out
  }, [showParts, N, c])

  const series = [
    ...parts,
    { fn: f, color: 'muted', width: 1.8, dash: [6, 5] },
    ...(showErr ? [{ fn: (x: number) => S(x) - f(x), color: 'c4', width: 1.5, fill: 0.2 }] : []),
    { fn: S, color: 'c1', width: 3 },
  ]

  // Equation with the first few nonzero terms written out numerically.
  const terms: string[] = []
  if (Math.abs(c.a0) > 1e-9) terms.push(n2(c.a0))
  for (let n = 1; n <= N && terms.length < 4; n++) {
    if (Math.abs(c.a[n]) > 1e-9) terms.push(`${n2(c.a[n])}\\cos(${n === 1 ? '' : `${n} \\cdot `}2\\pi x)`)
    if (Math.abs(c.b[n]) > 1e-9 && terms.length < 4) terms.push(`${n2(c.b[n])}\\sin(${n === 1 ? '' : `${n} \\cdot `}2\\pi x)`)
  }
  const eq = `S_{${N}}(x) = ${terms.join(' + ').replace(/\+ -/g, '- ') || '0'}${N > 3 ? ' + \\cdots' : ''}`

  const idx = Array.from({ length: Math.min(maxN, 25) }, (_, i) => i + 1)
  const amps = idx.map((n) => Math.hypot(c.a[n], c.b[n]))
  const used = idx.map((n, i) => (n <= N ? amps[i] : 0))

  return (
    <WidgetFrame
      title={title ?? 'Fourier series builder'}
      actions={
        <>
          {shapes.length > 1 && <Segmented size="sm" value={shape} onChange={(v) => { setShape(v); setN(1) }} options={shapes.map((s) => ({ value: s, label: SHAPE_LABEL[s] }))} />}
        </>
      }
      controls={
        <>
          <Slider label="Harmonics used N" value={N} min={1} max={maxN} step={1} onChange={(v) => { setAuto(false); setN(v) }} />
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setN((n) => Math.min(maxN, n + 1))} variant="primary">+ Add next harmonic</Button>
            <PlayPause playing={auto} onToggle={() => { if (!auto) setN(1); setAuto(!auto) }} />
          </div>
          <div className="flex flex-col gap-2">
            <Toggle label="Show individual harmonics" checked={showParts} onChange={setShowParts} />
            <Toggle label="Show error (difference)" checked={showErr} onChange={setShowErr} />
          </div>
        </>
      }
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Harmonics N" value={N} />
          <Readout label="RMS error" value={fmt(stats.rms, 4)} color="var(--c4)" />
          <Readout label="Peak of S_N" value={fmt(stats.peak, 4)} color={showGibbs ? 'var(--c3)' : undefined} />
          {showGibbs && shape === 'square' ? <Readout label="Overshoot above 1" value={`${fmt((stats.peak - 1) * 100 / 2, 2)}% of the jump`} color="var(--c3)" /> : <Readout label="Next coefficient" value={N < maxN ? fmt(Math.hypot(c.a[N + 1], c.b[N + 1]), 4) : '–'} />}
        </div>
      }
    >
      <div className="mb-2 overflow-x-auto"><TeX tex={eq} /></div>
      {SHAPE_COEFF_TEX[shape] && <div className="mb-2 text-sm text-muted">Coefficients: <TeX tex={SHAPE_COEFF_TEX[shape]!} /></div>}
      <Legend items={[{ label: 'original', color: 'var(--muted)', dashed: true }, { label: `sum of ${N} harmonic${N > 1 ? 's' : ''}`, color: 'var(--c1)' }, ...(showParts ? [{ label: 'individual harmonics', color: 'var(--c2)' }] : []), ...(showErr ? [{ label: 'error', color: 'var(--c4)' }] : [])]} />
      <Plot ariaLabel={`${SHAPE_LABEL[shape]} wave approximated by ${N} harmonics`} xDomain={[-0.25, 1.75]} yDomain={shape === 'halfwave' || shape === 'pulse' ? [-0.5, 1.4] : [-1.5, 1.5]} series={series} xLabel="x (periods)" height={280} />
      <div className="mt-3 text-xs uppercase tracking-wider text-muted">Harmonic amplitudes √(aₙ² + bₙ²): bright = included</div>
      <Plot
        ariaLabel="Harmonic amplitude bar chart"
        xDomain={[0.3, idx.length + 0.7]}
        yDomain={[0, Math.max(...amps, 0.1) * 1.15]}
        series={[{ kind: 'bar', x: idx, y: amps, color: 'muted', barWidth: 0.6, alpha: 0.3 }, { kind: 'bar', x: idx, y: used, color: 'c5', barWidth: 0.6 }]}
        xLabel="harmonic n"
        zoom="none"
        height={140}
      />
    </WidgetFrame>
  )
}
