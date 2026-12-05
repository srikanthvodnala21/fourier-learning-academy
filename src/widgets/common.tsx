import { useRef, type ReactNode } from 'react'
import { useCanvas } from '../hooks/useCanvas'
import { usePalette, type Palette } from '../hooks/useTheme'

export interface CanvasProps {
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, p: Palette) => void
  deps: unknown[]
  height?: number | string
  ariaLabel: string
  /** Pointer callback in CSS pixels relative to the canvas. */
  onPointer?: (x: number, y: number, phase: 'start' | 'move' | 'end', w: number, h: number) => void
  className?: string
  children?: ReactNode
  aspect?: number
}

/** Generic responsive canvas with theme colours and pointer dragging. */
export function Canvas({ draw, deps, height = 260, ariaLabel, onPointer, className = '', children, aspect }: CanvasProps) {
  const p = usePalette()
  const { canvasRef, size } = useCanvas((ctx, w, h) => draw(ctx, w, h, p), [p, ...deps])
  const dragging = useRef(false)
  const pos = (e: React.PointerEvent) => {
    const r = (e.target as HTMLCanvasElement).getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top] as const
  }
  return (
    <div className={`relative ${className}`} style={aspect ? { aspectRatio: aspect } : { height }}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={ariaLabel}
        className={`block h-full w-full ${onPointer ? 'cursor-crosshair' : ''}`}
        style={{ touchAction: onPointer ? 'none' : 'auto' }}
        onPointerDown={
          onPointer
            ? (e) => {
                dragging.current = true
                ;(e.target as Element).setPointerCapture(e.pointerId)
                const [x, y] = pos(e)
                onPointer(x, y, 'start', size.w, size.h)
              }
            : undefined
        }
        onPointerMove={
          onPointer
            ? (e) => {
                if (!dragging.current) return
                const [x, y] = pos(e)
                onPointer(x, y, 'move', size.w, size.h)
              }
            : undefined
        }
        onPointerUp={
          onPointer
            ? (e) => {
                dragging.current = false
                const [x, y] = pos(e)
                onPointer(x, y, 'end', size.w, size.h)
              }
            : undefined
        }
      />
      {children}
    </div>
  )
}

export interface Plane {
  sx: (x: number) => number
  sy: (y: number) => number
  ix: (X: number) => number
  iy: (Y: number) => number
  unit: number
}

/** Equal-aspect mathematical plane centred at (cx, cy) showing at least `span` units in each direction. */
export function makePlane(w: number, h: number, span: number, cx = 0, cy = 0, ox = w / 2, oy = h / 2): Plane {
  const unit = Math.min(w, h) / (2 * span)
  return {
    unit,
    sx: (x) => ox + (x - cx) * unit,
    sy: (y) => oy - (y - cy) * unit,
    ix: (X) => cx + (X - ox) / unit,
    iy: (Y) => cy - (Y - oy) / unit,
  }
}

export function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, pl: Plane, p: Palette, step = 1, labels = true) {
  const x0 = Math.floor(pl.ix(0) / step) * step
  const x1 = pl.ix(w)
  const y0 = Math.floor(pl.iy(h) / step) * step
  const y1 = pl.iy(0)
  ctx.lineWidth = 1
  ctx.strokeStyle = p.grid
  ctx.font = '10px ui-monospace, Menlo, monospace'
  ctx.fillStyle = p.muted
  for (let x = x0; x <= x1; x += step) {
    ctx.beginPath()
    ctx.moveTo(pl.sx(x), 0)
    ctx.lineTo(pl.sx(x), h)
    ctx.stroke()
    if (labels && Math.abs(x) > 1e-9) {
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.fillText(String(+x.toFixed(2)), pl.sx(x), pl.sy(0) + 4)
    }
  }
  for (let y = y0; y <= y1; y += step) {
    ctx.beginPath()
    ctx.moveTo(0, pl.sy(y))
    ctx.lineTo(w, pl.sy(y))
    ctx.stroke()
    if (labels && Math.abs(y) > 1e-9) {
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(+y.toFixed(2)), pl.sx(0) - 4, pl.sy(y))
    }
  }
  ctx.strokeStyle = p.axis
  ctx.beginPath()
  ctx.moveTo(0, pl.sy(0))
  ctx.lineTo(w, pl.sy(0))
  ctx.moveTo(pl.sx(0), 0)
  ctx.lineTo(pl.sx(0), h)
  ctx.stroke()
}

export function arrow(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string, width = 2.5, head = 9) {
  const ang = Math.atan2(y1 - y0, x1 - x0)
  const len = Math.hypot(x1 - x0, y1 - y0)
  const hd = Math.min(head, len * 0.45)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.lineTo(x1 - Math.cos(ang) * hd * 0.6, y1 - Math.sin(ang) * hd * 0.6)
  ctx.stroke()
  if (len < 1) return
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x1 - hd * Math.cos(ang - 0.4), y1 - hd * Math.sin(ang - 0.4))
  ctx.lineTo(x1 - hd * Math.cos(ang + 0.4), y1 - hd * Math.sin(ang + 0.4))
  ctx.closePath()
  ctx.fill()
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, ring?: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 2 * Math.PI)
  ctx.fill()
  if (ring) {
    ctx.strokeStyle = ring
    ctx.lineWidth = 2
    ctx.stroke()
  }
}

export function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, align: CanvasTextAlign = 'left', size = 12, baseline: CanvasTextBaseline = 'middle') {
  ctx.font = `${size}px ui-sans-serif, system-ui, -apple-system, sans-serif`
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = baseline
  ctx.fillText(text, x, y)
}

/** Map a value 0..1 to a perceptual colour ramp (dark → violet → cyan → yellow), for heatmaps. */
export function heat(v: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, v))
  const stops: [number, number, number, number][] = [
    [0, 8, 10, 30],
    [0.3, 80, 40, 160],
    [0.55, 30, 140, 220],
    [0.8, 60, 220, 200],
    [1, 250, 240, 120],
  ]
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [a, r0, g0, b0] = stops[i - 1]
      const [b, r1, g1, b1] = stops[i]
      const u = (t - a) / (b - a)
      return [r0 + (r1 - r0) * u, g0 + (g1 - g0) * u, b0 + (b1 - b0) * u]
    }
  }
  return [250, 240, 120]
}

export const fmt = (v: number, d = 2) => {
  const r = Math.round(v * 10 ** d) / 10 ** d
  return (Object.is(r, -0) ? 0 : r).toFixed(d)
}
