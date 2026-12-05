import { useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Readout } from '../../components/ui/controls'
import { TeX } from '../../components/ui/TeX'
import { Canvas, makePlane, drawGrid, arrow, dot, label, fmt } from '../common'
import { add, mul, conj, abs, arg, type Complex } from '../../math/complex'

type Op = 'single' | 'add' | 'multiply' | 'conjugate'

const ctex = (z: Complex) => `${fmt(z.re)} ${z.im < 0 ? '-' : '+'} ${fmt(Math.abs(z.im))}i`

/** Drag complex numbers as arrows; see addition as tip-to-tail and multiplication as rotate-and-scale. */
export default function ComplexPlane({ initialOp = 'single' }: { initialOp?: Op }) {
  const [op, setOp] = useState<Op>(initialOp)
  const [z1, setZ1] = useState<Complex>({ re: 2, im: 1 })
  const [z2, setZ2] = useState<Complex>({ re: 0.5, im: 1.5 })
  const [drag, setDrag] = useState<1 | 2>(1)
  const result = op === 'add' ? add(z1, z2) : op === 'multiply' ? mul(z1, z2) : op === 'conjugate' ? conj(z1) : null
  const span = op === 'multiply' ? 5 : 3.6
  const deg = (a: number) => fmt((a * 180) / Math.PI, 0)

  return (
    <WidgetFrame
      title="The complex plane"
      subtitle="Drag the arrow tips. Real part → horizontal, imaginary part → vertical."
      actions={<Segmented size="sm" value={op} onChange={setOp} options={[{ value: 'single', label: 'One number' }, { value: 'add', label: 'Add' }, { value: 'multiply', label: 'Multiply' }, { value: 'conjugate', label: 'Conjugate' }]} />}
      footer={
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label="z₁ rectangular / polar" value={<><TeX tex={ctex(z1)} /><br /><span className="text-sm text-muted">|z₁| = {fmt(abs(z1))}, angle {deg(arg(z1))}°</span></>} color="var(--c1)" />
          {(op === 'add' || op === 'multiply') && <Readout label="z₂" value={<><TeX tex={ctex(z2)} /><br /><span className="text-sm text-muted">|z₂| = {fmt(abs(z2))}, angle {deg(arg(z2))}°</span></>} color="var(--c2)" />}
          {result && (
            <Readout
              label={op === 'add' ? 'z₁ + z₂' : op === 'multiply' ? 'z₁ · z₂' : 'conjugate z̄₁'}
              value={
                <>
                  <TeX tex={ctex(result)} />
                  <br />
                  <span className="text-sm text-muted">
                    |·| = {fmt(abs(result))}, angle {deg(arg(result))}°
                    {op === 'multiply' && ` (= ${fmt(abs(z1))}×${fmt(abs(z2))}, ${deg(arg(z1))}°+${deg(arg(z2))}°)`}
                  </span>
                </>
              }
              color="var(--c3)"
            />
          )}
        </div>
      }
    >
      <Canvas
        height={340}
        ariaLabel="Complex plane with draggable numbers"
        deps={[z1, z2, op, drag]}
        onPointer={(X, Y, phase, w, h) => {
          const pl = makePlane(w, h, span)
          const z = { re: Math.round(pl.ix(X) * 10) / 10, im: Math.round(pl.iy(Y) * 10) / 10 }
          if (phase === 'start') {
            const d1 = Math.hypot(pl.sx(z1.re) - X, pl.sy(z1.im) - Y)
            const d2 = Math.hypot(pl.sx(z2.re) - X, pl.sy(z2.im) - Y)
            const which = op === 'add' || op === 'multiply' ? (d2 < d1 ? 2 : 1) : 1
            setDrag(which)
            ;(which === 1 ? setZ1 : setZ2)(z)
          } else (drag === 1 ? setZ1 : setZ2)(z)
        }}
        draw={(ctx, w, h, p) => {
          const pl = makePlane(w, h, span)
          drawGrid(ctx, w, h, pl, p)
          label(ctx, 'Re', w - 8, pl.sy(0) - 10, p.muted, 'right')
          label(ctx, 'Im', pl.sx(0) + 8, 12, p.muted)
          const O = [pl.sx(0), pl.sy(0)] as const
          if (op === 'single') {
            ctx.setLineDash([4, 4])
            ctx.strokeStyle = p.muted
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(pl.sx(z1.re), pl.sy(0))
            ctx.lineTo(pl.sx(z1.re), pl.sy(z1.im))
            ctx.lineTo(pl.sx(0), pl.sy(z1.im))
            ctx.stroke()
            ctx.setLineDash([])
            label(ctx, `real ${fmt(z1.re, 1)}`, pl.sx(z1.re), pl.sy(0) + 14, p.c1, 'center')
            label(ctx, `imaginary ${fmt(z1.im, 1)}`, pl.sx(0) - 6, pl.sy(z1.im), p.c4, 'right')
          }
          if (op === 'add' && result) {
            ctx.setLineDash([5, 4])
            arrow(ctx, pl.sx(z1.re), pl.sy(z1.im), pl.sx(result.re), pl.sy(result.im), p.c2 + '99', 1.5)
            arrow(ctx, pl.sx(z2.re), pl.sy(z2.im), pl.sx(result.re), pl.sy(result.im), p.c1 + '99', 1.5)
            ctx.setLineDash([])
          }
          if (op === 'multiply') {
            ctx.strokeStyle = p.c3 + '88'
            ctx.lineWidth = 1.5
            ctx.beginPath()
            ctx.arc(O[0], O[1], 30, -arg(z1), -(arg(z1) + arg(z2)), arg(z2) > 0)
            ctx.stroke()
          }
          arrow(ctx, O[0], O[1], pl.sx(z1.re), pl.sy(z1.im), p.c1)
          dot(ctx, pl.sx(z1.re), pl.sy(z1.im), 6, p.c1, p.bg)
          label(ctx, 'z₁', pl.sx(z1.re) + 8, pl.sy(z1.im) - 10, p.c1, 'left', 13)
          if (op === 'add' || op === 'multiply') {
            arrow(ctx, O[0], O[1], pl.sx(z2.re), pl.sy(z2.im), p.c2)
            dot(ctx, pl.sx(z2.re), pl.sy(z2.im), 6, p.c2, p.bg)
            label(ctx, 'z₂', pl.sx(z2.re) + 8, pl.sy(z2.im) - 10, p.c2, 'left', 13)
          }
          if (result) {
            arrow(ctx, O[0], O[1], pl.sx(result.re), pl.sy(result.im), p.c3, 3)
            label(ctx, op === 'add' ? 'z₁+z₂' : op === 'multiply' ? 'z₁·z₂' : 'z̄₁', pl.sx(result.re) + 8, pl.sy(result.im) + 12, p.c3, 'left', 13)
          }
        }}
      />
    </WidgetFrame>
  )
}
