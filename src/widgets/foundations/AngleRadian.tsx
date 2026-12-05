import { useRef, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { PlayPause, Slider } from '../../components/ui/controls'
import { Canvas, makePlane, label, dot, fmt } from '../common'
import { useAnimationClock } from '../../hooks/useAnimation'

/** Drag the angle; see degrees, radians and arc length. "Wrap" mode lays radius-length arcs around the circle. */
export default function AngleRadian() {
  const [theta, setTheta] = useState(1)
  const [radius, setRadius] = useState(1.5)
  const [wrap, setWrap] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { t, reset } = useAnimationClock(wrap, ref)
  const wrapped = wrap ? Math.min(2 * Math.PI, t * 0.9) : 0
  const shown = wrap ? wrapped : theta
  const arc = radius * shown

  return (
    <WidgetFrame
      title="Degrees, radians and arc length"
      subtitle="1 radian is the angle whose arc is exactly one radius long"
      actions={<PlayPause playing={wrap} onToggle={() => setWrap(!wrap)} onReset={() => { reset(); setWrap(true) }} />}
      controls={
        <>
          <Slider label="Angle θ" value={theta} min={0} max={2 * Math.PI} step={0.01} onChange={(v) => { setWrap(false); setTheta(v) }} format={(v) => `${fmt(v)} rad = ${fmt((v * 180) / Math.PI, 1)}°`} />
          <Slider label="Radius r" value={radius} min={0.6} max={2} step={0.05} onChange={setRadius} />
        </>
      }
    >
      <div ref={ref} className="grid items-center gap-4 md:grid-cols-[1.3fr_1fr]">
        <Canvas
          height={300}
          ariaLabel={`Angle of ${fmt(shown)} radians`}
          deps={[shown, radius, wrap]}
          onPointer={(X, Y, _ph, w, h) => {
            const pl = makePlane(w, h, 2.3)
            let a = Math.atan2(pl.iy(Y), pl.ix(X))
            if (a < 0) a += 2 * Math.PI
            setWrap(false)
            setTheta(a)
          }}
          draw={(ctx, w, h, p) => {
            const pl = makePlane(w, h, 2.3)
            const cx = pl.sx(0)
            const cy = pl.sy(0)
            const R = radius * pl.unit
            ctx.strokeStyle = p.border
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.arc(cx, cy, R, 0, 2 * Math.PI)
            ctx.stroke()
            // sector
            ctx.fillStyle = p.c2 + '22'
            ctx.beginPath()
            ctx.moveTo(cx, cy)
            ctx.arc(cx, cy, R, 0, -shown, true)
            ctx.closePath()
            ctx.fill()
            // arc
            ctx.strokeStyle = p.c3
            ctx.lineWidth = 5
            ctx.beginPath()
            ctx.arc(cx, cy, R, 0, -shown, true)
            ctx.stroke()
            // radian ticks
            for (let k = 1; k <= 6; k++) {
              const a = k
              if (a > shown + 1e-6) break
              const x = cx + Math.cos(a) * R
              const y = cy - Math.sin(a) * R
              dot(ctx, x, y, 4, p.c4)
              label(ctx, `${k}`, cx + Math.cos(a) * (R + 16), cy - Math.sin(a) * (R + 16), p.c4, 'center', 12)
            }
            ctx.strokeStyle = p.c1
            ctx.lineWidth = 2.5
            ctx.beginPath()
            ctx.moveTo(cx, cy)
            ctx.lineTo(cx + R, cy)
            ctx.moveTo(cx, cy)
            ctx.lineTo(cx + Math.cos(shown) * R, cy - Math.sin(shown) * R)
            ctx.stroke()
            dot(ctx, cx + Math.cos(shown) * R, cy - Math.sin(shown) * R, 7, p.accent, p.bg)
            label(ctx, 'r', cx + R / 2, cy + 12, p.c1, 'center', 13)
          }}
        />
        <div className="space-y-2 text-sm">
          <div className="rounded-xl border border-line p-3"><div className="text-xs text-muted">Degrees</div><div className="font-mono text-xl">{fmt((shown * 180) / Math.PI, 1)}°</div></div>
          <div className="rounded-xl border border-line p-3"><div className="text-xs text-muted">Radians θ = s / r</div><div className="font-mono text-xl">{fmt(shown, 3)}</div><div className="text-xs text-muted">= {fmt(shown / Math.PI, 3)} π</div></div>
          <div className="rounded-xl border border-line p-3"><div className="text-xs text-muted">Arc length s = r θ</div><div className="font-mono text-xl text-c3">{fmt(arc, 3)}</div></div>
          <p className="text-muted">Pink dots mark every 1 radian. Press play to wrap radius-length pieces around the circle: just over 6 fit, because a full turn is 2π ≈ 6.283 radians.</p>
        </div>
      </div>
    </WidgetFrame>
  )
}
