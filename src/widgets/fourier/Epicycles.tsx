import { useMemo, useRef, useState } from 'react'
import { Pencil } from 'lucide-react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, PlayPause, Segmented, Slider, Toggle } from '../../components/ui/controls'
import { Canvas } from '../common'
import { dft } from '../../math/dft'
import { useAnimationClock, prefersReducedMotion } from '../../hooks/useAnimation'

type Pt = { x: number; y: number }
const M = 256 // points along the path

function heart(): Pt[] {
  return Array.from({ length: M }, (_, i) => {
    const t = (i / M) * 2 * Math.PI
    return { x: (16 * Math.sin(t) ** 3) / 17, y: (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 }
  })
}
function star(): Pt[] {
  const corners: Pt[] = Array.from({ length: 10 }, (_, k) => {
    const r = k % 2 ? 0.42 : 1
    const a = Math.PI / 2 + (k * Math.PI) / 5
    return { x: r * Math.cos(a), y: r * Math.sin(a) }
  })
  return resamplePolygon([...corners, corners[0]])
}
function square(): Pt[] {
  return resamplePolygon([{ x: -0.8, y: -0.8 }, { x: 0.8, y: -0.8 }, { x: 0.8, y: 0.8 }, { x: -0.8, y: 0.8 }, { x: -0.8, y: -0.8 }])
}
function wave(): Pt[] {
  // the letter "S"-like curve made of two arcs, closed by retracing (a classic test of the method)
  const pts: Pt[] = []
  for (let i = 0; i < M / 2; i++) {
    const t = i / (M / 2)
    const a = t * 3 * Math.PI
    pts.push({ x: -0.9 + 1.8 * t, y: 0.6 * Math.sin(a) })
  }
  return [...pts, ...pts.slice().reverse()]
}
/** Resample a polyline to M points equally spaced by arc length. */
function resamplePolygon(poly: Pt[]): Pt[] {
  const seg: number[] = [0]
  for (let i = 1; i < poly.length; i++) seg.push(seg[i - 1] + Math.hypot(poly[i].x - poly[i - 1].x, poly[i].y - poly[i - 1].y))
  const L = seg[seg.length - 1]
  const out: Pt[] = []
  let j = 1
  for (let i = 0; i < M; i++) {
    const d = (i / M) * L
    while (j < seg.length - 1 && seg[j] < d) j++
    const u = (d - seg[j - 1]) / (seg[j] - seg[j - 1] || 1)
    out.push({ x: poly[j - 1].x + u * (poly[j].x - poly[j - 1].x), y: poly[j - 1].y + u * (poly[j].y - poly[j - 1].y) })
  }
  return out
}

const PRESETS = { heart, star, square, wave }
type Preset = keyof typeof PRESETS | 'drawn'

/**
 * Complex Fourier series of a closed path: each coefficient cₙ is a rotating arrow of length |cₙ| spinning
 * n times per cycle. Chained tip to tail, the arrows retrace the path. Users can draw their own shape.
 */
export default function Epicycles() {
  const [preset, setPreset] = useState<Preset>('heart')
  const [drawn, setDrawn] = useState<Pt[] | null>(null)
  const [drawing, setDrawing] = useState(false)
  const [stroke, setStroke] = useState<Pt[]>([])
  const [K, setK] = useState(25)
  const [circles, setCircles] = useState(true)
  const [playing, setPlaying] = useState(!prefersReducedMotion())
  const box = useRef<HTMLDivElement>(null)
  const { t } = useAnimationClock(playing && !drawing, box, 0.12)
  const path = preset === 'drawn' && drawn ? drawn : PRESETS[preset === 'drawn' ? 'heart' : preset]()

  // cₙ = (1/M) Σ z_m e^{−i2πnm/M}; the DFT gives exactly these (divided by M).
  const coeffs = useMemo(() => {
    const X = dft(path.map((p) => p.x), path.map((p) => p.y))
    const list = Array.from({ length: M }, (_, k) => {
      const n = k <= M / 2 ? k : k - M
      return { n, re: X.re[k] / M, im: X.im[k] / M, amp: Math.hypot(X.re[k], X.im[k]) / M }
    })
    return list.sort((a, b) => b.amp - a.amp)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, drawn])

  const phase = (t % 1) * 2 * Math.PI
  const used = coeffs.slice(0, K)
  // trail of the reconstruction over the whole cycle
  const trail = useMemo(() => {
    const out: Pt[] = []
    for (let i = 0; i <= 400; i++) {
      const th = (i / 400) * 2 * Math.PI
      let x = 0
      let y = 0
      for (const c of used) {
        const a = c.n * th
        x += c.re * Math.cos(a) - c.im * Math.sin(a)
        y += c.re * Math.sin(a) + c.im * Math.cos(a)
      }
      out.push({ x, y })
    }
    return out
  }, [used])

  return (
    <WidgetFrame
      title="Epicycles: the complex Fourier series draws a shape"
      subtitle="Each arrow is one term cₙ·e^(i2πnt): length |cₙ|, spinning n turns per cycle"
      actions={
        <>
          <Segmented size="sm" value={preset} onChange={(v) => { setPreset(v); setDrawing(false) }} options={[...(Object.keys(PRESETS) as Preset[]).map((k) => ({ value: k, label: k })), ...(drawn ? [{ value: 'drawn' as Preset, label: 'my drawing' }] : [])]} />
          <Button onClick={() => { setDrawing(true); setStroke([]) }} variant={drawing ? 'primary' : 'secondary'}><Pencil size={14} /> Draw your own</Button>
          <PlayPause playing={playing} onToggle={() => setPlaying(!playing)} />
        </>
      }
      controls={
        <>
          <Slider label="Number of arrows (terms)" value={K} min={1} max={120} step={1} onChange={setK} />
          <Toggle label="Show circles" checked={circles} onChange={setCircles} />
        </>
      }
      footer={drawing ? 'Draw one continuous closed-ish shape in the box, then release. The path is closed automatically.' : 'Few arrows give a rough blob; more arrows add finer detail. Big, slow arrows give the overall shape, and small, fast ones add the corners.'}
    >
      <div ref={box}>
        <Canvas
          height={360}
          ariaLabel="Rotating arrows drawing a shape"
          deps={[phase, used, circles, drawing, stroke, trail]}
          onPointer={
            drawing
              ? (X, Y, ph, w, h) => {
                  const s = Math.min(w, h) * 0.4
                  const pt = { x: (X - w / 2) / s, y: -(Y - h / 2) / s }
                  if (ph === 'start') setStroke([pt])
                  else if (ph === 'move') setStroke((st) => [...st, pt])
                  else {
                    const all = [...stroke, pt]
                    if (all.length > 8) {
                      setDrawn(resamplePolygon([...all, all[0]]))
                      setPreset('drawn')
                    }
                    setDrawing(false)
                  }
                }
              : undefined
          }
          draw={(ctx, w, h, p) => {
            const s = Math.min(w, h) * 0.4
            const X = (x: number) => w / 2 + x * s
            const Y = (y: number) => h / 2 - y * s
            if (drawing) {
              ctx.strokeStyle = p.c3
              ctx.lineWidth = 3
              ctx.beginPath()
              stroke.forEach((q, i) => (i ? ctx.lineTo(X(q.x), Y(q.y)) : ctx.moveTo(X(q.x), Y(q.y))))
              ctx.stroke()
              return
            }
            // target path faint
            ctx.strokeStyle = p.border
            ctx.lineWidth = 1
            ctx.beginPath()
            path.forEach((q, i) => (i ? ctx.lineTo(X(q.x), Y(q.y)) : ctx.moveTo(X(q.x), Y(q.y))))
            ctx.closePath()
            ctx.stroke()
            // drawn portion of the reconstruction up to the current phase
            const upto = Math.floor((phase / (2 * Math.PI)) * 400)
            ctx.strokeStyle = p.c3
            ctx.lineWidth = 2.5
            ctx.beginPath()
            for (let i = 0; i <= upto; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(trail[i].x), Y(trail[i].y))
            ctx.stroke()
            // arrows
            let x = 0
            let y = 0
            used.forEach((c, i) => {
              const a = c.n * phase
              const nx = x + c.re * Math.cos(a) - c.im * Math.sin(a)
              const ny = y + c.re * Math.sin(a) + c.im * Math.cos(a)
              if (circles && c.amp * s > 1.5) {
                ctx.strokeStyle = p.muted
                ctx.globalAlpha = 0.25
                ctx.lineWidth = 1
                ctx.beginPath()
                ctx.arc(X(x), Y(y), c.amp * s, 0, 2 * Math.PI)
                ctx.stroke()
                ctx.globalAlpha = 1
              }
              ctx.strokeStyle = i === 0 ? p.c1 : p.c2
              ctx.lineWidth = Math.max(1, 2 - i * 0.03)
              ctx.beginPath()
              ctx.moveTo(X(x), Y(y))
              ctx.lineTo(X(nx), Y(ny))
              ctx.stroke()
              x = nx
              y = ny
            })
            ctx.fillStyle = p.accent
            ctx.beginPath()
            ctx.arc(X(x), Y(y), 4, 0, 2 * Math.PI)
            ctx.fill()
          }}
        />
      </div>
    </WidgetFrame>
  )
}
