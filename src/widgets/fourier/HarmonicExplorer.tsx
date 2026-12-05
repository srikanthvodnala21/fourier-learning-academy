import { useMemo, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Segmented } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { coefficientsFor, partialSum, shapeFunction, type SeriesShape } from '../../math/fourierSeries'
import { SHAPE_LABEL } from './shapes'
import { playSamples } from '../../lib/audio'
import { fmt } from '../common'

const MAX = 15

/** Switch individual harmonics on and off; see and hear how each one changes the waveform. */
export default function HarmonicExplorer({ shape: initial = 'sawtooth' }: { shape?: SeriesShape }) {
  const [shape, setShape] = useState<SeriesShape>(initial)
  const c = useMemo(() => coefficientsFor(shape, MAX), [shape])
  const [mask, setMask] = useState<boolean[]>(() => Array.from({ length: MAX + 1 }, (_, i) => i <= 5))
  const S = useMemo(() => (x: number) => partialSum(c, x, MAX, mask), [c, mask])
  const f = useMemo(() => shapeFunction(shape), [shape])
  const toggle = (n: number) => setMask((m) => m.map((v, i) => (i === n ? !v : v)))
  const listen = () => {
    const sr = 44100
    const f0 = 196
    playSamples(Float32Array.from({ length: sr * 1.2 }, (_, i) => S(((i / sr) * f0) % 1) * 0.5), sr)
  }
  return (
    <WidgetFrame
      title="Harmonic explorer"
      subtitle="Click a harmonic to switch it on or off. Listen to how the tone colour (timbre) changes."
      actions={
        <>
          <Segmented size="sm" value={shape} onChange={setShape} options={(['square', 'triangle', 'sawtooth', 'pulse'] as SeriesShape[]).map((s) => ({ value: s, label: SHAPE_LABEL[s] }))} />
          <Button onClick={listen} variant="primary"><Volume2 size={15} /> Listen</Button>
        </>
      }
      footer={
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => setMask(mask.map((_, i) => i > 0))}>All on</Button>
          <Button variant="ghost" onClick={() => setMask(mask.map((_, i) => i === 1))}>Fundamental only</Button>
          <Button variant="ghost" onClick={() => setMask(mask.map((_, i) => i > 1))}>Remove the fundamental</Button>
          <Button variant="ghost" onClick={() => setMask(mask.map((_, i) => i % 2 === 0 && i > 0))}>Even harmonics only</Button>
        </div>
      }
    >
      <Plot ariaLabel="Waveform built from selected harmonics" xDomain={[0, 2]} yDomain={[-1.6, 1.6]} series={[{ fn: f, color: 'muted', width: 1.5, dash: [6, 5] }, { fn: S, color: 'c1', width: 3 }]} zoom="x" height={230} />
      <div className="mt-3 grid grid-cols-5 gap-1.5 sm:grid-cols-8 lg:grid-cols-15" style={{ gridTemplateColumns: undefined }}>
        {Array.from({ length: MAX }, (_, i) => i + 1).map((n) => {
          const amp = Math.hypot(c.a[n], c.b[n])
          const on = mask[n]
          const zero = amp < 1e-6
          return (
            <button
              key={n}
              type="button"
              aria-pressed={on}
              aria-label={`Harmonic ${n}, amplitude ${fmt(amp, 3)}, ${on ? 'on' : 'off'}`}
              onClick={() => toggle(n)}
              className={`flex flex-col items-center rounded-lg border px-1 py-1.5 transition ${on && !zero ? 'border-c5 bg-c5/15' : 'border-line'} ${zero ? 'opacity-40' : ''}`}
            >
              <span className="text-xs font-semibold">{n === 1 ? '1 (f₀)' : n}</span>
              <span className="mt-1 flex h-10 w-3 items-end rounded bg-surface-2">
                <span className="w-full rounded" style={{ height: `${Math.min(100, (amp / 1.3) * 100)}%`, background: on ? 'var(--c5)' : 'var(--muted)' }} />
              </span>
              <span className="mt-0.5 font-mono text-[10px] text-muted">{fmt(amp, 2)}</span>
            </button>
          )
        })}
      </div>
    </WidgetFrame>
  )
}
