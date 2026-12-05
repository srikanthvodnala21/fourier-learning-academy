import { useMemo, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Segmented, Slider, Readout, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { fft } from '../../math/fft'
import { filterSignal } from '../../math/filters'
import { rng, gaussian } from '../../math/util'
import { playSamples } from '../../lib/audio'
import { fmt } from '../common'

const FS = 8000
const N = 8192
const hum = (t: number) => 0.7 * Math.sin(2 * Math.PI * 120 * t) + 0.35 * Math.sin(2 * Math.PI * 240 * t + 0.5) + 0.2 * Math.sin(2 * Math.PI * 360 * t + 1)
const melody = (t: number) => {
  const notes = [523, 659, 784, 659]
  const i = Math.floor((t * 4) % 4)
  return 0.6 * Math.sin(2 * Math.PI * notes[i] * t)
}

/** Active noise cancellation (anti-phase) and spectral notch filtering of a hum. */
export default function NoiseCancel() {
  const [mode, setMode] = useState<'anc' | 'notch'>('anc')
  const [phase, setPhase] = useState(2.4)
  const [gain, setGain] = useState(0.8)
  const [width, setWidth] = useState(15)
  const residual = useMemo(() => (t: number) => hum(t) + gain * hum(t + phase / (2 * Math.PI * 120)), [phase, gain])
  // ANC: the anti-noise is the hum delayed by phase/(2π·120 Hz) and scaled; perfect when phase = π and gain = 1
  const level = useMemo(() => {
    let a = 0
    let b = 0
    for (let n = 0; n < 2000; n++) {
      const t = n / FS
      a += hum(t) ** 2
      b += residual(t) ** 2
    }
    return 10 * Math.log10(b / a + 1e-12)
  }, [residual])

  const notch = useMemo(() => {
    const r = rng(9)
    const x = Float64Array.from({ length: N }, (_, n) => melody(n / FS) + hum(n / FS) + 0.05 * gaussian(r))
    const y = filterSignal(x, FS, (f) => ([120, 240, 360].some((h) => Math.abs(Math.abs(f) - h) < width) ? 0 : 1))
    const spec = (s: ArrayLike<number>) => {
      const X = fft(s)
      const fx: number[] = []
      const fy: number[] = []
      for (let k = 0; k <= N / 2; k++) if ((k * FS) / N <= 1000) (fx.push((k * FS) / N), fy.push((2 * Math.hypot(X.re[k], X.im[k])) / N))
      return { fx, fy }
    }
    return { x, y, sx: spec(x), sy: spec(y) }
  }, [width])

  return (
    <WidgetFrame
      title={mode === 'anc' ? 'Active noise cancellation: add the opposite wave' : 'Removing a hum with notch filters'}
      actions={<Segmented size="sm" value={mode} onChange={setMode} options={[{ value: 'anc', label: 'Anti-noise (headphones)' }, { value: 'notch', label: 'Spectral notch (recordings)' }]} />}
      controls={
        mode === 'anc' ? (
          <>
            <Slider label="Anti-noise phase shift" value={phase} min={0} max={2 * Math.PI} step={0.01} onChange={setPhase} format={(v) => `${fmt((v * 180) / Math.PI, 0)}°`} />
            <Slider label="Anti-noise level" value={gain} min={0} max={1.3} step={0.01} onChange={setGain} />
            <div className="flex items-end gap-2">
              <Button onClick={() => playSamples(Float64Array.from({ length: FS }, (_, n) => hum(n / FS)), FS, 0.25)}><Volume2 size={14} /> Noise</Button>
              <Button variant="primary" onClick={() => playSamples(Float64Array.from({ length: FS }, (_, n) => residual(n / FS)), FS, 0.25)}><Volume2 size={14} /> What you hear</Button>
            </div>
          </>
        ) : (
          <>
            <Slider label="Notch width" value={width} min={2} max={60} step={1} onChange={setWidth} unit="Hz" />
            <div className="flex items-end gap-2">
              <Button onClick={() => playSamples(notch.x, FS, 0.25)}><Volume2 size={14} /> Before</Button>
              <Button variant="primary" onClick={() => playSamples(notch.y, FS, 0.25)}><Volume2 size={14} /> After</Button>
            </div>
          </>
        )
      }
      footer={
        mode === 'anc' ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Readout label="Noise reduction" value={`${fmt(level, 1)} dB`} color={level < -20 ? 'var(--good)' : 'var(--c3)'} />
            <Readout label="Best setting" value="180° shift, level 1.0" mono={false} />
            <Readout label="Why spectra matter" value="each frequency needs its own correct delay" mono={false} />
          </div>
        ) : (
          'The hum lives at 120, 240 and 360 Hz, and the music sits elsewhere. Zeroing narrow bands around those three frequencies removes the hum and leaves the melody almost untouched.'
        )
      }
    >
      {mode === 'anc' ? (
        <>
          <Legend items={[{ label: 'engine hum (noise)', color: 'var(--c4)' }, { label: 'anti-noise from the speaker', color: 'var(--c2)', dashed: true }, { label: 'sum reaching your ear', color: 'var(--c5)' }]} />
          <Plot ariaLabel="Noise, anti-noise and residual" xDomain={[0, 0.025]} yDomain={[-2.4, 2.4]} height={240} zoom="x" xFormat={(v) => `${+(v * 1000).toFixed(1)}ms`}
            series={[{ fn: hum, color: 'c4', width: 1.8 }, { fn: (t) => gain * hum(t + phase / (2 * Math.PI * 120)), color: 'c2', width: 1.8, dash: [6, 4] }, { fn: residual, color: 'c5', width: 3 }]} />
        </>
      ) : (
        <>
          <Legend items={[{ label: 'before', color: 'var(--muted)' }, { label: 'after notch filtering', color: 'var(--c5)' }]} />
          <Plot ariaLabel="Spectrum before and after notch filtering" xDomain={[0, 1000]} yDomain={[0, 0.8]} height={220} zoom="x" xLabel="Hz"
            series={[{ x: notch.sx.fx, y: notch.sx.fy, color: 'muted', width: 1.5 }, { x: notch.sy.fx, y: notch.sy.fy, color: 'c5', width: 2 }]}
            bands={[120, 240, 360].map((h) => ({ x0: h - width, x1: h + width, color: 'c4', alpha: 0.12 }))} />
        </>
      )}
    </WidgetFrame>
  )
}
