import { useMemo, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Segmented, Slider, Toggle, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { fft } from '../../math/fft'
import { filterSignal, idealResponse, FILTER_TYPES, type FilterType } from '../../math/filters'
import { rng, gaussian } from '../../math/util'
import { playSamples } from '../../lib/audio'

const FS = 8000
const N = 8192
const TONES = [220, 880, 2500]

function smooth(type: FilterType, f: number, lo: number, hi: number, order: number) {
  const a = Math.abs(f) + 1e-9
  const lp = (fc: number) => 1 / Math.sqrt(1 + (a / fc) ** (2 * order))
  const hp = (fc: number) => 1 / Math.sqrt(1 + (fc / a) ** (2 * order))
  if (type === 'lowpass') return lp(lo)
  if (type === 'highpass') return hp(lo)
  if (type === 'bandpass') return lp(hi) * hp(lo)
  return 1 - lp(hi) * hp(lo)
}

const RULES: Record<FilterType, string> = {
  lowpass: 'H(f) = 1 \\text{ if } |f| \\le f_c,\\ 0 \\text{ otherwise}',
  highpass: 'H(f) = 1 \\text{ if } |f| \\ge f_c,\\ 0 \\text{ otherwise}',
  bandpass: 'H(f) = 1 \\text{ if } f_1 \\le |f| \\le f_2',
  bandstop: 'H(f) = 0 \\text{ if } f_1 \\le |f| \\le f_2,\\ 1 \\text{ otherwise}',
}

/** Three tones + hiss → choose a filter in the frequency domain → see and hear the result. */
export default function FilterLab({ type: initial = 'lowpass', types = FILTER_TYPES }: { type?: FilterType; types?: FilterType[] }) {
  const [type, setType] = useState<FilterType>(initial)
  const [lo, setLo] = useState(initial === 'bandstop' ? 600 : initial === 'highpass' ? 1500 : initial === 'bandpass' ? 600 : 500)
  const [hi, setHi] = useState(1200)
  const [noise, setNoise] = useState(0.3)
  const [ideal, setIdeal] = useState(true)
  const [order, setOrder] = useState(4)
  const x = useMemo(() => {
    const r = rng(3)
    return Float64Array.from({ length: N }, (_, n) => TONES.reduce((s, f, i) => s + [0.8, 0.5, 0.4][i] * Math.sin((2 * Math.PI * f * n) / FS), 0) + noise * gaussian(r))
  }, [noise])
  const H = useMemo(() => (f: number) => (ideal ? idealResponse(type, f, lo, hi) : smooth(type, f, lo, hi, order)), [ideal, type, lo, hi, order])
  const y = useMemo(() => filterSignal(x, FS, H), [x, H])
  const spec = (s: ArrayLike<number>) => {
    const X = fft(s)
    const fx: number[] = []
    const fy: number[] = []
    for (let k = 0; k <= N / 2; k += 2) (fx.push((k * FS) / N), fy.push((2 * Math.hypot(X.re[k], X.im[k])) / N))
    return { fx, fy }
  }
  const sx = useMemo(() => spec(x), [x])
  const sy = useMemo(() => spec(y), [y])
  const tWin = 400 // samples shown = 50 ms
  const ts = Array.from({ length: tWin }, (_, n) => (n / FS) * 1000)
  const band = type === 'bandpass' || type === 'bandstop'
  return (
    <WidgetFrame
      title="Filtering in the frequency domain"
      subtitle="Signal = 220 Hz + 880 Hz + 2500 Hz tones + random hiss"
      actions={
        <>
          {types.length > 1 && <Segmented size="sm" value={type} onChange={setType} options={types.map((t) => ({ value: t, label: t.replace('pass', '-pass').replace('stop', '-stop') }))} />}
          <Button onClick={() => playSamples(x, FS, 0.2)}><Volume2 size={15} /> Input</Button>
          <Button variant="primary" onClick={() => playSamples(y, FS, 0.2)}><Volume2 size={15} /> Filtered</Button>
        </>
      }
      controls={
        <>
          <Slider label={band ? 'Lower edge f₁' : 'Cut-off fc'} value={lo} min={50} max={3800} step={10} onChange={(v) => { setLo(v); if (band && v >= hi) setHi(Math.min(3900, v + 50)) }} unit="Hz" />
          {band && <Slider label="Upper edge f₂" value={hi} min={lo + 20} max={3950} step={10} onChange={setHi} unit="Hz" />}
          <Slider label="Noise level" value={noise} min={0} max={1} step={0.05} onChange={setNoise} />
          <div className="flex flex-col gap-2">
            <Toggle label="Ideal brick-wall (off = smooth Butterworth-style)" checked={ideal} onChange={setIdeal} />
            {!ideal && <Slider label="Steepness (order)" value={order} min={1} max={10} step={1} onChange={setOrder} />}
          </div>
        </>
      }
    >
      <TeX block tex={`Y(f) = H(f)\\,X(f), \\qquad ${RULES[type]}`} />
      <div className="mb-1 flex items-center justify-between text-xs uppercase tracking-wider text-muted">
        <span>Spectrum (0–4 kHz)</span>
        <Legend items={[{ label: '|X| input', color: 'var(--muted)' }, { label: '|Y| output', color: 'var(--c5)' }, { label: 'H(f) filter', color: 'var(--c3)' }]} />
      </div>
      <Plot ariaLabel="Input and output spectra with filter response" xDomain={[0, 4000]} yDomain={[0, 1]} height={200} zoom="x" xLabel="Hz"
        series={[{ x: sx.fx, y: sx.fy, color: 'muted', width: 1 }, { x: sy.fx, y: sy.fy, color: 'c5', width: 1.5 }, { fn: (f) => H(f) * 0.95, color: 'c3', width: 2.5, fill: 0.08 }]} />
      <div className="mb-1 mt-3 text-xs uppercase tracking-wider text-muted">First 50 ms in time</div>
      <Plot ariaLabel="Input and filtered output in time" xDomain={[0, 50]} yDomain={[-3, 3]} height={170} zoom="x" xLabel="ms"
        series={[{ x: ts, y: Array.from(x.subarray(0, tWin)), color: 'muted', width: 1, alpha: 0.6 }, { x: ts, y: Array.from(y.subarray(0, tWin)), color: 'c1', width: 2 }]} />
    </WidgetFrame>
  )
}
