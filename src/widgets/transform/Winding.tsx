import { useMemo, useRef, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { PlayPause, Segmented, Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { Canvas, dot, label, fmt } from '../common'
import { useAnimationClock } from '../../hooks/useAnimation'

const SIGS = {
  one: { label: 'One tone (3 Hz)', tex: 'g(t) = 1 + \\cos(2\\pi\\cdot 3t)', fn: (t: number) => 1 + Math.cos(2 * Math.PI * 3 * t) },
  two: { label: 'Two tones (2 & 5 Hz)', tex: 'g(t) = 1 + \\tfrac12\\cos(2\\pi\\cdot 2t) + \\tfrac12\\cos(2\\pi\\cdot 5t)', fn: (t: number) => 1 + 0.5 * Math.cos(2 * Math.PI * 2 * t) + 0.5 * Math.cos(2 * Math.PI * 5 * t) },
}
type Key = keyof typeof SIGS
const T = 4 // seconds of signal wound around the circle

function centre(g: (t: number) => number, fw: number) {
  const M = 2000
  let x = 0
  let y = 0
  for (let i = 0; i < M; i++) {
    const t = ((i + 0.5) / M) * T
    const a = -2 * Math.PI * fw * t
    x += g(t) * Math.cos(a)
    y += g(t) * Math.sin(a)
  }
  return { x: x / M, y: y / M }
}

/**
 * The "winding machine": wrap the graph of g(t) around a circle at winding frequency f.
 * The centre of mass of the wrapped curve is (1/T)∫g(t)e^{−2πift}dt, which jumps away from the origin
 * exactly when f matches a frequency inside g.
 */
export default function Winding() {
  const [k, setK] = useState<Key>('one')
  const [fw, setFw] = useState(0.6)
  const [playing, setPlaying] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { t, reset } = useAnimationClock(playing, ref, 0.35)
  const g = SIGS[k].fn
  const f = playing ? (fw + t) % 6.5 : fw
  const c = centre(g, f)
  const curve = useMemo(() => {
    const xs: number[] = []
    const ys: number[] = []
    for (let i = 0; i <= 260; i++) {
      const ff = (i / 260) * 6.5
      xs.push(ff)
      ys.push(centre(g, ff).x)
    }
    return { xs, ys }
  }, [g])
  return (
    <WidgetFrame
      title="The winding machine: what the Fourier transform really measures"
      actions={
        <>
          <Segmented size="sm" value={k} onChange={setK} options={(Object.keys(SIGS) as Key[]).map((v) => ({ value: v, label: SIGS[v].label }))} />
          <PlayPause playing={playing} onToggle={() => { setFw(f); reset(); setPlaying(!playing) }} />
        </>
      }
      controls={<Slider label="Winding frequency f" value={f} min={0} max={6.5} step={0.01} onChange={(v) => { setPlaying(false); setFw(v) }} unit="cycles/s" />}
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="Centre of mass (real)" value={fmt(c.x, 3)} color="var(--c3)" />
          <Readout label="Centre of mass (imag)" value={fmt(c.y, 3)} />
          <Readout label="Distance from origin" value={fmt(Math.hypot(c.x, c.y), 3)} color="var(--accent)" />
        </div>
      }
    >
      <div className="mb-2 flex flex-wrap gap-4"><TeX tex={SIGS[k].tex} /><TeX tex="\text{centre} = \frac1T\int_0^T g(t)\,e^{-2\pi i f t}\,dt" /></div>
      <div ref={ref} className="grid gap-3 md:grid-cols-[1fr_1.2fr]">
        <Canvas
          height={300}
          ariaLabel={`Signal wound around a circle at ${fmt(f)} cycles per second`}
          deps={[f, k]}
          draw={(ctx, w, h, p) => {
            const R = Math.min(w, h) * 0.22
            const cx = w / 2
            const cy = h / 2
            ctx.strokeStyle = p.axis
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(cx - 2.1 * R, cy)
            ctx.lineTo(cx + 2.1 * R, cy)
            ctx.moveTo(cx, cy - 2.1 * R)
            ctx.lineTo(cx, cy + 2.1 * R)
            ctx.stroke()
            ctx.strokeStyle = p.c1
            ctx.lineWidth = 1.6
            ctx.globalAlpha = 0.85
            ctx.beginPath()
            for (let i = 0; i <= 1600; i++) {
              const tt = (i / 1600) * T
              const r = g(tt) * R
              const a = -2 * Math.PI * f * tt
              const X = cx + r * Math.cos(a)
              const Y = cy - r * Math.sin(a)
              if (i === 0) ctx.moveTo(X, Y)
              else ctx.lineTo(X, Y)
            }
            ctx.stroke()
            ctx.globalAlpha = 1
            dot(ctx, cx + c.x * R, cy - c.y * R, 7, p.c3, p.bg)
            label(ctx, 'centre of mass', cx + c.x * R + 10, cy - c.y * R - 10, p.c3, 'left', 12)
          }}
        />
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Real part of the centre of mass vs winding frequency</div>
          <Plot ariaLabel="Centre of mass versus winding frequency" xDomain={[0, 6.5]} yDomain={[-0.3, 1.1]} height={260} zoom="x" xLabel="f"
            series={[{ x: curve.xs, y: curve.ys, color: 'c3', width: 2.5 }]} markers={[{ x: f, y: c.x, color: 'accent' }]} vlines={[{ at: f, color: 'accent', dash: [3, 4] }]} />
          <p className="mt-1 text-xs text-muted">Spikes appear exactly at the frequencies hidden inside g(t). The big spike at f = 0 is the average value (the constant 1).</p>
        </div>
      </div>
    </WidgetFrame>
  )
}
