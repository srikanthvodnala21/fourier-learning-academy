import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Maximize2, Minus, Plus } from 'lucide-react'
import { useCanvas } from '../../hooks/useCanvas'
import { resolveColor, usePalette, type Palette } from '../../hooks/useTheme'

export type Domain = [number, number]

export interface Series {
  /** 'line' (default), 'stem' (lollipops), 'points', 'bar', or 'step' (sample-and-hold). */
  kind?: 'line' | 'stem' | 'points' | 'bar' | 'step'
  /** Either a function evaluated across the visible range… */
  fn?: (x: number) => number
  /** …or explicit data. */
  x?: ArrayLike<number>
  y?: ArrayLike<number>
  color: string
  width?: number
  dash?: number[]
  /** Fill the area between the curve and y = 0 with this alpha (0–1). */
  fill?: number
  radius?: number
  /** Bar width in data units (bars only). */
  barWidth?: number
  alpha?: number
}

export interface Marker {
  x: number
  y: number
  color: string
  label?: string
  r?: number
}

export interface Line {
  at: number
  color?: string
  dash?: number[]
  label?: string
}

export interface View {
  x0: number
  x1: number
  y0: number
  y1: number
}

export interface PlotProps {
  xDomain: Domain
  yDomain: Domain
  series: Series[]
  height?: number
  xLabel?: string
  yLabel?: string
  xTicks?: { value: number; label: string }[]
  yTicks?: { value: number; label: string }[]
  xFormat?: (v: number) => string
  yFormat?: (v: number) => string
  vlines?: Line[]
  hlines?: Line[]
  markers?: Marker[]
  bands?: { x0: number; x1: number; color: string; alpha?: number }[]
  zoom?: 'x' | 'xy' | 'none'
  /** Called while the user drags (only when provided; disables panning). Coordinates are in data units. */
  onDrag?: (x: number, y: number, phase: 'start' | 'move' | 'end') => void
  /** Custom drawing on top of the series. */
  overlay?: (ctx: CanvasRenderingContext2D, sx: (x: number) => number, sy: (y: number) => number, p: Palette, view: View) => void
  ariaLabel: string
  className?: string
  children?: ReactNode
}

const PAD = { l: 46, r: 12, t: 12, b: 30 }

/** "Nice" tick values covering [a, b] with roughly `count` ticks. */
export function niceTicks(a: number, b: number, count = 6): number[] {
  const span = b - a
  if (!(span > 0) || !isFinite(span)) return [a]
  const raw = span / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const norm = raw / mag
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag
  const out: number[] = []
  for (let v = Math.ceil(a / step) * step; v <= b + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v)
  return out
}

const defaultFormat = (v: number) => {
  const a = Math.abs(v)
  if (a === 0) return '0'
  if (a >= 10000 || a < 0.001) return v.toExponential(0)
  return String(+v.toPrecision(4))
}

/** Ticks at multiples of π/2 for angle axes. */
export function piTicks(min: number, max: number, step = Math.PI / 2): { value: number; label: string }[] {
  const out: { value: number; label: string }[] = []
  const unit = step / Math.PI // e.g. 0.5
  for (let k = Math.ceil(min / step); k * step <= max + 1e-9; k++) {
    const m = k * unit // multiple of π
    let label: string
    if (m === 0) label = '0'
    else if (Math.abs(m - Math.round(m)) < 1e-9) label = `${Math.round(m) === 1 ? '' : Math.round(m) === -1 ? '−' : Math.round(m)}π`
    else {
      const num = Math.round(m * 2)
      label = `${num === 1 ? '' : num === -1 ? '−' : num}π/2`
    }
    out.push({ value: k * step, label })
  }
  return out
}

export function Plot(props: PlotProps) {
  const {
    xDomain, yDomain, series, height = 240, xLabel, yLabel, xTicks, yTicks, xFormat = defaultFormat, yFormat = defaultFormat,
    vlines, hlines, markers, bands, zoom = 'xy', onDrag, overlay, ariaLabel, className = '', children,
  } = props
  const p = usePalette()
  const domainKey = `${xDomain[0]},${xDomain[1]},${yDomain[0]},${yDomain[1]}`
  const [view, setView] = useState<View>({ x0: xDomain[0], x1: xDomain[1], y0: yDomain[0], y1: yDomain[1] })
  const [zoomed, setZoomed] = useState(false)

  // Follow the base domain when it changes, unless the user has zoomed.
  useEffect(() => {
    if (!zoomed) setView({ x0: xDomain[0], x1: xDomain[1], y0: yDomain[0], y1: yDomain[1] })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domainKey])

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const { x0, x1, y0, y1 } = view
      const iw = w - PAD.l - PAD.r
      const ih = h - PAD.t - PAD.b
      const sx = (x: number) => PAD.l + ((x - x0) / (x1 - x0)) * iw
      const sy = (y: number) => PAD.t + (1 - (y - y0) / (y1 - y0)) * ih

      // Grid + ticks
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace'
      ctx.lineWidth = 1
      const inRange = (v: number, a: number, b: number) => v >= Math.min(a, b) - 1e-9 && v <= Math.max(a, b) + 1e-9
      const xt = xTicks ? xTicks.filter((t) => inRange(t.value, x0, x1)) : niceTicks(x0, x1, Math.max(3, Math.floor(iw / 70))).map((v) => ({ value: v, label: xFormat(v) }))
      const yt = yTicks ? yTicks.filter((t) => inRange(t.value, y0, y1)) : niceTicks(y0, y1, Math.max(3, Math.floor(ih / 40))).map((v) => ({ value: v, label: yFormat(v) }))
      ctx.strokeStyle = p.grid
      ctx.fillStyle = p.muted
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      for (const t of xt) {
        const X = Math.round(sx(t.value)) + 0.5
        ctx.beginPath()
        ctx.moveTo(X, PAD.t)
        ctx.lineTo(X, PAD.t + ih)
        ctx.stroke()
        ctx.fillText(t.label, X, PAD.t + ih + 6)
      }
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'
      for (const t of yt) {
        const Y = Math.round(sy(t.value)) + 0.5
        ctx.beginPath()
        ctx.moveTo(PAD.l, Y)
        ctx.lineTo(PAD.l + iw, Y)
        ctx.stroke()
        ctx.fillText(t.label, PAD.l - 6, Y)
      }
      // Axes through zero when visible
      ctx.strokeStyle = p.axis
      if (y0 <= 0 && y1 >= 0) {
        ctx.beginPath()
        ctx.moveTo(PAD.l, Math.round(sy(0)) + 0.5)
        ctx.lineTo(PAD.l + iw, Math.round(sy(0)) + 0.5)
        ctx.stroke()
      }
      if (x0 <= 0 && x1 >= 0) {
        ctx.beginPath()
        ctx.moveTo(Math.round(sx(0)) + 0.5, PAD.t)
        ctx.lineTo(Math.round(sx(0)) + 0.5, PAD.t + ih)
        ctx.stroke()
      }
      if (xLabel) {
        ctx.textAlign = 'right'
        ctx.textBaseline = 'bottom'
        ctx.fillStyle = p.muted
        ctx.fillText(xLabel, PAD.l + iw, PAD.t + ih - 4)
      }
      if (yLabel) {
        ctx.textAlign = 'left'
        ctx.textBaseline = 'top'
        ctx.fillText(yLabel, PAD.l + 6, PAD.t + 4)
      }

      ctx.save()
      ctx.beginPath()
      ctx.rect(PAD.l, PAD.t, iw, ih)
      ctx.clip()

      for (const b of bands ?? []) {
        ctx.globalAlpha = b.alpha ?? 0.15
        ctx.fillStyle = resolveColor(p, b.color)
        ctx.fillRect(sx(b.x0), PAD.t, sx(b.x1) - sx(b.x0), ih)
        ctx.globalAlpha = 1
      }

      for (const s of series) {
        const color = resolveColor(p, s.color)
        ctx.strokeStyle = color
        ctx.fillStyle = color
        ctx.lineWidth = s.width ?? 2
        ctx.globalAlpha = s.alpha ?? 1
        ctx.setLineDash(s.dash ?? [])
        ctx.lineJoin = 'round'
        const kind = s.kind ?? 'line'
        if (s.fn) {
          const n = Math.max(200, Math.round(iw * 1.5))
          ctx.beginPath()
          let started = false
          let prevY = 0
          for (let i = 0; i <= n; i++) {
            const x = x0 + ((x1 - x0) * i) / n
            const y = s.fn(x)
            if (!isFinite(y) || Math.abs(y) > 1e6) {
              started = false
              continue
            }
            const Y = sy(y)
            // Break the path at steep jumps (e.g. tan x asymptotes) so no false vertical line is drawn.
            if (started && Math.abs(Y - prevY) > h * 2) started = false
            if (!started) {
              ctx.moveTo(sx(x), Y)
              started = true
            } else ctx.lineTo(sx(x), Y)
            prevY = Y
          }
          ctx.stroke()
          if (s.fill) {
            ctx.globalAlpha = s.fill
            ctx.beginPath()
            ctx.moveTo(sx(x0), sy(0))
            for (let i = 0; i <= n; i++) {
              const x = x0 + ((x1 - x0) * i) / n
              const y = s.fn(x)
              ctx.lineTo(sx(x), sy(isFinite(y) ? y : 0))
            }
            ctx.lineTo(sx(x1), sy(0))
            ctx.closePath()
            ctx.fill()
          }
        } else if (s.x && s.y) {
          const N = Math.min(s.x.length, s.y.length)
          if (kind === 'line' || kind === 'step') {
            ctx.beginPath()
            for (let i = 0; i < N; i++) {
              const X = sx(s.x[i])
              const Y = sy(s.y[i])
              if (i === 0) ctx.moveTo(X, Y)
              else if (kind === 'step') {
                ctx.lineTo(X, sy(s.y[i - 1]))
                ctx.lineTo(X, Y)
              } else ctx.lineTo(X, Y)
            }
            ctx.stroke()
            if (s.fill) {
              ctx.globalAlpha = s.fill
              ctx.beginPath()
              ctx.moveTo(sx(s.x[0]), sy(0))
              for (let i = 0; i < N; i++) ctx.lineTo(sx(s.x[i]), sy(s.y[i]))
              ctx.lineTo(sx(s.x[N - 1]), sy(0))
              ctx.closePath()
              ctx.fill()
            }
          } else if (kind === 'stem') {
            ctx.setLineDash([])
            for (let i = 0; i < N; i++) {
              const X = sx(s.x[i])
              ctx.beginPath()
              ctx.moveTo(X, sy(0))
              ctx.lineTo(X, sy(s.y[i]))
              ctx.stroke()
              ctx.beginPath()
              ctx.arc(X, sy(s.y[i]), s.radius ?? 3.5, 0, 2 * Math.PI)
              ctx.fill()
            }
          } else if (kind === 'points') {
            for (let i = 0; i < N; i++) {
              ctx.beginPath()
              ctx.arc(sx(s.x[i]), sy(s.y[i]), s.radius ?? 3, 0, 2 * Math.PI)
              ctx.fill()
            }
          } else if (kind === 'bar') {
            const bw = s.barWidth ?? (N > 1 ? Math.abs(s.x[1] - s.x[0]) * 0.8 : 1)
            ctx.globalAlpha = (s.alpha ?? 1) * 0.85
            for (let i = 0; i < N; i++) {
              const X0 = sx(s.x[i] - bw / 2)
              const X1 = sx(s.x[i] + bw / 2)
              const Y = sy(s.y[i])
              const Z = sy(Math.max(y0, Math.min(0, y1)))
              ctx.fillRect(X0, Math.min(Y, Z), Math.max(1, X1 - X0), Math.abs(Z - Y))
            }
          }
        }
        ctx.globalAlpha = 1
        ctx.setLineDash([])
      }

      const drawLine = (l: Line, vertical: boolean) => {
        ctx.strokeStyle = resolveColor(p, l.color ?? 'muted')
        ctx.setLineDash(l.dash ?? [5, 4])
        ctx.lineWidth = 1.5
        ctx.beginPath()
        if (vertical) {
          ctx.moveTo(sx(l.at), PAD.t)
          ctx.lineTo(sx(l.at), PAD.t + ih)
        } else {
          ctx.moveTo(PAD.l, sy(l.at))
          ctx.lineTo(PAD.l + iw, sy(l.at))
        }
        ctx.stroke()
        ctx.setLineDash([])
        if (l.label) {
          ctx.fillStyle = resolveColor(p, l.color ?? 'muted')
          ctx.font = '11px ui-sans-serif, system-ui, sans-serif'
          ctx.textAlign = 'left'
          ctx.textBaseline = 'top'
          if (vertical) ctx.fillText(l.label, sx(l.at) + 4, PAD.t + 4)
          else ctx.fillText(l.label, PAD.l + 6, sy(l.at) + 3)
        }
      }
      vlines?.forEach((l) => drawLine(l, true))
      hlines?.forEach((l) => drawLine(l, false))

      for (const m of markers ?? []) {
        const c = resolveColor(p, m.color)
        ctx.fillStyle = c
        ctx.strokeStyle = p.bg
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(sx(m.x), sy(m.y), m.r ?? 5, 0, 2 * Math.PI)
        ctx.fill()
        ctx.stroke()
        if (m.label) {
          ctx.font = '12px ui-sans-serif, system-ui, sans-serif'
          ctx.textAlign = 'left'
          ctx.textBaseline = 'bottom'
          ctx.fillStyle = c
          ctx.fillText(m.label, sx(m.x) + 8, sy(m.y) - 4)
        }
      }
      overlay?.(ctx, sx, sy, p, view)
      ctx.restore()
    },
    [view, series, p, xTicks, yTicks, xLabel, yLabel, xFormat, yFormat, vlines, hlines, markers, bands, overlay],
  )

  const { canvasRef, size } = useCanvas(draw, [draw])

  // ---- interaction -------------------------------------------------------
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const dragStart = useRef<{ x: number; y: number; view: View; dist?: number } | null>(null)

  const toData = useCallback(
    (clientX: number, clientY: number) => {
      const c = canvasRef.current
      if (!c) return { x: 0, y: 0 }
      const r = c.getBoundingClientRect()
      const iw = r.width - PAD.l - PAD.r
      const ih = r.height - PAD.t - PAD.b
      return {
        x: view.x0 + ((clientX - r.left - PAD.l) / iw) * (view.x1 - view.x0),
        y: view.y1 - ((clientY - r.top - PAD.t) / ih) * (view.y1 - view.y0),
      }
    },
    [view, canvasRef],
  )

  const zoomAt = useCallback(
    (factor: number, cx?: number, cy?: number) => {
      if (zoom === 'none') return
      setZoomed(true)
      setView((v) => {
        const mx = cx ?? (v.x0 + v.x1) / 2
        const my = cy ?? (v.y0 + v.y1) / 2
        const nv = { ...v, x0: mx + (v.x0 - mx) * factor, x1: mx + (v.x1 - mx) * factor }
        if (zoom === 'xy') {
          nv.y0 = my + (v.y0 - my) * factor
          nv.y1 = my + (v.y1 - my) * factor
        }
        return nv
      })
    },
    [zoom],
  )

  const reset = useCallback(() => {
    setZoomed(false)
    setView({ x0: xDomain[0], x1: xDomain[1], y0: yDomain[0], y1: yDomain[1] })
  }, [xDomain, yDomain])

  useEffect(() => {
    const c = canvasRef.current
    if (!c || zoom === 'none') return
    const onWheel = (e: WheelEvent) => {
      // Only zoom with ⌘/Ctrl (also what trackpad pinch sends) so normal scrolling still scrolls the page.
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const d = toData(e.clientX, e.clientY)
      zoomAt(Math.exp(e.deltaY * 0.01), d.x, d.y)
    }
    c.addEventListener('wheel', onWheel, { passive: false })
    return () => c.removeEventListener('wheel', onWheel)
  }, [canvasRef, toData, zoomAt, zoom])

  const onPointerDown = (e: React.PointerEvent) => {
    ;(e.target as Element).setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (onDrag) {
      const d = toData(e.clientX, e.clientY)
      onDrag(d.x, d.y, 'start')
      return
    }
    if (zoom === 'none') return
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      dragStart.current = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, view, dist: Math.hypot(a.x - b.x, a.y - b.y) }
    } else dragStart.current = { x: e.clientX, y: e.clientY, view }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (onDrag) {
      const d = toData(e.clientX, e.clientY)
      onDrag(d.x, d.y, 'move')
      return
    }
    const s = dragStart.current
    const c = canvasRef.current
    if (!s || !c || zoom === 'none') return
    const r = c.getBoundingClientRect()
    const iw = r.width - PAD.l - PAD.r
    const ih = r.height - PAD.t - PAD.b
    if (pointers.current.size === 2 && s.dist) {
      const [a, b] = [...pointers.current.values()]
      const factor = s.dist / Math.max(10, Math.hypot(a.x - b.x, a.y - b.y))
      const cx = s.view.x0 + ((s.x - r.left - PAD.l) / iw) * (s.view.x1 - s.view.x0)
      const cy = s.view.y1 - ((s.y - r.top - PAD.t) / ih) * (s.view.y1 - s.view.y0)
      setZoomed(true)
      setView({
        x0: cx + (s.view.x0 - cx) * factor,
        x1: cx + (s.view.x1 - cx) * factor,
        y0: zoom === 'xy' ? cy + (s.view.y0 - cy) * factor : s.view.y0,
        y1: zoom === 'xy' ? cy + (s.view.y1 - cy) * factor : s.view.y1,
      })
      return
    }
    const dx = ((e.clientX - s.x) / iw) * (s.view.x1 - s.view.x0)
    const dy = ((e.clientY - s.y) / ih) * (s.view.y1 - s.view.y0)
    if (Math.abs(e.clientX - s.x) + Math.abs(e.clientY - s.y) < 2) return
    setZoomed(true)
    setView({
      x0: s.view.x0 - dx,
      x1: s.view.x1 - dx,
      y0: zoom === 'xy' ? s.view.y0 + dy : s.view.y0,
      y1: zoom === 'xy' ? s.view.y1 + dy : s.view.y1,
    })
  }

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId)
    if (onDrag) {
      const d = toData(e.clientX, e.clientY)
      onDrag(d.x, d.y, 'end')
    }
    dragStart.current = null
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (zoom === 'none') return
    const panX = (view.x1 - view.x0) * 0.1
    const panY = (view.y1 - view.y0) * 0.1
    const keys: Record<string, () => void> = {
      '+': () => zoomAt(0.8),
      '=': () => zoomAt(0.8),
      '-': () => zoomAt(1.25),
      '0': reset,
      ArrowLeft: () => (setZoomed(true), setView((v) => ({ ...v, x0: v.x0 - panX, x1: v.x1 - panX }))),
      ArrowRight: () => (setZoomed(true), setView((v) => ({ ...v, x0: v.x0 + panX, x1: v.x1 + panX }))),
      ArrowUp: () => zoom === 'xy' && (setZoomed(true), setView((v) => ({ ...v, y0: v.y0 + panY, y1: v.y1 + panY }))),
      ArrowDown: () => zoom === 'xy' && (setZoomed(true), setView((v) => ({ ...v, y0: v.y0 - panY, y1: v.y1 - panY }))),
    }
    const fn = keys[e.key]
    if (fn) {
      e.preventDefault()
      fn()
    }
  }

  const interactive = zoom !== 'none'
  const cursor = onDrag ? 'cursor-crosshair' : interactive ? 'cursor-grab active:cursor-grabbing' : ''
  const touch = useMemo(() => (onDrag || interactive ? 'none' : 'pan-y'), [onDrag, interactive])

  return (
    <div className={`group relative ${className}`} style={{ height }}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={ariaLabel}
        tabIndex={interactive ? 0 : -1}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={interactive && !onDrag ? reset : undefined}
        className={`block h-full w-full rounded-lg ${cursor}`}
        style={{ touchAction: touch }}
      />
      {interactive && size.w > 0 && (
        <div className="absolute right-2 top-2 flex gap-1 opacity-60 transition group-hover:opacity-100 group-focus-within:opacity-100">
          <button type="button" aria-label="Zoom in" title="Zoom in (+)" onClick={() => zoomAt(0.75)} className="rounded-md border border-line bg-surface/90 p-1 text-muted hover:text-ink"><Plus size={13} /></button>
          <button type="button" aria-label="Zoom out" title="Zoom out (−)" onClick={() => zoomAt(1.33)} className="rounded-md border border-line bg-surface/90 p-1 text-muted hover:text-ink"><Minus size={13} /></button>
          {zoomed && <button type="button" aria-label="Reset view" title="Reset view (0 or double-click)" onClick={reset} className="rounded-md border border-line bg-surface/90 p-1 text-muted hover:text-ink"><Maximize2 size={13} /></button>}
        </div>
      )}
      {children}
    </div>
  )
}
