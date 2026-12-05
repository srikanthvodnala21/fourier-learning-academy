import { useEffect, useRef } from 'react'
import { usePalette } from '../hooks/useTheme'
import { prefersReducedMotion } from '../hooks/useAnimation'

/**
 * Decorative but honest: four spinning arrows (the first odd harmonics of a square wave, sizes 4/(πn))
 * whose tip traces the Fourier partial sum on the right.
 */
export function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  const p = usePalette()
  useEffect(() => {
    const c = ref.current
    if (!c) return
    let raf = 0
    let t = prefersReducedMotion() ? 1.1 : 0
    const trail: number[] = []
    let last = performance.now()
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(c)
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (visible && !prefersReducedMotion()) t += dt * 0.9
      const w = c.clientWidth
      const h = c.clientHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      if (c.width !== Math.round(w * dpr)) {
        c.width = Math.round(w * dpr)
        c.height = Math.round(h * dpr)
      }
      const ctx = c.getContext('2d')!
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const R = Math.min(h * 0.24, w * 0.14)
      const cx = R * 1.75
      const cy = h / 2
      let x = cx
      let y = cy
      const cols = [p.accent, p.accent2, p.c4, p.c3]
      ;[1, 3, 5, 7].forEach((n, i) => {
        const r = (R * 4) / (Math.PI * n)
        ctx.strokeStyle = cols[i]
        ctx.globalAlpha = 0.25
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(x, y, r, 0, 2 * Math.PI)
        ctx.stroke()
        ctx.globalAlpha = 1
        const nx = x + r * Math.cos(n * t * 2)
        const ny = y - r * Math.sin(n * t * 2)
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(nx, ny)
        ctx.stroke()
        x = nx
        y = ny
      })
      trail.unshift(y)
      const gx = cx + R * 2.2
      const STEP = 0.8 // px of trail per frame, so more than one full period fits in the panel
      const maxLen = Math.max(10, Math.floor((w - gx) / STEP))
      if (trail.length > maxLen) trail.length = maxLen
      ctx.strokeStyle = p.border
      ctx.setLineDash([3, 5])
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(gx, y)
      ctx.stroke()
      ctx.setLineDash([])
      const g = ctx.createLinearGradient(gx, 0, w, 0)
      g.addColorStop(0, p.accent2)
      g.addColorStop(1, p.accent + '00')
      ctx.strokeStyle = g
      ctx.lineWidth = 2.5
      ctx.beginPath()
      trail.forEach((v, i) => (i ? ctx.lineTo(gx + i * STEP, v) : ctx.moveTo(gx, v)))
      ctx.stroke()
      ctx.fillStyle = p.accent2
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, 2 * Math.PI)
      ctx.fill()
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [p])
  return <canvas ref={ref} className="h-full w-full" aria-hidden="true" />
}
