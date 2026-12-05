import { useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Readout, Toggle } from '../../components/ui/controls'
import { TeX } from '../../components/ui/TeX'
import { Canvas, makePlane, drawGrid, arrow, label, dot, fmt } from '../common'

/** Drag two vectors: components, lengths, the angle between them, the dot product and the projection. */
export default function VectorDot() {
  const [a, setA] = useState({ x: 3, y: 1 })
  const [b, setB] = useState({ x: 1, y: 2.5 })
  const [which, setWhich] = useState<'a' | 'b'>('a')
  const [proj, setProj] = useState(true)
  const d = a.x * b.x + a.y * b.y
  const la = Math.hypot(a.x, a.y)
  const lb = Math.hypot(b.x, b.y)
  const cos = la && lb ? d / (la * lb) : 0
  const ang = (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI
  const perp = Math.abs(d) < 0.05
  const k = la ? d / (la * la) : 0
  return (
    <WidgetFrame
      title="Vectors and the dot product"
      subtitle="Drag either arrow tip. Make them perpendicular and the dot product becomes 0."
      actions={<Toggle label="Show projection of b onto a" checked={proj} onChange={setProj} />}
      footer={
        <div className="space-y-2">
          <TeX block tex={`\\mathbf a\\cdot\\mathbf b = a_x b_x + a_y b_y = (${fmt(a.x, 1)})(${fmt(b.x, 1)}) + (${fmt(a.y, 1)})(${fmt(b.y, 1)}) = ${fmt(d)}`} />
          <TeX block tex={`\\mathbf a\\cdot\\mathbf b = |\\mathbf a|\\,|\\mathbf b|\\cos\\theta = ${fmt(la)}\\times${fmt(lb)}\\times\\cos(${fmt(ang, 1)}^\\circ) = ${fmt(la * lb * cos)}`} />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Readout label="|a|" value={fmt(la)} color="var(--c1)" />
            <Readout label="|b|" value={fmt(lb)} color="var(--c2)" />
            <Readout label="angle θ" value={`${fmt(ang, 1)}°`} />
            <Readout label="a · b" value={perp ? '0 ⟂ orthogonal' : fmt(d)} color={perp ? 'var(--good)' : 'var(--c3)'} />
          </div>
        </div>
      }
    >
      <Canvas
        height={320}
        ariaLabel="Two draggable vectors"
        deps={[a, b, proj, which]}
        onPointer={(X, Y, phase, w, h) => {
          const pl = makePlane(w, h, 4)
          const v = { x: Math.round(pl.ix(X) * 4) / 4, y: Math.round(pl.iy(Y) * 4) / 4 }
          if (phase === 'start') {
            const da = Math.hypot(pl.sx(a.x) - X, pl.sy(a.y) - Y)
            const db = Math.hypot(pl.sx(b.x) - X, pl.sy(b.y) - Y)
            const wh = da <= db ? 'a' : 'b'
            setWhich(wh)
            ;(wh === 'a' ? setA : setB)(v)
          } else (which === 'a' ? setA : setB)(v)
        }}
        draw={(ctx, w, h, p) => {
          const pl = makePlane(w, h, 4)
          drawGrid(ctx, w, h, pl, p)
          const O = [pl.sx(0), pl.sy(0)] as const
          if (proj && la > 0) {
            const px = k * a.x
            const py = k * a.y
            ctx.setLineDash([4, 4])
            ctx.strokeStyle = p.muted
            ctx.lineWidth = 1.2
            ctx.beginPath()
            ctx.moveTo(pl.sx(b.x), pl.sy(b.y))
            ctx.lineTo(pl.sx(px), pl.sy(py))
            ctx.stroke()
            ctx.setLineDash([])
            arrow(ctx, O[0], O[1], pl.sx(px), pl.sy(py), p.c3, 5, 10)
            label(ctx, 'projection', pl.sx(px) + 6, pl.sy(py) + 14, p.c3)
          }
          arrow(ctx, O[0], O[1], pl.sx(a.x), pl.sy(a.y), p.c1, 3)
          arrow(ctx, O[0], O[1], pl.sx(b.x), pl.sy(b.y), p.c2, 3)
          dot(ctx, pl.sx(a.x), pl.sy(a.y), 6, p.c1, p.bg)
          dot(ctx, pl.sx(b.x), pl.sy(b.y), 6, p.c2, p.bg)
          label(ctx, `a = (${fmt(a.x, 2)}, ${fmt(a.y, 2)})`, pl.sx(a.x) + 8, pl.sy(a.y) - 10, p.c1, 'left', 13)
          label(ctx, `b = (${fmt(b.x, 2)}, ${fmt(b.y, 2)})`, pl.sx(b.x) + 8, pl.sy(b.y) - 10, p.c2, 'left', 13)
          if (perp) label(ctx, '90° ⟂', O[0] + 10, O[1] + 18, p.good, 'left', 13)
        }}
      />
    </WidgetFrame>
  )
}
