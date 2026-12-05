import { useRef, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { PlayPause, Toggle, Readout } from '../../components/ui/controls'
import { Canvas, dot, label, fmt } from '../common'
import { useAnimationClock, prefersReducedMotion } from '../../hooks/useAnimation'

/**
 * A point rotating on the unit circle. Its height traces sin θ and its horizontal position traces cos θ.
 * Optional tangent line (tan θ = sin θ / cos θ) for the tangent lesson.
 */
export default function UnitCircle({ showTangent = false }: { showTangent?: boolean }) {
  const [playing, setPlaying] = useState(!prefersReducedMotion())
  const [manual, setManual] = useState(0.8)
  const [tangent, setTangent] = useState(showTangent)
  const ref = useRef<HTMLDivElement>(null)
  const { t, reset } = useAnimationClock(playing, ref, 0.8)
  const theta = playing ? (manual + t) % (2 * Math.PI) : manual
  const tanV = Math.tan(theta)

  return (
    <WidgetFrame
      title="The unit circle draws sine and cosine"
      subtitle="Drag on the circle or press play"
      actions={
        <>
          <Toggle label="Show tangent" checked={tangent} onChange={setTangent} />
          <PlayPause playing={playing} onToggle={() => { setManual(theta); reset(); setPlaying(!playing) }} />
        </>
      }
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="θ" value={`${fmt(theta)} rad (${fmt((theta * 180) / Math.PI, 0)}°)`} />
          <Readout label="cos θ (x)" value={fmt(Math.cos(theta), 3)} color="var(--c1)" />
          <Readout label="sin θ (y)" value={fmt(Math.sin(theta), 3)} color="var(--c4)" />
          <Readout label="tan θ" value={Math.abs(Math.cos(theta)) < 1e-3 ? 'undefined' : fmt(tanV, 3)} color="var(--c3)" />
        </div>
      }
    >
      <div ref={ref}>
        <Canvas
          height={330}
          ariaLabel={`Unit circle at angle ${fmt(theta)} radians`}
          deps={[theta, tangent]}
          onPointer={(X, Y, _ph, w, h) => {
            const R = Math.min(h * 0.36, w * 0.17)
            const cx = R + 24
            const cy = h / 2
            let a = Math.atan2(cy - Y, X - cx)
            if (a < 0) a += 2 * Math.PI
            setPlaying(false)
            reset()
            setManual(a)
          }}
          draw={(ctx, w, h, p) => {
            const R = Math.min(h * 0.36, w * 0.17)
            const cx = R + 24
            const cy = h / 2
            const px = cx + R * Math.cos(theta)
            const py = cy - R * Math.sin(theta)
            // axes and circle
            ctx.strokeStyle = p.axis
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(cx - R - 14, cy)
            ctx.lineTo(w - 8, cy)
            ctx.moveTo(cx, cy - R - 14)
            ctx.lineTo(cx, cy + R + 14)
            ctx.stroke()
            ctx.strokeStyle = p.border
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.arc(cx, cy, R, 0, 2 * Math.PI)
            ctx.stroke()
            // angle arc
            ctx.strokeStyle = p.c2
            ctx.beginPath()
            ctx.arc(cx, cy, R * 0.25, 0, -theta, true)
            ctx.stroke()
            // projections
            ctx.lineWidth = 3
            ctx.strokeStyle = p.c1
            ctx.beginPath()
            ctx.moveTo(cx, cy)
            ctx.lineTo(px, cy)
            ctx.stroke()
            ctx.strokeStyle = p.c4
            ctx.beginPath()
            ctx.moveTo(px, cy)
            ctx.lineTo(px, py)
            ctx.stroke()
            ctx.strokeStyle = p.text
            ctx.lineWidth = 1.5
            ctx.beginPath()
            ctx.moveTo(cx, cy)
            ctx.lineTo(px, py)
            ctx.stroke()
            if (tangent && Math.abs(Math.cos(theta)) > 0.05) {
              // tangent segment on the line x = 1
              const ty = cy - R * tanV
              ctx.strokeStyle = p.c3
              ctx.lineWidth = 3
              ctx.beginPath()
              ctx.moveTo(cx + R, cy)
              ctx.lineTo(cx + R, ty)
              ctx.stroke()
              ctx.setLineDash([4, 4])
              ctx.lineWidth = 1.2
              ctx.beginPath()
              ctx.moveTo(cx, cy)
              ctx.lineTo(cx + R, ty)
              ctx.stroke()
              ctx.setLineDash([])
              label(ctx, 'tan θ', cx + R + 6, (cy + ty) / 2, p.c3)
            }
            // graph area
            const gx0 = cx + R + 50
            const gw = w - gx0 - 12
            const scaleX = gw / (2 * Math.PI)
            ctx.strokeStyle = p.grid
            ctx.lineWidth = 1
            for (let k = 0; k <= 4; k++) {
              const X = gx0 + (k * Math.PI * scaleX) / 2
              ctx.beginPath()
              ctx.moveTo(X, cy - R)
              ctx.lineTo(X, cy + R)
              ctx.stroke()
              label(ctx, ['0', 'π/2', 'π', '3π/2', '2π'][k], X, cy + R + 12, p.muted, 'center', 11)
            }
            const curve = (fn: (a: number) => number, color: string, upto: number) => {
              ctx.strokeStyle = color
              ctx.lineWidth = 2.5
              ctx.beginPath()
              for (let a = 0; a <= upto; a += 0.02) {
                const X = gx0 + a * scaleX
                const Y = cy - R * fn(a)
                if (a === 0) ctx.moveTo(X, Y)
                else ctx.lineTo(X, Y)
              }
              ctx.stroke()
            }
            ctx.globalAlpha = 0.25
            curve(Math.sin, p.c4, 2 * Math.PI)
            curve(Math.cos, p.c1, 2 * Math.PI)
            ctx.globalAlpha = 1
            curve(Math.sin, p.c4, theta)
            curve(Math.cos, p.c1, theta)
            if (tangent) {
              ctx.strokeStyle = p.c3
              ctx.lineWidth = 1.5
              ctx.globalAlpha = 0.7
              ctx.beginPath()
              let started = false
              for (let a = 0; a <= 2 * Math.PI; a += 0.01) {
                const v = Math.tan(a)
                if (Math.abs(v) > 3) { started = false; continue }
                const X = gx0 + a * scaleX
                const Y = cy - R * v * 0.5
                if (!started) { ctx.moveTo(X, Y); started = true } else ctx.lineTo(X, Y)
              }
              ctx.stroke()
              ctx.globalAlpha = 1
            }
            // connector from the point to the sine curve
            const gX = gx0 + theta * scaleX
            ctx.setLineDash([3, 4])
            ctx.strokeStyle = p.c4
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(px, py)
            ctx.lineTo(gX, py)
            ctx.stroke()
            ctx.setLineDash([])
            dot(ctx, gX, py, 5, p.c4)
            dot(ctx, gX, cy - R * Math.cos(theta), 5, p.c1)
            dot(ctx, px, py, 7, p.accent, p.bg)
            label(ctx, 'sin θ', gx0 + gw - 4, cy - R - 2, p.c4, 'right', 12)
            label(ctx, 'cos θ', gx0 + gw - 4, cy - R + 14, p.c1, 'right', 12)
            if (tangent) label(ctx, 'tan θ (half scale)', gx0 + gw - 4, cy - R + 30, p.c3, 'right', 11)
          }}
        />
      </div>
    </WidgetFrame>
  )
}
