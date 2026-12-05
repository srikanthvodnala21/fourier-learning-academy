import { useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { Canvas, label, fmt } from '../common'

/**
 * Drag a pair of complex-conjugate poles.
 *  Laplace: H(s) = 1/((s−p)(s−p̄)); impulse response e^{σt}cos ωt; Fourier = H on the iω axis.
 *  Z: H(z) = 1/((1−pz⁻¹)(1−p̄z⁻¹)); impulse response rⁿcos θn; DTFT = H on the unit circle.
 */
export default function SPlane({ mode: initial = 'laplace' }: { mode?: 'laplace' | 'z' }) {
  const [mode, setMode] = useState(initial)
  const [sp, setSp] = useState({ re: -0.6, im: 4 })
  const [zp, setZp] = useState({ r: 0.9, th: 0.6 })
  const stable = mode === 'laplace' ? sp.re < 0 : zp.r < 1
  const impulse = mode === 'laplace'
    ? (t: number) => (t < 0 ? 0 : Math.exp(sp.re * t) * Math.cos(sp.im * t))
    : null
  const zImp = Array.from({ length: 40 }, (_, n) => Math.pow(zp.r, n) * Math.cos(zp.th * n))
  const lapMag = (w: number) => 1 / (Math.hypot(sp.re, w - sp.im) * Math.hypot(sp.re, w + sp.im))
  const zMag = (w: number) => {
    // |1 − p e^{−iω}| |1 − p̄ e^{−iω}|
    const a = Math.hypot(1 - zp.r * Math.cos(zp.th - w), zp.r * Math.sin(zp.th - w))
    const b = Math.hypot(1 - zp.r * Math.cos(-zp.th - w), zp.r * Math.sin(-zp.th - w))
    return 1 / (a * b)
  }
  return (
    <WidgetFrame
      title={mode === 'laplace' ? 'Laplace transform: the s-plane' : 'Z-transform: the z-plane'}
      subtitle="Drag the pole (×). Its mirror image moves with it."
      actions={<Segmented size="sm" value={mode} onChange={setMode} options={[{ value: 'laplace', label: 'Laplace (continuous)' }, { value: 'z', label: 'Z (discrete)' }]} />}
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="Pole" value={mode === 'laplace' ? `${fmt(sp.re)} ± ${fmt(sp.im)}i` : `r = ${fmt(zp.r)}, θ = ${fmt(zp.th)} rad`} />
          <Readout label="Stable?" value={stable ? '✓ decays' : '✗ grows'} color={stable ? 'var(--good)' : 'var(--bad)'} mono={false} />
          <Readout label="Fourier transform lives on" value={mode === 'laplace' ? 'the imaginary axis s = iω' : 'the unit circle |z| = 1'} mono={false} />
        </div>
      }
    >
      <TeX block tex={mode === 'laplace' ? 'X(s) = \\int_0^\\infty x(t)\\,e^{-st}\\,dt,\\quad s = \\sigma + i\\omega \\qquad\\Big(\\sigma = 0 \\Rightarrow \\text{Fourier}\\Big)' : 'X(z) = \\sum_{n=0}^{\\infty} x[n]\\,z^{-n},\\quad z = r e^{i\\omega} \\qquad\\Big(r = 1 \\Rightarrow \\text{DTFT}\\Big)'} />
      <div className="grid gap-3 lg:grid-cols-[300px_1fr]">
        <Canvas
          height={300}
          ariaLabel="Pole position plane"
          deps={[mode, sp, zp]}
          onPointer={(X, Y, _ph, w, h) => {
            if (mode === 'laplace') {
              const re = ((X - w / 2) / (w / 2)) * 3
              const im = (-(Y - h / 2) / (h / 2)) * 8
              setSp({ re: Math.max(-3, Math.min(1.5, re)), im: Math.max(0.2, Math.min(8, Math.abs(im))) })
            } else {
              const s = Math.min(w, h) * 0.38
              const x = (X - w / 2) / s
              const y = -(Y - h / 2) / s
              setZp({ r: Math.min(1.15, Math.hypot(x, y)), th: Math.max(0.05, Math.min(Math.PI - 0.05, Math.abs(Math.atan2(y, x)))) })
            }
          }}
          draw={(ctx, w, h, p) => {
            ctx.strokeStyle = p.axis
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(0, h / 2)
            ctx.lineTo(w, h / 2)
            ctx.moveTo(w / 2, 0)
            ctx.lineTo(w / 2, h)
            ctx.stroke()
            const cross = (X: number, Y: number, c: string) => {
              ctx.strokeStyle = c
              ctx.lineWidth = 3
              ctx.beginPath()
              ctx.moveTo(X - 7, Y - 7)
              ctx.lineTo(X + 7, Y + 7)
              ctx.moveTo(X + 7, Y - 7)
              ctx.lineTo(X - 7, Y + 7)
              ctx.stroke()
            }
            if (mode === 'laplace') {
              ctx.fillStyle = p.good + '14'
              ctx.fillRect(0, 0, w / 2, h)
              ctx.fillStyle = p.bad + '14'
              ctx.fillRect(w / 2, 0, w / 2, h)
              ctx.strokeStyle = p.c5
              ctx.lineWidth = 3
              ctx.beginPath()
              ctx.moveTo(w / 2, 0)
              ctx.lineTo(w / 2, h)
              ctx.stroke()
              label(ctx, 'iω axis = Fourier', w / 2 + 6, 12, p.c5, 'left', 11)
              label(ctx, 'stable', 8, h - 12, p.good, 'left', 11)
              label(ctx, 'unstable', w - 8, h - 12, p.bad, 'right', 11)
              const X = w / 2 + (sp.re / 3) * (w / 2)
              cross(X, h / 2 - (sp.im / 8) * (h / 2), p.c3)
              cross(X, h / 2 + (sp.im / 8) * (h / 2), p.c3)
            } else {
              const s = Math.min(w, h) * 0.38
              ctx.fillStyle = p.good + '14'
              ctx.beginPath()
              ctx.arc(w / 2, h / 2, s, 0, 2 * Math.PI)
              ctx.fill()
              ctx.strokeStyle = p.c5
              ctx.lineWidth = 3
              ctx.stroke()
              label(ctx, 'unit circle = DTFT', w / 2 + s * 0.72, h / 2 - s * 0.78, p.c5, 'left', 11)
              const X = w / 2 + zp.r * Math.cos(zp.th) * s
              cross(X, h / 2 - zp.r * Math.sin(zp.th) * s, p.c3)
              cross(X, h / 2 + zp.r * Math.sin(zp.th) * s, p.c3)
            }
          }}
        />
        <div className="grid gap-2">
          <div className="text-xs uppercase tracking-wider text-muted">Impulse response (what the system does after a kick)</div>
          {mode === 'laplace' && impulse ? (
            <Plot ariaLabel="Continuous impulse response" xDomain={[0, 6]} yDomain={[-1.5, 1.5]} series={[{ fn: impulse, color: 'c1', width: 2 }]} height={130} zoom="x" xLabel="t" />
          ) : (
            <Plot ariaLabel="Discrete impulse response" xDomain={[-1, 40]} yDomain={[-1.5, 1.5]} series={[{ kind: 'stem', x: zImp.map((_, n) => n), y: zImp.map((v) => Math.max(-1.5, Math.min(1.5, v))), color: 'c1', radius: 2.5 }]} height={130} zoom="x" xLabel="n" />
          )}
          <div className="text-xs uppercase tracking-wider text-muted">Frequency response |H| along the {mode === 'laplace' ? 'iω axis' : 'unit circle'} (peak near the pole)</div>
          {mode === 'laplace' ? (
            <Plot ariaLabel="Frequency response magnitude" xDomain={[0, 9]} yDomain={[0, Math.min(20, lapMag(sp.im) * 1.2)]} series={[{ fn: lapMag, color: 'c5', width: 2.5 }]} height={130} zoom="x" xLabel="ω (rad/s)" />
          ) : (
            <Plot ariaLabel="Frequency response magnitude" xDomain={[0, Math.PI]} yDomain={[0, Math.min(60, zMag(zp.th) * 1.2)]} series={[{ fn: zMag, color: 'c5', width: 2.5 }]} height={130} zoom="x" xLabel="ω (rad/sample)" />
          )}
        </div>
      </div>
    </WidgetFrame>
  )
}
