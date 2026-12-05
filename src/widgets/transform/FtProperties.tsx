import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { ctft } from '../../math/ctft'

type Mode = 'linearity' | 'shift' | 'modulation' | 'scaling' | 'conjugation'

const g = (t: number, s = 0.4) => Math.exp((-t * t) / (2 * s * s))
const rect = (t: number, w = 1.5) => (Math.abs(t) < w / 2 ? 1 : 0)

const RULE: Record<Mode, string> = {
  linearity: 'a\\,x_1(t) + b\\,x_2(t) \;\\longleftrightarrow\; a\\,X_1(f) + b\\,X_2(f)',
  shift: 'x(t - t_0) \;\\longleftrightarrow\; e^{-i2\\pi f t_0}\\,X(f)',
  modulation: 'x(t)\\cos(2\\pi f_0 t) \;\\longleftrightarrow\; \\tfrac12 X(f - f_0) + \\tfrac12 X(f + f_0)',
  scaling: 'x(at) \;\\longleftrightarrow\; \\frac{1}{|a|}\\,X\\!\\left(\\frac{f}{a}\\right)',
  conjugation: 'x^*(t) \;\\longleftrightarrow\; X^*(-f)\\qquad\\Rightarrow\\qquad x \\text{ real} \\Rightarrow |X(-f)| = |X(f)|',
}

/** One widget per Fourier-transform property, each showing the time-domain change and its spectral consequence. */
export default function FtProperties({ mode: initial = 'linearity', modes }: { mode?: Mode; modes?: Mode[] }) {
  const [mode, setMode] = useState<Mode>(initial)
  const [a, setA] = useState(1)
  const [b, setB] = useState(0.6)
  const [t0, setT0] = useState(1)
  const [f0, setF0] = useState(3)
  const [scale, setScale] = useState(2)
  const [complexSig, setComplexSig] = useState(false)

  const view = useMemo(() => {
    const T = 32
    const N = 4096
    if (mode === 'linearity') {
      const x1 = ctft((t) => g(t), T, N)
      const x2 = ctft((t) => rect(t), T, N)
      const sum = ctft((t) => a * g(t) + b * rect(t), T, N)
      return {
        time: [{ x: sum.t, y: sum.x, color: 'c1', width: 2.5 }, { x: x1.t, y: Array.from(x1.x, (v) => a * v), color: 'c2', width: 1.2, dash: [4, 4] }, { x: x2.t, y: Array.from(x2.x, (v) => b * v), color: 'c4', width: 1.2, dash: [4, 4] }],
        freq: [{ x: sum.f, y: sum.re, color: 'c5', width: 3 }, { x: x1.f, y: Array.from(x1.re, (v, i) => a * v + b * x2.re[i]), color: 'c3', width: 1.5, dash: [5, 4] }],
        legend: [{ label: 'transform of the sum', color: 'var(--c5)' }, { label: 'a·X₁ + b·X₂', color: 'var(--c3)', dashed: true }],
        yF: [-0.6, 2.5] as [number, number],
        fLabel: 'X(f) (real-valued here)',
      }
    }
    if (mode === 'shift') {
      const o = ctft((t) => g(t), T, N)
      const s = ctft((t) => g(t - t0), T, N)
      return {
        time: [{ x: o.t, y: o.x, color: 'muted', width: 1.5, dash: [5, 4] }, { x: s.t, y: s.x, color: 'c1', width: 2.5 }],
        freq: [{ x: s.f, y: s.mag, color: 'c5', width: 3 }, { x: o.f, y: o.mag, color: 'c3', width: 1.5, dash: [5, 4] }],
        phase: { x: s.f, y: s.phase },
        legend: [{ label: '|X| after the shift', color: 'var(--c5)' }, { label: '|X| before', color: 'var(--c3)', dashed: true }],
        yF: [0, 1.2] as [number, number],
        fLabel: 'Magnitude is unchanged…',
      }
    }
    if (mode === 'modulation') {
      const o = ctft((t) => g(t, 0.6), T, N)
      const m = ctft((t) => g(t, 0.6) * Math.cos(2 * Math.PI * f0 * t), T, N)
      return {
        time: [{ x: m.t, y: m.x, color: 'c1', width: 2 }, { x: o.t, y: o.x, color: 'muted', width: 1.2, dash: [5, 4] }],
        freq: [{ x: m.f, y: m.mag, color: 'c5', width: 3 }, { x: o.f, y: o.mag, color: 'c3', width: 1.5, dash: [5, 4] }],
        legend: [{ label: 'modulated spectrum', color: 'var(--c5)' }, { label: 'original spectrum', color: 'var(--c3)', dashed: true }],
        yF: [0, 1.7] as [number, number],
        fLabel: '|X(f)|',
      }
    }
    if (mode === 'scaling') {
      const o = ctft((t) => rect(t, 1), T, N)
      const s = ctft((t) => rect(scale * t, 1), T, N)
      return {
        time: [{ x: o.t, y: o.x, color: 'muted', width: 1.5, dash: [5, 4] }, { x: s.t, y: s.x, color: 'c1', width: 2.5 }],
        freq: [{ x: s.f, y: s.re, color: 'c5', width: 3 }, { x: o.f, y: o.re, color: 'c3', width: 1.5, dash: [5, 4] }],
        legend: [{ label: `X(f) of x(${scale.toFixed(2)}t)`, color: 'var(--c5)' }, { label: 'X(f) of x(t)', color: 'var(--c3)', dashed: true }],
        yF: [-0.4, Math.max(1.2, 1 / scale + 0.2)] as [number, number],
        fLabel: 'X(f)',
      }
    }
    const s = ctft((t) => (complexSig ? [g(t, 0.5) * Math.cos(2 * Math.PI * 2 * t), g(t, 0.5) * Math.sin(2 * Math.PI * 2 * t)] : g(t - 0.3, 0.5) * (1 + 0.6 * Math.sin(2 * Math.PI * 2 * t))), T, N)
    return {
      time: [{ x: s.t, y: s.x, color: 'c1', width: 2.5 }, ...(complexSig ? [{ x: s.t, y: s.xi, color: 'c4', width: 2, dash: [5, 4] }] : [])],
      freq: [{ x: s.f, y: s.mag, color: 'c5', width: 3 }],
      legend: complexSig ? [{ label: 'real part', color: 'var(--c1)' }, { label: 'imaginary part', color: 'var(--c4)', dashed: true }] : [{ label: 'real signal', color: 'var(--c1)' }],
      yF: [0, 1.4] as [number, number],
      fLabel: complexSig ? '|X(f)|: lopsided, because the signal is complex' : '|X(f)|: mirror-symmetric, because the signal is real',
    }
  }, [mode, a, b, t0, f0, scale, complexSig])

  const controls = {
    linearity: (
      <>
        <Slider label="a (Gaussian weight)" value={a} min={-1} max={1.5} step={0.05} onChange={setA} />
        <Slider label="b (rectangle weight)" value={b} min={-1} max={1.5} step={0.05} onChange={setB} />
      </>
    ),
    shift: <Slider label={<>Delay <TeX tex="t_0" /></>} value={t0} min={-3} max={3} step={0.05} onChange={setT0} unit="s" />,
    modulation: <Slider label={<>Carrier <TeX tex="f_0" /></>} value={f0} min={0} max={5} step={0.1} onChange={setF0} unit="Hz" />,
    scaling: <Slider label={<>Scale <TeX tex="a" /></>} value={scale} min={0.3} max={4} step={0.05} onChange={setScale} />,
    conjugation: <Segmented value={complexSig ? 'c' : 'r'} onChange={(v) => setComplexSig(v === 'c')} options={[{ value: 'r', label: 'Real signal' }, { value: 'c', label: 'Complex signal g(t)·e^(i2π·2t)' }]} />,
  }[mode]

  return (
    <WidgetFrame
      title="Fourier transform properties"
      actions={<Segmented size="sm" value={mode} onChange={setMode} options={(modes ?? (['linearity', 'shift', 'modulation', 'scaling', 'conjugation'] as Mode[])).map((m) => ({ value: m, label: m === 'modulation' ? 'frequency shift' : m === 'shift' ? 'time shift' : m }))} />}
      controls={controls}
    >
      <TeX block tex={RULE[mode]} />
      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Time domain</div>
          <Plot ariaLabel="Time domain" xDomain={[-4, 4]} yDomain={mode === 'linearity' ? [-1.2, 2.6] : [-1.3, 1.3]} series={view.time} height={200} zoom="x" xLabel="t (s)" />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between gap-2 text-xs uppercase tracking-wider text-muted"><span>{view.fLabel}</span><Legend items={view.legend} /></div>
          <Plot ariaLabel="Frequency domain" xDomain={[-6, 6]} yDomain={view.yF} series={view.freq} height={200} zoom="x" xLabel="f (Hz)" />
        </div>
      </div>
      {'phase' in view && view.phase && (
        <div className="mt-3">
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">…but the phase now tilts: ∠X(f) = −2πf·t₀ (wrapped to ±π)</div>
          <Plot ariaLabel="Phase spectrum of shifted signal" xDomain={[-2, 2]} yDomain={[-3.5, 3.5]} height={150} zoom="x" xLabel="f (Hz)" series={[{ kind: 'points', x: view.phase.x, y: view.phase.y, color: 'c2', radius: 1.6 }]} />
        </div>
      )}
    </WidgetFrame>
  )
}
