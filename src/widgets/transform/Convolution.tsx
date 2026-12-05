import { useMemo, useRef, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { PlayPause, Segmented, Slider, Toggle, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { useAnimationClock } from '../../hooks/useAnimation'
import { ctft } from '../../math/ctft'

const KERNELS = {
  rect: { label: 'Box', fn: (t: number) => (t >= 0 && t < 1 ? 1 : 0) },
  exp: { label: 'Decay (echo)', fn: (t: number) => (t >= 0 ? Math.exp(-2 * t) * 2 : 0) },
  tri: { label: 'Triangle', fn: (t: number) => (t >= 0 && t < 1.2 ? 1.2 - t : 0) },
}
type K = keyof typeof KERNELS
const x = (t: number) => (t >= -1 && t < 0.5 ? 1 : 0)
const DT = 0.005

/** Flip, slide, multiply, integrate. Optional check of the convolution theorem: |Y| = |X|·|H|. */
export default function Convolution() {
  const [k, setK] = useState<K>('exp')
  const [tau, setTau] = useState(-1.5)
  const [playing, setPlaying] = useState(false)
  const [theorem, setTheorem] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { t, reset } = useAnimationClock(playing, ref, 0.8)
  const cur = playing ? Math.min(3.5, tau + t) : tau
  const h = KERNELS[k].fn
  const y = useMemo(() => (s: number) => {
    let acc = 0
    for (let u = -3; u <= 3; u += DT) acc += x(u) * h(s - u) * DT
    return acc
  }, [h])
  const ySamples = useMemo(() => {
    const xs: number[] = []
    const ys: number[] = []
    for (let s = -3; s <= 4; s += 0.02) {
      xs.push(s)
      ys.push(y(s))
    }
    return { xs, ys }
  }, [y])
  const shown = { xs: ySamples.xs.filter((s) => s <= cur), ys: ySamples.ys.filter((_, i) => ySamples.xs[i] <= cur) }
  const yNow = y(cur)
  const spectra = useMemo(() => {
    if (!theorem) return null
    const X = ctft(x, 32, 2048)
    const H = ctft(h, 32, 2048)
    const Y = ctft(y, 32, 2048)
    return { f: X.f, prod: Array.from(X.mag, (v, i) => v * H.mag[i]), Y: Y.mag }
  }, [theorem, h, y])
  return (
    <WidgetFrame
      title="Convolution: flip, slide, multiply, add up"
      actions={
        <>
          <Segmented size="sm" value={k} onChange={setK} options={(Object.keys(KERNELS) as K[]).map((v) => ({ value: v, label: KERNELS[v].label }))} />
          <PlayPause playing={playing} onToggle={() => { if (!playing) { if (cur >= 3.5) setTau(-2.5); else setTau(cur) } else setTau(cur); reset(); setPlaying(!playing) }} />
        </>
      }
      controls={
        <>
          <Slider label={<>Slide position <TeX tex="t" /></>} value={cur} min={-2.5} max={3.5} step={0.01} onChange={(v) => { setPlaying(false); setTau(v) }} unit="s" />
          <Toggle label="Check the convolution theorem" checked={theorem} onChange={setTheorem} />
        </>
      }
      footer={<span>Output at this position: <span className="font-mono text-ink">y({cur.toFixed(2)}) = {yNow.toFixed(3)}</span>, the green area below.</span>}
    >
      <TeX block tex="y(t) = (x * h)(t) = \int_{-\infty}^{\infty} x(\tau)\,h(t - \tau)\,d\tau" />
      <div ref={ref} className="grid gap-2">
        <Legend items={[{ label: 'x(τ) input', color: 'var(--c1)' }, { label: 'h(t − τ) flipped & slid', color: 'var(--c2)' }, { label: 'product (area = output)', color: 'var(--c5)' }]} />
        <Plot ariaLabel="Input, flipped kernel and their product" xDomain={[-3, 4]} yDomain={[-0.2, 2.2]} height={190} zoom="none"
          series={[
            { fn: (u) => x(u) * h(cur - u), color: 'c5', width: 0.1, fill: 0.5 },
            { fn: x, color: 'c1', width: 2.5 },
            { fn: (u) => h(cur - u), color: 'c2', width: 2.5 },
          ]}
          vlines={[{ at: cur, color: 'c3', label: 't' }]}
        />
        <div className="text-xs uppercase tracking-wider text-muted">Output y(t), traced as the kernel slides</div>
        <Plot ariaLabel="Convolution output" xDomain={[-3, 4]} yDomain={[-0.1, 1.6]} height={150} zoom="none"
          series={[{ x: ySamples.xs, y: ySamples.ys, color: 'muted', width: 1, alpha: 0.3 }, { x: shown.xs, y: shown.ys, color: 'c3', width: 2.5 }]} markers={[{ x: cur, y: yNow, color: 'c3' }]} />
        {spectra && (
          <>
            <div className="text-xs uppercase tracking-wider text-muted">Convolution theorem: |Y(f)| (solid) equals |X(f)|·|H(f)| (dashed)</div>
            <Plot ariaLabel="Spectrum of output versus product of spectra" xDomain={[-4, 4]} yDomain={[0, Math.max(...spectra.Y) * 1.15]} height={150} zoom="x"
              series={[{ x: spectra.f, y: spectra.Y, color: 'c5', width: 3 }, { x: spectra.f, y: spectra.prod, color: 'c3', width: 1.5, dash: [5, 4] }]} />
          </>
        )}
      </div>
    </WidgetFrame>
  )
}
