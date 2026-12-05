import { useEffect, useRef, useState } from 'react'
import { animate } from 'motion'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Slider } from '../../components/ui/controls'
import { Canvas, label } from '../common'

const COMPS = [
  { f: 1, a: 1, color: 'c1' },
  { f: 2, a: 0.55, color: 'c2' },
  { f: 3, a: 0.35, color: 'c3' },
  { f: 5, a: 0.25, color: 'c4' },
]

/**
 * The same signal seen from two sides. Components are laid out along a depth axis (frequency).
 * Front view: everything overlaps → time domain. Side view: each wave collapses to a spike → frequency domain.
 */
export default function TimeFreqView() {
  const [angle, setAngle] = useState(0.35)
  const anim = useRef<{ stop(): void } | null>(null)
  useEffect(() => () => anim.current?.stop(), [])
  const go = (to: number) => {
    anim.current?.stop()
    anim.current = animate(angle, to, { duration: 1.6, ease: [0.4, 0, 0.2, 1], onUpdate: setAngle })
  }
  const a = angle * (Math.PI / 2)
  return (
    <WidgetFrame
      title="Rotate the signal: time domain ⇄ frequency domain"
      actions={
        <>
          <Button onClick={() => go(0)}>Time view</Button>
          <Button onClick={() => go(0.35)}>3-D view</Button>
          <Button onClick={() => go(1)} variant="primary">Frequency view</Button>
        </>
      }
      controls={<Slider label="Viewing angle" value={angle} min={0} max={1} step={0.005} onChange={setAngle} format={(v) => `${Math.round(v * 90)}°`} />}
      footer="Each coloured wave sits at a different depth according to its frequency. From the front they overlap, and you only see the white sum. From the side, each wave is a single bar whose height is its amplitude. That side view is the spectrum."
    >
      <Canvas
        height={330}
        ariaLabel="A signal rotated between time and frequency views"
        deps={[angle]}
        draw={(ctx, w, h, p) => {
          const pal = p as unknown as Record<string, string>
          const elev = 0.45 * Math.sin(2 * a) // oblique look only in between
          const T = 2 // seconds of time axis
          const F = 6 // frequency axis length
          const scaleX = (w * 0.8) / (T * Math.cos(a) + (F / 3) * Math.sin(a))
          const ox = w * 0.1
          const oy = h * 0.62
          const ampPx = h * 0.2
          const proj = (t: number, f: number, y: number) => {
            const fz = f / 3 // depth units
            const X = ox + (t * Math.cos(a) + fz * Math.sin(a)) * scaleX
            const depth = -t * Math.sin(a) + fz * Math.cos(a)
            const Y = oy - y * ampPx - depth * elev * scaleX * 0.6
            return [X, Y] as const
          }
          // axes
          ctx.strokeStyle = p.axis
          ctx.lineWidth = 1
          let [x0, y0] = proj(0, 0, 0)
          let [x1, y1] = proj(T, 0, 0)
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()
          if (a < 1.2) label(ctx, 'time →', x1, y1 + 14, p.muted, 'right', 11)
          ;[x1, y1] = proj(0, F, 0)
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()
          if (a > 0.3) label(ctx, 'frequency →', x1, y1 + 14, p.muted, 'right', 11)
          // components back to front
          const sorted = [...COMPS].sort((u, v) => v.f - u.f)
          for (const c of sorted) {
            ctx.strokeStyle = pal[c.color]
            ctx.lineWidth = 2
            ctx.globalAlpha = 0.5 + 0.5 * angle
            ctx.beginPath()
            for (let i = 0; i <= 300; i++) {
              const t = (i / 300) * T
              const [X, Y] = proj(t, c.f, c.a * Math.sin(2 * Math.PI * c.f * t))
              if (i === 0) ctx.moveTo(X, Y)
              else ctx.lineTo(X, Y)
            }
            ctx.stroke()
            ctx.globalAlpha = 1
            if (angle > 0.85) {
              const [X, Y] = proj(0, c.f, c.a)
              const [, Y0] = proj(0, c.f, 0)
              ctx.fillStyle = pal[c.color]
              ctx.globalAlpha = (angle - 0.85) / 0.15
              ctx.fillRect(X - 5, Y, 10, Y0 - Y)
              label(ctx, `${c.f} Hz`, X, Y0 + 14, pal[c.color], 'center', 11)
              ctx.globalAlpha = 1
            }
          }
          // the sum, drawn at frequency 0 (front), fading as we rotate away
          ctx.globalAlpha = Math.max(0, 1 - angle * 1.6)
          ctx.strokeStyle = p.text
          ctx.lineWidth = 3
          ctx.beginPath()
          for (let i = 0; i <= 400; i++) {
            const t = (i / 400) * T
            const y = COMPS.reduce((s, c) => s + c.a * Math.sin(2 * Math.PI * c.f * t), 0)
            ;[x0, y0] = proj(t, -0.6, y)
            if (i === 0) ctx.moveTo(x0, y0)
            else ctx.lineTo(x0, y0)
          }
          ctx.stroke()
          ctx.globalAlpha = 1
          label(ctx, angle < 0.15 ? 'TIME DOMAIN: the sum is all you see' : angle > 0.85 ? 'FREQUENCY DOMAIN: one bar per wave' : '', w / 2, 16, p.text, 'center', 13)
        }}
      />
    </WidgetFrame>
  )
}
