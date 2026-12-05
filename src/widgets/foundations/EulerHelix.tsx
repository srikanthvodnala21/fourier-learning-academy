import { useEffect, useRef, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { PlayPause, Segmented, Slider, Readout } from '../../components/ui/controls'
import { TeX } from '../../components/ui/TeX'
import { Canvas, makePlane, drawGrid, arrow, dot, label, fmt } from '../common'
import { useAnimationClock, prefersReducedMotion } from '../../hooks/useAnimation'
import { usePalette } from '../../hooks/useTheme'

type Mode = 'circle' | 'series' | 'helix'

/** e^{iθ} three ways: a point on the circle, the power-series arrows, and a 3-D helix over time. */
export default function EulerHelix({ initialMode = 'circle' }: { initialMode?: Mode }) {
  const [mode, setMode] = useState<Mode>(initialMode)
  const [theta, setTheta] = useState(2)
  const [terms, setTerms] = useState(4)
  const [playing, setPlaying] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const { t, reset } = useAnimationClock(playing, box, 0.7)
  const th = playing ? (theta + t) % (2 * Math.PI) : theta

  // power-series partial sums of e^{iθ}: Σ (iθ)^n / n!
  const partial: { re: number; im: number }[] = [{ re: 0, im: 0 }]
  let term = { re: 1, im: 0 }
  for (let n = 0; n < terms; n++) {
    const last = partial[partial.length - 1]
    partial.push({ re: last.re + term.re, im: last.im + term.im })
    term = { re: (-term.im * th) / (n + 1), im: (term.re * th) / (n + 1) } // multiply by iθ/(n+1)
  }
  const end = partial[partial.length - 1]

  return (
    <WidgetFrame
      title={<>Euler’s formula <TeX tex="e^{i\theta} = \cos\theta + i\sin\theta" /></>}
      actions={
        <>
          <Segmented size="sm" value={mode} onChange={setMode} options={[{ value: 'circle', label: 'Circle' }, { value: 'series', label: 'Power series' }, { value: 'helix', label: '3-D helix' }]} />
          {mode !== 'helix' && <PlayPause playing={playing} onToggle={() => { setTheta(th); reset(); setPlaying(!playing) }} />}
        </>
      }
      controls={
        mode === 'helix' ? undefined : (
          <>
            <Slider label={<>Angle <TeX tex="\theta" /></>} value={th} min={0} max={2 * Math.PI} step={0.01} onChange={(v) => { setPlaying(false); setTheta(v) }} format={(v) => `${fmt(v)} rad`} />
            {mode === 'series' && <Slider label="Number of series terms" value={terms} min={1} max={14} step={1} onChange={setTerms} />}
          </>
        )
      }
      footer={
        mode === 'helix' ? (
          <span>Time runs along the long axis. Seen from the front, the helix is a <span className="text-c3">circle</span>; its shadow on the floor is <span className="text-c1">cos t</span>; its shadow on the wall is <span className="text-c4">sin t</span>. Drag to rotate.</span>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Readout label="cos θ (real)" value={fmt(Math.cos(th), 3)} color="var(--c1)" />
            <Readout label="sin θ (imaginary)" value={fmt(Math.sin(th), 3)} color="var(--c4)" />
            <Readout label={<TeX tex="|e^{i\theta}|" />} value="1.000" />
            {mode === 'series' && <Readout label={`Sum of ${terms} terms`} value={`${fmt(end.re, 3)} ${end.im < 0 ? '−' : '+'} ${fmt(Math.abs(end.im), 3)}i`} color="var(--c3)" />}
          </div>
        )
      }
    >
      <div ref={box}>
        {mode === 'helix' ? (
          <Helix3D />
        ) : (
          <Canvas
            height={330}
            ariaLabel={`e to the i theta at theta ${fmt(th)}`}
            deps={[th, mode, terms]}
            draw={(ctx, w, h, p) => {
              const pl = makePlane(w, h, mode === 'series' ? 2.4 : 1.6)
              drawGrid(ctx, w, h, pl, p, mode === 'series' ? 1 : 0.5)
              ctx.strokeStyle = p.border
              ctx.lineWidth = 2
              ctx.beginPath()
              ctx.arc(pl.sx(0), pl.sy(0), pl.unit, 0, 2 * Math.PI)
              ctx.stroke()
              const X = pl.sx(Math.cos(th))
              const Y = pl.sy(Math.sin(th))
              if (mode === 'circle') {
                ctx.strokeStyle = p.c2
                ctx.lineWidth = 2
                ctx.beginPath()
                ctx.arc(pl.sx(0), pl.sy(0), pl.unit * 0.22, 0, -th, true)
                ctx.stroke()
                label(ctx, 'θ', pl.sx(0) + pl.unit * 0.3 * Math.cos(th / 2), pl.sy(0) - pl.unit * 0.3 * Math.sin(th / 2), p.c2, 'center', 13)
                ctx.lineWidth = 3
                ctx.strokeStyle = p.c1
                ctx.beginPath()
                ctx.moveTo(pl.sx(0), pl.sy(0))
                ctx.lineTo(X, pl.sy(0))
                ctx.stroke()
                ctx.strokeStyle = p.c4
                ctx.beginPath()
                ctx.moveTo(X, pl.sy(0))
                ctx.lineTo(X, Y)
                ctx.stroke()
                arrow(ctx, pl.sx(0), pl.sy(0), X, Y, p.text, 2)
                label(ctx, 'cos θ', (pl.sx(0) + X) / 2, pl.sy(0) + 14, p.c1, 'center')
                label(ctx, 'sin θ', X + 6, (pl.sy(0) + Y) / 2, p.c4)
              } else {
                const colors = [p.c1, p.c4, p.c2, p.c3, p.c5, p.c6]
                for (let i = 1; i < partial.length; i++) {
                  const a = partial[i - 1]
                  const b = partial[i]
                  arrow(ctx, pl.sx(a.re), pl.sy(a.im), pl.sx(b.re), pl.sy(b.im), colors[(i - 1) % colors.length], 2.5, 8)
                }
                label(ctx, 'each arrow = (iθ)ⁿ/n!, turned 90° from the last', 10, 14, p.muted, 'left', 12)
              }
              dot(ctx, X, Y, 7, p.accent, p.bg)
              label(ctx, 'e', X + 10, Y - 12, p.text, 'left', 14)
              label(ctx, 'iθ', X + 19, Y - 19, p.text, 'left', 10)
            }}
          />
        )}
      </div>
    </WidgetFrame>
  )
}

/** Three.js helix (lazy-loaded so the 3-D library only downloads when this view is opened). */
function Helix3D() {
  const mount = useRef<HTMLDivElement>(null)
  const p = usePalette()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}
    import('three')
      .then((THREE) => {
        const el = mount.current
        if (!el || disposed) return
        const w = el.clientWidth
        const h = 340
        let renderer: InstanceType<typeof THREE.WebGLRenderer>
        try {
          renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
        } catch {
          setError('3-D view needs WebGL, which is not available in this browser.')
          return
        }
        renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
        renderer.setSize(w, h)
        el.appendChild(renderer.domElement)
        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100)
        const col = (c: string) => new THREE.Color(c)
        const L = 4 * Math.PI
        const tScale = 0.45
        const pts: InstanceType<typeof THREE.Vector3>[] = []
        const cosPts: InstanceType<typeof THREE.Vector3>[] = []
        const sinPts: InstanceType<typeof THREE.Vector3>[] = []
        for (let i = 0; i <= 600; i++) {
          const t = (i / 600) * L
          const x = t * tScale - (L * tScale) / 2
          pts.push(new THREE.Vector3(x, Math.sin(t), Math.cos(t)))
          cosPts.push(new THREE.Vector3(x, -1.6, Math.cos(t)))
          sinPts.push(new THREE.Vector3(x, Math.sin(t), -1.6))
        }
        const line = (ps: InstanceType<typeof THREE.Vector3>[], c: string, opacity = 1) => {
          const g = new THREE.BufferGeometry().setFromPoints(ps)
          const m = new THREE.LineBasicMaterial({ color: col(c), transparent: opacity < 1, opacity })
          const l = new THREE.Line(g, m)
          scene.add(l)
          return l
        }
        line(pts, p.c3)
        line(cosPts, p.c1, 0.9)
        line(sinPts, p.c4, 0.9)
        line([new THREE.Vector3((-L * tScale) / 2 - 0.3, 0, 0), new THREE.Vector3((L * tScale) / 2 + 0.3, 0, 0)], p.muted, 0.6)
        const circle: InstanceType<typeof THREE.Vector3>[] = []
        for (let i = 0; i <= 100; i++) circle.push(new THREE.Vector3((-L * tScale) / 2, Math.sin((i / 100) * 2 * Math.PI), Math.cos((i / 100) * 2 * Math.PI)))
        line(circle, p.c2, 0.6)
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), new THREE.MeshBasicMaterial({ color: col(p.accent) }))
        scene.add(ball)
        let az = -0.9
        let el2 = 0.35
        let dragging = false
        let lx = 0
        let ly = 0
        const onDown = (e: PointerEvent) => { dragging = true; lx = e.clientX; ly = e.clientY; renderer.domElement.setPointerCapture(e.pointerId) }
        const onMove = (e: PointerEvent) => { if (!dragging) return; az += (e.clientX - lx) * 0.01; el2 = Math.max(-1.3, Math.min(1.3, el2 + (e.clientY - ly) * 0.01)); lx = e.clientX; ly = e.clientY }
        const onUp = () => { dragging = false }
        renderer.domElement.addEventListener('pointerdown', onDown)
        renderer.domElement.addEventListener('pointermove', onMove)
        renderer.domElement.addEventListener('pointerup', onUp)
        renderer.domElement.style.touchAction = 'none'
        let raf = 0
        const start = performance.now()
        const reduce = prefersReducedMotion()
        const loop = () => {
          const tt = reduce ? 2 : (((performance.now() - start) / 1000) * 1.2) % L
          ball.position.set(tt * tScale - (L * tScale) / 2, Math.sin(tt), Math.cos(tt))
          const R = 8.5
          camera.position.set(R * Math.sin(az) * Math.cos(el2), R * Math.sin(el2), R * Math.cos(az) * Math.cos(el2))
          camera.lookAt(0, 0, 0)
          renderer.render(scene, camera)
          raf = requestAnimationFrame(loop)
        }
        loop()
        cleanup = () => {
          cancelAnimationFrame(raf)
          renderer.domElement.removeEventListener('pointerdown', onDown)
          renderer.domElement.removeEventListener('pointermove', onMove)
          renderer.domElement.removeEventListener('pointerup', onUp)
          renderer.dispose()
          scene.traverse((o) => {
            const m = o as unknown as { geometry?: { dispose(): void }; material?: { dispose(): void } }
            m.geometry?.dispose()
            m.material?.dispose()
          })
          el.removeChild(renderer.domElement)
        }
      })
      .catch(() => setError('Could not load the 3-D library.'))
    return () => {
      disposed = true
      cleanup()
    }
  }, [p])

  if (error) return <p className="p-6 text-center text-sm text-muted">{error}</p>
  return <div ref={mount} className="h-[340px] w-full cursor-grab active:cursor-grabbing" aria-label="3-D helix of e to the i t: a circle seen from the front, cosine and sine as shadows" role="img" />
}
