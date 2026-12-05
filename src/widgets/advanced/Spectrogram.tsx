import { useMemo, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Segmented, Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { stft } from '../../math/stft'
import { WINDOW_TYPES, type WindowType } from '../../math/windows'
import { HeatmapView } from './HeatmapView'
import { playSamples } from '../../lib/audio'
import { fmt } from '../common'

const FS = 8000
const DUR = 2
const SIGNALS = {
  chirp: { label: 'Chirp (sweep)', gen: (t: number) => Math.sin(2 * Math.PI * (200 * t + 450 * t * t)) },
  melody: {
    label: 'Melody',
    gen: (t: number) => {
      const notes = [262, 330, 392, 523, 392, 330, 262, 196]
      const i = Math.min(notes.length - 1, Math.floor((t / DUR) * notes.length))
      const local = (t / DUR) * notes.length - i
      const env = Math.min(1, local * 30) * Math.min(1, (1 - local) * 10)
      return env * (Math.sin(2 * Math.PI * notes[i] * t) + 0.3 * Math.sin(2 * Math.PI * 2 * notes[i] * t))
    },
  },
  switch: { label: 'Tone + clicks', gen: (t: number) => (t < 1 ? Math.sin(2 * Math.PI * 600 * t) : Math.sin(2 * Math.PI * 1400 * t)) * 0.7 + (Math.abs(t - 0.5) < 0.0008 || Math.abs(t - 1.5) < 0.0008 ? 3 : 0) },
  close: { label: 'Two close tones', gen: (t: number) => Math.sin(2 * Math.PI * 1000 * t) + Math.sin(2 * Math.PI * 1060 * t) },
}
type Key = keyof typeof SIGNALS

/** STFT spectrogram of synthetic sounds with adjustable window length: the time–frequency trade-off made visible. */
export default function Spectrogram({ signal = 'chirp' }: { signal?: Key }) {
  const [k, setK] = useState<Key>(signal)
  const [logSize, setLogSize] = useState(8)
  const [win, setWin] = useState<WindowType>('hann')
  const size = 2 ** logSize
  const x = useMemo(() => Float64Array.from({ length: FS * DUR }, (_, n) => SIGNALS[k].gen(n / FS)), [k])
  const S = useMemo(() => stft(x, FS, size, size / 4, win), [x, size, win])
  const columns = useMemo(() => S.frames.map((f) => f.subarray(0, Math.floor(f.length * (2500 / (FS / 2))))), [S])
  const wave = useMemo(() => {
    const step = 20
    const ts: number[] = []
    const ys: number[] = []
    for (let n = 0; n < x.length; n += step) (ts.push(n / FS), ys.push(x[n]))
    return { ts, ys }
  }, [x])
  return (
    <WidgetFrame
      title="Spectrogram: frequency content over time"
      actions={
        <>
          <Segmented size="sm" value={k} onChange={setK} options={(Object.keys(SIGNALS) as Key[]).map((v) => ({ value: v, label: SIGNALS[v].label }))} />
          <Button onClick={() => playSamples(x, FS, 0.25)}><Volume2 size={15} /> Listen</Button>
        </>
      }
      controls={
        <>
          <Slider label="Window length" value={logSize} min={5} max={11} step={1} onChange={setLogSize} format={(v) => `${2 ** v} samples (${fmt((2 ** v / FS) * 1000, 1)} ms)`} />
          <Segmented size="sm" value={win} onChange={setWin} options={WINDOW_TYPES} />
        </>
      }
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Time resolution ≈ window length" value={`${fmt((size / FS) * 1000, 1)} ms`} color="var(--c1)" />
          <Readout label="Frequency resolution fs/N" value={`${fmt(FS / size, 1)} Hz`} color="var(--c5)" />
          <Readout label="Frames" value={S.frames.length} />
          <Readout label="Trade-off" value={size <= 128 ? 'sharp in time, blurry in pitch' : size >= 1024 ? 'sharp in pitch, blurry in time' : 'balanced'} mono={false} />
        </div>
      }
    >
      <Plot ariaLabel="Waveform" xDomain={[0, DUR]} yDomain={[-1.6, 3.2]} series={[{ x: wave.ts, y: wave.ys, color: 'c1', width: 1 }]} height={90} zoom="none" />
      <HeatmapView columns={columns} range={[S.maxDb - 70, S.maxDb]} duration={DUR} fMax={(columns[0]?.length ?? 1) * S.binHz} ariaLabel="Spectrogram heat map" height={260} />
      <p className="mt-2 text-xs text-muted">Bright = strong. Try “Two close tones” with a short window: the two lines merge. Try “Tone + clicks” with a long window: the clicks smear out.</p>
    </WidgetFrame>
  )
}
