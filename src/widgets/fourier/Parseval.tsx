import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { coefficientsFor, meanSquare, parsevalSum, shapeFunction, type SeriesShape } from '../../math/fourierSeries'
import { SHAPE_LABEL } from './shapes'
import { fmt } from '../common'

/** Energy (mean square) in time equals the sum of the energies of the harmonics. */
export default function Parseval() {
  const [shape, setShape] = useState<SeriesShape>('square')
  const [N, setN] = useState(5)
  const c = useMemo(() => coefficientsFor(shape, 400), [shape])
  const total = useMemo(() => meanSquare(shapeFunction(shape)), [shape])
  const captured = parsevalSum(c, N)
  const idx = Array.from({ length: 20 }, (_, i) => i + 1)
  const energy = idx.map((n) => 0.5 * (c.a[n] ** 2 + c.b[n] ** 2))
  const cum: number[] = []
  idx.reduce((s, _n, i) => (cum.push(s + energy[i]), s + energy[i]), c.a0 * c.a0)
  return (
    <WidgetFrame
      title="Parseval’s theorem: energy is shared out among the harmonics"
      actions={<Segmented size="sm" value={shape} onChange={setShape} options={(['square', 'triangle', 'sawtooth', 'halfwave'] as SeriesShape[]).map((s) => ({ value: s, label: SHAPE_LABEL[s] }))} />}
      controls={<Slider label="Harmonics counted N" value={N} min={1} max={20} step={1} onChange={setN} />}
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="Mean of f² (time domain)" value={fmt(total, 5)} color="var(--c1)" />
          <Readout label={`a₀² + ½Σ(aₙ²+bₙ²), n ≤ ${N}`} value={fmt(captured, 5)} color="var(--c5)" />
          <Readout label="Energy captured" value={`${fmt((100 * captured) / total, 2)}%`} color="var(--c3)" />
        </div>
      }
    >
      <TeX block tex="\frac{1}{T}\int_0^T |f(t)|^2\,dt \;=\; a_0^2 + \frac12\sum_{n=1}^{\infty}\left(a_n^2 + b_n^2\right)" />
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Energy per harmonic ½(aₙ² + bₙ²)</div>
          <Plot ariaLabel="Energy per harmonic" xDomain={[0.3, 20.7]} yDomain={[0, Math.max(...energy) * 1.15]} zoom="none" height={200}
            series={[{ kind: 'bar', x: idx, y: energy.map((e, i) => (i < N ? e : 0)), color: 'c5', barWidth: 0.6 }, { kind: 'bar', x: idx, y: energy.map((e, i) => (i >= N ? e : 0)), color: 'muted', barWidth: 0.6, alpha: 0.3 }]} />
        </div>
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Running total vs total energy</div>
          <Plot ariaLabel="Cumulative energy approaching total" xDomain={[0.5, 20.5]} yDomain={[0, total * 1.1]} zoom="none" height={200}
            series={[{ kind: 'line', x: idx, y: cum, color: 'c3', width: 2.5 }, { kind: 'points', x: idx.slice(0, N), y: cum.slice(0, N), color: 'c3' }]} hlines={[{ at: total, color: 'c1', label: 'total = mean of f²' }]} />
        </div>
      </div>
    </WidgetFrame>
  )
}
