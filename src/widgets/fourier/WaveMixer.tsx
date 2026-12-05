import { useEffect, useMemo, useRef, useState } from 'react'
import { animate } from 'motion'
import { Plus, Trash2, Volume2 } from 'lucide-react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Slider, Segmented } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { Canvas, label } from '../common'
import { wave, WAVE_TYPES, type Component, type WaveType } from '../../math/signals'
import { fft } from '../../math/fft'
import { playSamples } from '../../lib/audio'

const COLORS = ['c1', 'c2', 'c3', 'c4', 'c6']
const DEFAULT: Component[] = [
  { type: 'sine', amplitude: 1, frequency: 1, phase: 0 },
  { type: 'sine', amplitude: 0.5, frequency: 3, phase: 0 },
  { type: 'sine', amplitude: 0.3, frequency: 5, phase: 0 },
]

/**
 * Combine several waves into one and see the sum, then animate the reverse process: the sum splitting back
 * into its components. The spectrum is computed from the sum with a real FFT (it is not read from the sliders).
 */
export default function WaveMixer({ initial = DEFAULT, allowTypes = false, title, maxComponents = 5 }: { initial?: Component[]; allowTypes?: boolean; title?: string; maxComponents?: number }) {
  const [comps, setComps] = useState<Component[]>(initial)
  const [split, setSplit] = useState(0)
  const anim = useRef<{ stop(): void } | null>(null)
  const sum = useMemo(() => (t: number) => comps.reduce((s, c) => s + wave(c.type, t, c.amplitude, c.frequency, c.phase), 0), [comps])
  const update = (i: number, patch: Partial<Component>) => setComps((cs) => cs.map((c, j) => (j === i ? { ...c, ...patch } : c)))

  // Spectrum of the sum: 1 s window, 256 samples → 1 Hz bins.
  const spectrum = useMemo(() => {
    const N = 256
    const x = Array.from({ length: N }, (_, n) => sum(n / N))
    const X = fft(x)
    const f: number[] = []
    const a: number[] = []
    for (let k = 0; k <= 20; k++) {
      f.push(k)
      a.push(((k === 0 ? 1 : 2) * Math.hypot(X.re[k], X.im[k])) / N)
    }
    return { f, a }
  }, [sum])

  const runSplit = (to: number) => {
    anim.current?.stop()
    anim.current = animate(split, to, { duration: 1.4, ease: [0.4, 0, 0.2, 1], onUpdate: setSplit })
  }
  useEffect(() => () => anim.current?.stop(), [])

  const ymax = Math.max(1.2, comps.reduce((s, c) => s + Math.abs(c.amplitude), 0) * 1.1)

  return (
    <WidgetFrame
      title={title ?? 'Wave mixer: build a complex signal, then take it apart'}
      actions={
        <>
          <Button onClick={() => runSplit(split > 0.5 ? 0 : 1)} variant="primary">{split > 0.5 ? 'Recombine' : 'Decompose ↓'}</Button>
          <Button onClick={() => playSamples(Float32Array.from({ length: 44100 }, (_, n) => sum((n / 44100) * 220) * 0.4), 44100)} title="Listen (1 Hz on the slider plays as 220 Hz)"><Volume2 size={15} /> Listen</Button>
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <Canvas
            height={300}
            ariaLabel="Sum of waves and its components"
            deps={[comps, split]}
            draw={(ctx, w, h, p) => {
              const lanes = comps.length + 1
              const laneH = h / lanes
              const sx = (t: number) => 8 + (t / 2) * (w - 16)
              const pal = p as unknown as Record<string, string>
              // y position for curve i: at split 0 everything sits in the middle (as the sum); at 1 each has its own lane.
              const centerAll = h / 2
              const ampAll = (h * 0.42) / ymax
              const ampLane = (laneH * 0.42) / Math.max(...comps.map((c) => Math.abs(c.amplitude)), 0.01)
              ctx.lineJoin = 'round'
              comps.forEach((c, i) => {
                const lane = laneH * (i + 0.5)
                const cy = centerAll + (lane - centerAll) * split
                const amp = ampAll + (ampLane - ampAll) * split
                ctx.strokeStyle = pal[COLORS[i % COLORS.length]]
                ctx.globalAlpha = 0.35 + 0.65 * split
                ctx.lineWidth = 2
                ctx.beginPath()
                for (let k = 0; k <= 500; k++) {
                  const t = (k / 500) * 2
                  const Y = cy - amp * wave(c.type, t, c.amplitude, c.frequency, c.phase)
                  if (k === 0) ctx.moveTo(sx(t), Y)
                  else ctx.lineTo(sx(t), Y)
                }
                ctx.stroke()
                if (split > 0.6) label(ctx, `${c.frequency} Hz`, w - 10, lane - laneH * 0.32, pal[COLORS[i % COLORS.length]], 'right', 11)
              })
              ctx.globalAlpha = 1
              // the sum: at split 0 in the middle, at split 1 in the bottom lane
              const sumLane = laneH * (lanes - 0.5)
              const cy = centerAll + (sumLane - centerAll) * split
              const amp = ampAll + ((laneH * 0.42) / ymax - ampAll) * split
              ctx.strokeStyle = p.text
              ctx.lineWidth = 3
              ctx.beginPath()
              for (let k = 0; k <= 600; k++) {
                const t = (k / 600) * 2
                const Y = cy - amp * sum(t)
                if (k === 0) ctx.moveTo(sx(t), Y)
                else ctx.lineTo(sx(t), Y)
              }
              ctx.stroke()
              label(ctx, split > 0.6 ? 'sum' : 'sum of all waves', w - 10, cy - amp * ymax * 0.9, p.text, 'right', 11)
              if (split > 0.6) {
                ctx.strokeStyle = p.border
                ctx.setLineDash([3, 5])
                ctx.beginPath()
                ctx.moveTo(0, sumLane - laneH / 2)
                ctx.lineTo(w, sumLane - laneH / 2)
                ctx.stroke()
                ctx.setLineDash([])
              }
            }}
          />
          <div className="mt-1 text-xs text-muted">Showing 2 seconds. Press “Decompose” to watch the sum separate into its ingredients.</div>
        </div>
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Spectrum of the sum (computed by FFT)</div>
          <Plot ariaLabel="Amplitude spectrum" xDomain={[-0.5, 20.5]} yDomain={[0, Math.max(1.1, ...spectrum.a) * 1.1]} series={[{ kind: 'stem', x: spectrum.f, y: spectrum.a, color: 'c5' }]} xLabel="frequency (Hz)" zoom="x" height={200} />
          <p className="mt-1 text-xs text-muted">One spike for each sine wave, at its frequency, as tall as its amplitude. Square, triangle and sawtooth components add extra spikes at their harmonics.</p>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        {comps.map((c, i) => (
          <div key={i} className="grid items-end gap-3 rounded-xl border border-line p-3 sm:grid-cols-[auto_1fr_1fr_1fr_auto]">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: `var(--${COLORS[i % COLORS.length]})` }} />
              {allowTypes ? (
                <Segmented size="sm" value={c.type} onChange={(v: WaveType) => update(i, { type: v })} options={WAVE_TYPES.map((t) => ({ value: t, label: t.slice(0, 3) }))} />
              ) : (
                <span className="text-sm text-muted">wave {i + 1}</span>
              )}
            </div>
            <Slider label="Amplitude" value={c.amplitude} min={0} max={1.5} step={0.05} onChange={(v) => update(i, { amplitude: v })} />
            <Slider label="Frequency" value={c.frequency} min={1} max={12} step={1} onChange={(v) => update(i, { frequency: v })} unit="Hz" />
            <Slider label="Phase" value={c.phase} min={-Math.PI} max={Math.PI} step={0.05} onChange={(v) => update(i, { phase: v })} format={(v) => `${v.toFixed(2)} rad`} />
            <Button variant="ghost" onClick={() => setComps((cs) => cs.filter((_, j) => j !== i))} disabled={comps.length <= 1} title="Remove wave"><Trash2 size={15} /></Button>
          </div>
        ))}
        {comps.length < maxComponents && (
          <Button onClick={() => setComps((cs) => [...cs, { type: 'sine', amplitude: 0.4, frequency: Math.min(12, (cs[cs.length - 1]?.frequency ?? 0) + 2), phase: 0 }])}>
            <Plus size={15} /> Add a wave
          </Button>
        )}
      </div>
    </WidgetFrame>
  )
}
