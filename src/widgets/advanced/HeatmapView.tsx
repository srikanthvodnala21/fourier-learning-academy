import { useEffect, useRef } from 'react'
import { heat } from '../common'
import { usePalette } from '../../hooks/useTheme'

/**
 * Draws a time–frequency heat map. `rows[t][f]` are values in dB (or any scale); `range` is mapped to colour.
 * Low frequencies at the bottom. Includes simple axes.
 */
export function HeatmapView({
  columns, range, duration, fMax, fMin = 0, height = 240, ariaLabel, yTicks, logY = false, markers,
}: {
  columns: ArrayLike<number>[]
  range: [number, number]
  duration: number
  fMax: number
  fMin?: number
  height?: number
  ariaLabel: string
  yTicks?: number[]
  logY?: boolean
  markers?: { t?: number; f?: number; color: string }[]
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const p = usePalette()
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || columns.length === 0) return
    const draw = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      const ctx = canvas.getContext('2d')!
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const L = 46
      const B = 22
      const iw = Math.max(1, w - L - 8)
      const ih = Math.max(1, h - B - 6)
      // render the raw grid into an offscreen image, then scale
      const nT = columns.length
      const nF = columns[0].length
      const img = new ImageData(nT, nF)
      const [lo, hi] = range
      for (let t = 0; t < nT; t++) {
        const col = columns[t]
        for (let f = 0; f < nF; f++) {
          const v = (col[f] - lo) / (hi - lo)
          const [r, g, b] = heat(v)
          const o = ((nF - 1 - f) * nT + t) * 4
          img.data[o] = r
          img.data[o + 1] = g
          img.data[o + 2] = b
          img.data[o + 3] = 255
        }
      }
      const off = document.createElement('canvas')
      off.width = nT
      off.height = nF
      off.getContext('2d')!.putImageData(img, 0, 0)
      ctx.imageSmoothingEnabled = nT < iw
      ctx.drawImage(off, L, 6, iw, ih)
      // axes
      ctx.fillStyle = p.muted
      ctx.font = '10px ui-monospace, Menlo, monospace'
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'
      const fy = (f: number) => (logY ? 6 + ih * (1 - Math.log(f / fMin) / Math.log(fMax / fMin)) : 6 + ih * (1 - (f - fMin) / (fMax - fMin)))
      const ticks = yTicks ?? [0, 0.25, 0.5, 0.75, 1].map((u) => fMin + u * (fMax - fMin))
      for (const f of ticks) ctx.fillText(f >= 1000 ? `${+(f / 1000).toFixed(1)}k` : String(Math.round(f)), L - 4, fy(f))
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      for (let k = 0; k <= 4; k++) ctx.fillText(`${+((duration * k) / 4).toFixed(2)}s`, L + (iw * k) / 4, 6 + ih + 5)
      ctx.save()
      ctx.translate(10, 6 + ih / 2)
      ctx.rotate(-Math.PI / 2)
      ctx.fillText('Hz', 0, -4)
      ctx.restore()
      for (const m of markers ?? []) {
        ctx.strokeStyle = m.color
        ctx.lineWidth = 1.5
        ctx.setLineDash([4, 3])
        ctx.beginPath()
        if (m.t !== undefined) {
          const X = L + (m.t / duration) * iw
          ctx.moveTo(X, 6)
          ctx.lineTo(X, 6 + ih)
        }
        if (m.f !== undefined) {
          ctx.moveTo(L, fy(m.f))
          ctx.lineTo(L + iw, fy(m.f))
        }
        ctx.stroke()
        ctx.setLineDash([])
      }
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [columns, range, duration, fMax, fMin, p, yTicks, logY, markers])
  return <canvas ref={ref} role="img" aria-label={ariaLabel} className="block w-full rounded-lg" style={{ height }} />
}
