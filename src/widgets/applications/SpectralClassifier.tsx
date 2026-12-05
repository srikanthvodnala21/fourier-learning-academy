import { useMemo, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { stft } from '../../math/stft'
import { rng, gaussian } from '../../math/util'
import { HeatmapView } from '../advanced/HeatmapView'
import { playSamples } from '../../lib/audio'
import { fmt } from '../common'

const FS = 8000
const LEN = 4096
const BANDS = 16
const CLASSES = ['whistle', 'hum', 'siren', 'hiss'] as const
type Cls = (typeof CLASSES)[number]

function synth(cls: Cls, r: () => number, noise: number): Float64Array {
  const pitch = 0.85 + 0.3 * r()
  const x = new Float64Array(LEN)
  for (let n = 0; n < LEN; n++) {
    const t = n / FS
    let v = 0
    if (cls === 'whistle') v = Math.sin(2 * Math.PI * 2000 * pitch * t + 3 * Math.sin(2 * Math.PI * 6 * t))
    else if (cls === 'hum') for (let h = 1; h <= 6; h++) v += Math.sin(2 * Math.PI * 110 * pitch * h * t) / h
    else if (cls === 'siren') v = Math.sin(2 * Math.PI * (600 * pitch * t + 1500 * t * t * 0.9))
    else v = gaussian(r) * 0.7
    x[n] = v + noise * gaussian(r)
  }
  return x
}

/** Feature vector: average log energy in 16 equal-width frequency bands of the STFT (a simple "spectral fingerprint"). */
function features(x: Float64Array): number[] {
  const S = stft(x, FS, 256, 128, 'hann')
  const per = Math.floor(129 / BANDS)
  const f = new Array(BANDS).fill(0)
  for (const frame of S.frames) for (let b = 0; b < BANDS; b++) for (let k = b * per; k < (b + 1) * per; k++) f[b] += frame[k] / (per * S.frames.length)
  const mean = f.reduce((a, b) => a + b, 0) / BANDS
  return f.map((v) => v - mean) // remove overall loudness
}

/**
 * A tiny machine-learning pipeline that really runs: synthesize labelled sounds, turn each into a spectral
 * feature vector, learn one average "template" per class, and classify new noisy sounds by nearest template.
 */
export default function SpectralClassifier() {
  const [noise, setNoise] = useState(0.4)
  const [seed, setSeed] = useState(1)
  const [truth, setTruth] = useState<Cls>('siren')
  const model = useMemo(() => {
    const r = rng(1234)
    const cent: Record<Cls, number[]> = {} as Record<Cls, number[]>
    for (const c of CLASSES) {
      const sum = new Array(BANDS).fill(0)
      for (let i = 0; i < 12; i++) features(synth(c, r, 0.3)).forEach((v, b) => (sum[b] += v / 12))
      cent[c] = sum
    }
    return cent
  }, [])
  const test = useMemo(() => {
    const r = rng(seed * 977 + CLASSES.indexOf(truth))
    const x = synth(truth, r, noise)
    const f = features(x)
    const dist = CLASSES.map((c) => Math.sqrt(model[c].reduce((s, v, b) => s + (v - f[b]) ** 2, 0)))
    const pred = CLASSES[dist.indexOf(Math.min(...dist))]
    const S = stft(x, FS, 256, 64, 'hann')
    return { x, f, dist, pred, S }
  }, [truth, seed, noise, model])
  const accuracy = useMemo(() => {
    const r = rng(42)
    let ok = 0
    const total = 40
    for (let i = 0; i < total; i++) {
      const c = CLASSES[i % 4]
      const f = features(synth(c, r, noise))
      const d = CLASSES.map((k) => model[k].reduce((s, v, b) => s + (v - f[b]) ** 2, 0))
      if (CLASSES[d.indexOf(Math.min(...d))] === c) ok++
    }
    return ok / total
  }, [noise, model])
  const bands = Array.from({ length: BANDS }, (_, b) => b)
  return (
    <WidgetFrame
      title="A sound classifier built on Fourier features"
      subtitle="Four sound classes → spectrogram → 16-number spectral fingerprint → nearest learned template"
      actions={
        <>
          {CLASSES.map((c) => <Button key={c} variant={truth === c ? 'primary' : 'secondary'} onClick={() => { setTruth(c); setSeed((s) => s + 1) }}>{c}</Button>)}
          <Button onClick={() => playSamples(test.x, FS, 0.2)}><Volume2 size={14} /></Button>
        </>
      }
      controls={<Slider label="Background noise" value={noise} min={0} max={3} step={0.05} onChange={setNoise} />}
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="True class" value={truth} mono={false} />
          <Readout label="Predicted" value={test.pred} mono={false} color={test.pred === truth ? 'var(--good)' : 'var(--bad)'} />
          <Readout label="Accuracy on 40 new sounds" value={`${fmt(accuracy * 100, 0)}%`} color="var(--c3)" />
          <Readout label="Deep learning does" value="the same, with learned features" mono={false} />
        </div>
      }
    >
      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Spectrogram of this test sound</div>
          <HeatmapView columns={test.S.frames} range={[test.S.maxDb - 60, test.S.maxDb]} duration={LEN / FS} fMax={FS / 2} ariaLabel="Spectrogram of the test sound" height={200} />
        </div>
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Its feature vector (bars) vs the predicted class template (line)</div>
          <Plot ariaLabel="Feature vector compared with class template" xDomain={[-0.6, BANDS - 0.4]} yDomain={[-40, 40]} height={200} zoom="none" xLabel="band (0–4 kHz)"
            series={[{ kind: 'bar', x: bands, y: test.f, color: 'c2', barWidth: 0.7 }, { kind: 'line', x: bands, y: model[test.pred], color: 'c3', width: 2.5 }]} />
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CLASSES.map((c, i) => (
          <div key={c} className={`rounded-xl border p-2 text-sm ${c === test.pred ? 'border-accent bg-accent/10' : 'border-line'}`}>
            <div className="text-xs text-muted">distance to “{c}”</div>
            <div className="font-mono">{fmt(test.dist[i], 1)}</div>
          </div>
        ))}
      </div>
    </WidgetFrame>
  )
}
