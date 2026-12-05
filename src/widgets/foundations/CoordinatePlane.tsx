import { useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Toggle } from '../../components/ui/controls'
import { Canvas, makePlane, drawGrid, dot, label, arrow, fmt } from '../common'

const TABLE = [-3, -2, -1, 0, 1, 2, 3].map((x) => ({ x, y: (x * x) / 2 - 1 }))

export default function CoordinatePlane() {
  const [pt, setPt] = useState({ x: 2, y: 1.5 })
  const [polar, setPolar] = useState(false)
  const [plotted, setPlotted] = useState(0)
  const r = Math.hypot(pt.x, pt.y)
  const th = Math.atan2(pt.y, pt.x)
  const quadrant = pt.x === 0 || pt.y === 0 ? 'on an axis' : pt.x > 0 ? (pt.y > 0 ? 'Quadrant I' : 'Quadrant IV') : pt.y > 0 ? 'Quadrant II' : 'Quadrant III'

  return (
    <WidgetFrame
      title="The Cartesian plane"
      subtitle="Drag the point. Every position is a pair of numbers (x, y)."
      actions={<Toggle label="Polar view" checked={polar} onChange={setPolar} />}
      footer={
        <div className="flex flex-wrap items-center gap-3">
          <span>Plot <span className="font-mono text-ink">y = x²/2 − 1</span> point by point:</span>
          <Button onClick={() => setPlotted((p) => Math.min(TABLE.length, p + 1))} disabled={plotted >= TABLE.length}>Plot next point</Button>
          <Button variant="ghost" onClick={() => setPlotted(0)}>Clear</Button>
          <span className="font-mono text-xs">{TABLE.slice(0, plotted).map((t) => `(${t.x}, ${t.y})`).join('  ')}</span>
        </div>
      }
    >
      <Canvas
        height={320}
        ariaLabel={`Point at x ${fmt(pt.x)}, y ${fmt(pt.y)}`}
        deps={[pt, polar, plotted]}
        onPointer={(X, Y, _ph, w, h) => {
          const pl = makePlane(w, h, 4.4)
          setPt({ x: Math.round(pl.ix(X) * 2) / 2, y: Math.round(pl.iy(Y) * 2) / 2 })
        }}
        draw={(ctx, w, h, p) => {
          const pl = makePlane(w, h, 4.4)
          drawGrid(ctx, w, h, pl, p)
          if (polar) {
            ctx.strokeStyle = p.grid
            for (let k = 1; k <= 6; k++) {
              ctx.beginPath()
              ctx.arc(pl.sx(0), pl.sy(0), k * pl.unit, 0, 2 * Math.PI)
              ctx.stroke()
            }
            ctx.strokeStyle = p.c2
            ctx.beginPath()
            ctx.arc(pl.sx(0), pl.sy(0), 26, 0, -th, th > 0)
            ctx.stroke()
            label(ctx, `θ = ${fmt((th * 180) / Math.PI, 0)}°`, pl.sx(0) + 30, pl.sy(0) - 14, p.c2)
            arrow(ctx, pl.sx(0), pl.sy(0), pl.sx(pt.x), pl.sy(pt.y), p.c2, 2)
            label(ctx, `r = ${fmt(r)}`, pl.sx(pt.x / 2) - 8, pl.sy(pt.y / 2) - 10, p.c2, 'right')
          } else {
            ctx.setLineDash([4, 4])
            ctx.strokeStyle = p.c1
            ctx.beginPath()
            ctx.moveTo(pl.sx(pt.x), pl.sy(0))
            ctx.lineTo(pl.sx(pt.x), pl.sy(pt.y))
            ctx.lineTo(pl.sx(0), pl.sy(pt.y))
            ctx.stroke()
            ctx.setLineDash([])
            label(ctx, `x = ${fmt(pt.x, 1)}`, pl.sx(pt.x), pl.sy(0) + (pt.y >= 0 ? 16 : -16), p.c1, 'center')
            label(ctx, `y = ${fmt(pt.y, 1)}`, pl.sx(0) + (pt.x >= 0 ? -6 : 6), pl.sy(pt.y), p.c1, pt.x >= 0 ? 'right' : 'left')
          }
          if (plotted > 1) {
            ctx.strokeStyle = p.c3
            ctx.lineWidth = 2
            ctx.beginPath()
            const last = TABLE[plotted - 1].x
            for (let x = -3; x <= last; x += 0.05) {
              const y = (x * x) / 2 - 1
              if (x === -3) ctx.moveTo(pl.sx(x), pl.sy(y))
              else ctx.lineTo(pl.sx(x), pl.sy(y))
            }
            ctx.stroke()
          }
          TABLE.slice(0, plotted).forEach((t) => dot(ctx, pl.sx(t.x), pl.sy(t.y), 4.5, p.c3))
          dot(ctx, pl.sx(pt.x), pl.sy(pt.y), 7, p.accent, p.bg)
          label(ctx, `(${fmt(pt.x, 1)}, ${fmt(pt.y, 1)})`, pl.sx(pt.x) + 10, pl.sy(pt.y) - 12, p.text, 'left', 13)
        }}
      />
      <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted">
        <span>{quadrant}</span>
        <span>distance from origin <span className="font-mono text-ink">r = √(x² + y²) = {fmt(r)}</span></span>
        <span>angle <span className="font-mono text-ink">θ = {fmt(th, 3)} rad</span></span>
      </div>
    </WidgetFrame>
  )
}
