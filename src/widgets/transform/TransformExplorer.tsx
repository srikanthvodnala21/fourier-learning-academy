import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Toggle, Readout, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { ctft, energies } from '../../math/ctft'
import { SIGNALS, defaults } from './signalLib'
import { fmt } from '../common'

/**
 * Time domain ⇄ frequency domain for a family of signals. The spectrum is computed numerically (FFT of a
 * densely sampled signal) and, where a closed form exists, checked against the exact answer.
 */
export default function TransformExplorer({
  signal: initial = 'gaussian', signals = Object.keys(SIGNALS), phase: initialPhase = false, showEnergy = false, fmax = 6, title,
}: { signal?: string; signals?: string[]; phase?: boolean; showEnergy?: boolean; fmax?: number; title?: string }) {
  const [key, setKey] = useState(initial)
  const def = SIGNALS[key]
  const [params, setParams] = useState<Record<string, Record<string, number>>>(() => Object.fromEntries(Object.entries(SIGNALS).map(([k, d]) => [k, defaults(d)])))
  const [showPhase, setShowPhase] = useState(initialPhase)
  const [showExact, setShowExact] = useState(true)
  const p = params[key]
  const x = useMemo(() => def.fn(p), [def, p])
  const S = useMemo(() => ctft(x, 32, 4096), [x])
  const exact = def.exact && showExact ? def.exact(p) : undefined
  const E = useMemo(() => energies(S), [S])
  const peak = Math.max(...S.mag)
  const keep = (arr: Float64Array) => {
    const fx: number[] = []
    const fy: number[] = []
    for (let j = 0; j < S.f.length; j++) if (Math.abs(S.f[j]) <= fmax + 0.5) (fx.push(S.f[j]), fy.push(arr[j]))
    return { fx, fy }
  }
  const mag = keep(S.mag)
  const ph = keep(S.phase)
  return (
    <WidgetFrame
      title={title ?? 'Fourier transform explorer'}
      actions={
        signals.length > 1 ? <Segmented size="sm" value={key} onChange={setKey} options={signals.map((s) => ({ value: s, label: SIGNALS[s].label }))} /> : undefined
      }
      controls={
        <>
          {def.params.map((q) => (
            <Slider key={q.key} label={q.label} value={p[q.key]} min={q.min} max={q.max} step={q.step} unit={q.unit} onChange={(v) => setParams((all) => ({ ...all, [key]: { ...all[key], [q.key]: v } }))} />
          ))}
          <div className="flex flex-col gap-2">
            <Toggle label="Show phase spectrum" checked={showPhase} onChange={setShowPhase} />
            {def.exact && <Toggle label="Overlay exact formula" checked={showExact} onChange={setShowExact} />}
          </div>
        </>
      }
      footer={
        showEnergy ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Readout label="Energy in time ∫|x(t)|² dt" value={fmt(E.time, 5)} color="var(--c1)" />
            <Readout label="Energy in frequency ∫|X(f)|² df" value={fmt(E.freq, 5)} color="var(--c5)" />
            <Readout label="Difference" value={Math.abs(E.time - E.freq).toExponential(1)} />
          </div>
        ) : undefined
      }
    >
      <div className="mb-2 flex flex-wrap items-center gap-x-6 gap-y-1">
        <TeX tex={def.tex} />
        {def.exactTex && <span className="text-sm text-muted"><TeX tex={def.exactTex} /></span>}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Time domain x(t)</div>
          <Plot ariaLabel="Signal in time" xDomain={[-5, 5]} yDomain={[-1.3, 1.3]} series={[{ x: S.t, y: S.x, color: 'c1', width: 2.5 }]} xLabel="t (s)" zoom="x" height={220} />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-xs uppercase tracking-wider text-muted">
            <span>Magnitude spectrum |X(f)|</span>
            {exact && <Legend items={[{ label: 'computed', color: 'var(--c5)' }, { label: 'exact', color: 'var(--c3)', dashed: true }]} />}
          </div>
          <Plot ariaLabel="Magnitude spectrum" xDomain={[-fmax, fmax]} yDomain={[0, peak * 1.15 || 1]} xLabel="f (Hz)" zoom="x" height={220}
            series={[{ x: mag.fx, y: mag.fy, color: 'c5', width: 2.5, fill: 0.15 }, ...(exact ? [{ fn: exact, color: 'c3', width: 1.5, dash: [5, 4] }] : [])]} />
        </div>
      </div>
      {showPhase && (
        <div className="mt-3">
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Phase spectrum ∠X(f) in radians (hidden where |X| is ~0)</div>
          <Plot ariaLabel="Phase spectrum" xDomain={[-fmax, fmax]} yDomain={[-3.5, 3.5]} xLabel="f (Hz)" zoom="x" height={160}
            series={[{ kind: 'points', x: ph.fx, y: ph.fy, color: 'c2', radius: 1.6 }]}
            hlines={[{ at: Math.PI, color: 'muted', label: 'π' }, { at: -Math.PI, color: 'muted', label: '−π' }]} />
        </div>
      )}
    </WidgetFrame>
  )
}
