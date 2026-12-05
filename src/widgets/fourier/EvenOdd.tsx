import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'

const FNS = {
  exp: { label: 'eˣ', tex: 'e^x', f: (x: number) => Math.exp(x) },
  poly: { label: 'x + x²', tex: 'x + x^2', f: (x: number) => x + x * x },
  shifted: { label: 'sin(x + 1)', tex: '\\sin(x+1)', f: (x: number) => Math.sin(x + 1) },
}
type Key = keyof typeof FNS

/** Mode 1: split any function into even + odd parts. Mode 2: half-range series of f(x) = x on [0, 1]. */
export default function EvenOdd({ initialMode = 'split' }: { initialMode?: 'split' | 'half' }) {
  const [mode, setMode] = useState(initialMode)
  const [k, setK] = useState<Key>('exp')
  const [ext, setExt] = useState<'even' | 'odd'>('even')
  const [N, setN] = useState(5)
  const F = FNS[k]
  const even = useMemo(() => (x: number) => (F.f(x) + F.f(-x)) / 2, [F])
  const odd = useMemo(() => (x: number) => (F.f(x) - F.f(-x)) / 2, [F])

  // Half-range: g(x) = x on [0,1]. Even extension (period 2) → cosine series; odd extension → sine series.
  const target = useMemo(() => (x: number) => {
    const r = ((x % 2) + 2) % 2 // 0..2
    const base = r <= 1 ? r : r - 2 // −1..1
    return ext === 'even' ? Math.abs(base) : base
  }, [ext])
  const series = useMemo(() => (x: number) => {
    if (ext === 'even') {
      // |x| on [−1,1]: 1/2 − (4/π²) Σ_{odd n} cos(nπx)/n²
      let s = 0.5
      for (let n = 1; n <= N; n += 2) s -= (4 / (Math.PI * Math.PI * n * n)) * Math.cos(n * Math.PI * x)
      return s
    }
    // x on [−1,1]: (2/π) Σ (−1)^{n+1} sin(nπx)/n
    let s = 0
    for (let n = 1; n <= N; n++) s += ((2 * (n % 2 ? 1 : -1)) / (Math.PI * n)) * Math.sin(n * Math.PI * x)
    return s
  }, [ext, N])

  return (
    <WidgetFrame
      title={mode === 'split' ? 'Every function = even part + odd part' : 'Half-range series: choose how to extend'}
      actions={<Segmented size="sm" value={mode} onChange={setMode} options={[{ value: 'split', label: 'Even/odd split' }, { value: 'half', label: 'Half-range series' }]} />}
      controls={
        mode === 'split' ? (
          <Segmented value={k} onChange={setK} options={(Object.keys(FNS) as Key[]).map((v) => ({ value: v, label: FNS[v].label }))} />
        ) : (
          <>
            <Segmented value={ext} onChange={setExt} options={[{ value: 'even', label: 'Even extension → cosine series' }, { value: 'odd', label: 'Odd extension → sine series' }]} />
            <Slider label="Terms N" value={N} min={1} max={40} step={1} onChange={setN} />
          </>
        )
      }
      footer={
        mode === 'split'
          ? 'Even part: mirror image across the vertical axis (only cosines needed). Odd part: rotate 180° about the origin (only sines needed). Add them and you get the original back.'
          : ext === 'even'
            ? 'Mirroring makes a continuous triangle wave, so the cosine series converges quickly (coefficients fall like 1/n²).'
            : 'Flipping makes a sawtooth with jumps, so the sine series converges slowly (1/n) and shows Gibbs ringing.'
      }
    >
      {mode === 'split' ? (
        <>
          <TeX block tex={`\\underbrace{${F.tex}}_{f(x)} = \\underbrace{\\tfrac{f(x)+f(-x)}{2}}_{\\text{even}} + \\underbrace{\\tfrac{f(x)-f(-x)}{2}}_{\\text{odd}}`} />
          <Legend items={[{ label: 'f(x)', color: 'var(--c1)' }, { label: 'even part', color: 'var(--c5)' }, { label: 'odd part', color: 'var(--c4)' }, { label: 'f(−x)', color: 'var(--muted)', dashed: true }]} />
          <Plot ariaLabel="Function with its even and odd parts" xDomain={[-2, 2]} yDomain={[-3, 5]} height={270} series={[
            { fn: (x) => F.f(-x), color: 'muted', width: 1.5, dash: [5, 5] },
            { fn: even, color: 'c5', width: 2.5 },
            { fn: odd, color: 'c4', width: 2.5 },
            { fn: F.f, color: 'c1', width: 3 },
          ]} />
        </>
      ) : (
        <>
          <p className="mb-2 text-sm text-muted">We only care about <TeX tex="g(x) = x" /> on <TeX tex="0 \le x \le 1" /> (bright band). We may extend it to the left however we like before repeating.</p>
          <Plot ariaLabel="Half-range extension and its series" xDomain={[-2.2, 2.2]} yDomain={[-1.4, 1.4]} height={260}
            bands={[{ x0: 0, x1: 1, color: 'c3', alpha: 0.12 }]}
            series={[{ fn: target, color: 'muted', width: 1.8, dash: [6, 5] }, { fn: series, color: 'c1', width: 2.5 }]} />
        </>
      )}
    </WidgetFrame>
  )
}
