import { useMemo, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Segmented, Slider } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { playSamples } from '../../lib/audio'

// Typical adult formant frequencies (Hz), rounded from classic measurements.
const VOWELS = {
  a: { label: '“ah” (father)', F: [730, 1090, 2440] },
  e: { label: '“eh” (bed)', F: [530, 1840, 2480] },
  i: { label: '“ee” (see)', F: [270, 2290, 3010] },
  o: { label: '“aw” (law)', F: [570, 840, 2410] },
  u: { label: '“oo” (boot)', F: [300, 870, 2240] },
}
type V = keyof typeof VOWELS
const BW = [90, 110, 170]

/** Magnitude of a 2-pole resonance at frequency fc with bandwidth bw, evaluated at f. */
const res = (f: number, fc: number, bw: number) => (fc * fc) / Math.hypot(fc * fc - f * f, f * bw)

/**
 * Vowels by additive synthesis: harmonics of the voice pitch f₀, shaped by the vocal-tract
 * resonances (formants). Speech recognisers read these spectral peaks.
 */
export default function VowelFormants() {
  const [v, setV] = useState<V>('a')
  const [f0, setF0] = useState(130)
  const F = VOWELS[v].F
  const env = useMemo(() => (f: number) => F.reduce((s, fc, i) => s * res(f, fc, BW[i]), 1) / Math.max(1, f / 200), [F])
  const peak = useMemo(() => {
    let m = 0
    for (let f = 50; f < 4000; f += 5) m = Math.max(m, env(f))
    return m
  }, [env])
  const harmonics = useMemo(() => {
    const fx: number[] = []
    const fy: number[] = []
    for (let k = 1; k * f0 < 4000; k++) (fx.push(k * f0), fy.push(env(k * f0) / peak))
    return { fx, fy }
  }, [f0, env, peak])
  const play = () => {
    const fs = 16000
    const x = new Float64Array(fs)
    for (let n = 0; n < fs; n++) {
      const t = n / fs
      let s = 0
      harmonics.fx.forEach((f, i) => (s += harmonics.fy[i] * Math.sin(2 * Math.PI * f * t * (1 + 0.004 * Math.sin(2 * Math.PI * 5 * t)))))
      x[n] = s * Math.min(1, t * 20, (1 - t) * 10)
    }
    playSamples(x, fs, 0.3)
  }
  return (
    <WidgetFrame
      title="Vowels are shapes in the spectrum (formants)"
      actions={
        <>
          <Segmented size="sm" value={v} onChange={setV} options={(Object.keys(VOWELS) as V[]).map((k) => ({ value: k, label: VOWELS[k].label }))} />
          <Button variant="primary" onClick={play}><Volume2 size={14} /> Hear it</Button>
        </>
      }
      controls={<Slider label="Voice pitch f₀" value={f0} min={80} max={300} step={1} onChange={setF0} unit="Hz" hint="Lower for deeper voices" />}
      footer="Change the pitch: the harmonic spikes move, but the envelope peaks (formants F1, F2, F3) stay put, so you still hear the same vowel. That is why recognisers look at the spectral envelope (for example MFCC features), not at single harmonics."
    >
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Spectrum: harmonics of f₀ under the vocal-tract envelope</div>
          <Plot ariaLabel="Vowel spectrum with formants" xDomain={[0, 4000]} yDomain={[0, 1.15]} height={230} zoom="x" xLabel="Hz"
            series={[{ fn: (f) => env(f) / peak, color: 'c3', width: 2, dash: [5, 4] }, { kind: 'stem', x: harmonics.fx, y: harmonics.fy, color: 'c1', radius: 2.5 }]}
            vlines={F.map((f, i) => ({ at: f, color: 'c4', label: `F${i + 1}` }))} />
        </div>
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Vowel map: F1 vs F2</div>
          <Plot ariaLabel="Vowel chart" xDomain={[2600, 600]} yDomain={[900, 200]} height={230} zoom="none" xLabel="F2 (Hz)" yLabel="F1 (Hz)"
            xTicks={[2500, 2000, 1500, 1000].map((v) => ({ value: v, label: String(v) }))}
            yTicks={[300, 500, 700].map((v) => ({ value: v, label: String(v) }))}
            series={[]}
            markers={(Object.keys(VOWELS) as V[]).map((k) => ({ x: VOWELS[k].F[1], y: VOWELS[k].F[0], color: k === v ? 'accent' : 'muted', r: k === v ? 7 : 4, label: k }))} />
        </div>
      </div>
    </WidgetFrame>
  )
}
