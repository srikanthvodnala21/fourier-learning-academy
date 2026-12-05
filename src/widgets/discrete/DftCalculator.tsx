import { useEffect, useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Segmented, Toggle } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { Canvas, arrow, label, fmt } from '../common'
import { dft, dftTerms, idft, magnitudes, phases } from '../../math/dft'
import { fft } from '../../math/fft'
import { isPowerOfTwo } from '../../math/util'

const PRESETS: Record<string, number[]> = {
  '1, 2, 3, 4': [1, 2, 3, 4],
  'cosine (k = 1)': Array.from({ length: 8 }, (_, n) => +Math.cos((2 * Math.PI * n) / 8).toFixed(4)),
  impulse: [1, 0, 0, 0, 0, 0, 0, 0],
  'constant': [1, 1, 1, 1, 1, 1, 1, 1],
  square: [1, 1, 1, 1, -1, -1, -1, -1],
  'two tones': Array.from({ length: 16 }, (_, n) => +(Math.sin((2 * Math.PI * 2 * n) / 16) + 0.5 * Math.cos((2 * Math.PI * 5 * n) / 16)).toFixed(4)),
}

function parse(text: string): { values?: number[]; error?: string } {
  const parts = text.split(/[\s,;]+/).filter(Boolean)
  if (parts.length < 2) return { error: 'Enter at least 2 numbers, separated by commas or spaces.' }
  if (parts.length > 32) return { error: 'Please use at most 32 values so every step stays readable.' }
  const values = parts.map(Number)
  const bad = parts.find((_, i) => !isFinite(values[i]))
  if (bad !== undefined) return { error: `“${bad}” is not a number.` }
  return { values }
}

const cstr = (re: number, im: number, d = 3) => `${fmt(re, d)} ${im < -0.5 * 10 ** -d ? '−' : '+'} ${fmt(Math.abs(im), d)}i`

/** Interactive DFT calculator: custom input, every term of every bin, phasor chain, spectrum and inverse DFT. */
export default function DftCalculator({ initial = '1, 2, 3, 4' }: { initial?: string }) {
  const [text, setText] = useState(PRESETS[initial] ? PRESETS[initial].join(', ') : initial)
  const parsed = useMemo(() => parse(text), [text])
  const [x, setX] = useState<number[]>(parsed.values ?? [1, 2, 3, 4])
  useEffect(() => {
    if (parsed.values) setX(parsed.values)
  }, [parsed.values])
  const N = x.length
  const [k, setK] = useState(1)
  const [step, setStep] = useState(N)
  const [view, setView] = useState<'magnitude' | 'phase' | 'parts'>('magnitude')
  const [mask, setMask] = useState<boolean[]>([])
  const [useFft, setUseFft] = useState(false)
  useEffect(() => {
    setK((kk) => Math.min(kk, N - 1))
    setStep(N)
    setMask(Array(N).fill(true))
  }, [N])

  const X = useMemo(() => (useFft && isPowerOfTwo(N) ? fft(x) : dft(x)), [x, useFft, N])
  const mag = magnitudes(X)
  const ph = phases(X, 1e-9)
  const terms = dftTerms(x, k)
  const partial = terms.slice(0, step).reduce((s, t) => ({ re: s.re + t.re, im: s.im + t.im }), { re: 0, im: 0 })
  const masked = { re: X.re.map((v, i) => (mask[i] ? v : 0)), im: X.im.map((v, i) => (mask[i] ? v : 0)) }
  const back = idft(masked.re, masked.im)
  const idx = x.map((_, i) => i)
  const maxMag = Math.max(...mag, 1e-9)

  return (
    <WidgetFrame
      title="DFT calculator: every step shown"
      subtitle="Edit the samples, pick a frequency bin k, and step through its sum"
      footer={<span>Operations: direct DFT uses N² = {N * N} complex multiplications{isPowerOfTwo(N) ? `; an FFT needs about (N/2)log₂N = ${(N / 2) * Math.log2(N)}.` : '. (The FFT needs N to be a power of two.)'}</span>}
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="dft-input" className="mb-1 block text-sm text-muted">Samples x[0], x[1], … (comma or space separated)</label>
          <input id="dft-input" value={text} onChange={(e) => setText(e.target.value)} className={`w-full rounded-xl border bg-surface-2/60 px-3 py-2 font-mono text-sm text-ink outline-none focus:border-accent ${parsed.error ? 'border-bad' : 'border-line'}`} spellCheck={false} aria-invalid={!!parsed.error} />
          {parsed.error && <p className="mt-1 text-sm text-bad" role="alert">{parsed.error}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {Object.keys(PRESETS).map((p) => (
              <Button key={p} variant="ghost" className="!px-2 !py-0.5 text-xs" onClick={() => setText(PRESETS[p].join(', '))}>{p}</Button>
            ))}
            <Button variant="ghost" className="!px-2 !py-0.5 text-xs" onClick={() => setText(Array.from({ length: 8 }, () => (Math.random() * 4 - 2).toFixed(2)).join(', '))}>random</Button>
          </div>
        </div>

        <TeX block tex={`X[k] = \\sum_{n=0}^{${N - 1}} x[n]\\,e^{-i2\\pi k n/${N}}`} />

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Frequency bin k:</span>
          {idx.map((i) => (
            <button key={i} type="button" onClick={() => { setK(i); setStep(N) }} className={`h-8 min-w-8 rounded-lg border px-2 font-mono text-sm ${i === k ? 'border-accent bg-accent text-white' : 'border-line text-muted hover:text-ink'}`}>{i}</button>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <div className="max-h-[340px] overflow-auto rounded-xl border border-line scrollbar-thin">
            <table className="w-full text-right font-mono text-xs tabular-nums">
              <thead className="sticky top-0 bg-surface text-muted">
                <tr>
                  <th className="px-2 py-1.5 text-left">n</th>
                  <th className="px-2">x[n]</th>
                  <th className="px-2">angle −2πkn/N</th>
                  <th className="px-2">x·cos</th>
                  <th className="px-2">x·sin</th>
                </tr>
              </thead>
              <tbody>
                {terms.map((t, i) => (
                  <tr key={i} className={`border-t border-line ${i < step ? '' : 'opacity-30'} ${i === step - 1 ? 'bg-accent/10' : ''}`}>
                    <td className="px-2 py-1 text-left">{t.n}</td>
                    <td className="px-2">{fmt(t.x, 3)}</td>
                    <td className="px-2">{fmt(t.angle, 3)}</td>
                    <td className="px-2 text-c1">{fmt(t.re, 3)}</td>
                    <td className="px-2 text-c4">{fmt(t.im, 3)}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-line font-semibold">
                  <td className="px-2 py-1.5 text-left" colSpan={3}>sum of {step} term{step === 1 ? '' : 's'}</td>
                  <td className="px-2 text-c1">{fmt(partial.re, 3)}</td>
                  <td className="px-2 text-c4">{fmt(partial.im, 3)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div>
            <Canvas
              height={260}
              ariaLabel={`Phasor sum for bin ${k}`}
              deps={[terms, step]}
              draw={(ctx, w, h, p) => {
                // bounding box of the chain
                const pts = [{ re: 0, im: 0 }]
                terms.forEach((t) => pts.push({ re: pts[pts.length - 1].re + t.re, im: pts[pts.length - 1].im + t.im }))
                const ext = Math.max(1, ...pts.map((q) => Math.max(Math.abs(q.re), Math.abs(q.im))), ...terms.map((t) => Math.abs(t.x)))
                const s = (Math.min(w, h) * 0.42) / ext
                const cx = w / 2
                const cy = h / 2
                ctx.strokeStyle = p.axis
                ctx.lineWidth = 1
                ctx.beginPath()
                ctx.moveTo(0, cy)
                ctx.lineTo(w, cy)
                ctx.moveTo(cx, 0)
                ctx.lineTo(cx, h)
                ctx.stroke()
                const pal = [p.c1, p.c2, p.c3, p.c4, p.c5, p.c6]
                for (let i = 0; i < step; i++) {
                  const a = pts[i]
                  const b = pts[i + 1]
                  arrow(ctx, cx + a.re * s, cy - a.im * s, cx + b.re * s, cy - b.im * s, pal[i % pal.length], 2.2, 8)
                }
                const e = pts[step]
                if (step > 1) arrow(ctx, cx, cy, cx + e.re * s, cy - e.im * s, p.text, 1.5, 9)
                label(ctx, 'Re', w - 6, cy - 8, p.muted, 'right', 11)
                label(ctx, 'Im', cx + 6, 10, p.muted, 'left', 11)
              }}
            />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button onClick={() => setStep(0)} variant="ghost">Reset</Button>
              <Button onClick={() => setStep((s) => Math.min(N, s + 1))} variant="primary" disabled={step >= N}>Add term n = {Math.min(step, N - 1)}</Button>
              <Button onClick={() => setStep(N)} variant="ghost">All</Button>
            </div>
            <p className="mt-2 text-sm"><TeX tex={`X[${k}] = ${cstr(X.re[k], X.im[k]).replace('−', '-')}`} /></p>
            <p className="text-xs text-muted">|X[{k}]| = {fmt(mag[k], 3)}, phase = {fmt(ph[k], 3)} rad. Each arrow is x[n] rotated by −2πkn/N; the white arrow is their sum.</p>
          </div>
        </div>

        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <Segmented size="sm" value={view} onChange={setView} options={[{ value: 'magnitude', label: 'Magnitude |X[k]|' }, { value: 'phase', label: 'Phase ∠X[k]' }, { value: 'parts', label: 'Real & imaginary' }]} />
            <Toggle label={`Compute with FFT${isPowerOfTwo(N) ? '' : ' (N must be 2ᵐ)'}`} checked={useFft && isPowerOfTwo(N)} onChange={setUseFft} />
          </div>
          <Plot
            ariaLabel="DFT spectrum"
            xDomain={[-0.6, N - 0.4]}
            yDomain={view === 'magnitude' ? [0, maxMag * 1.15] : view === 'phase' ? [-3.5, 3.5] : [-maxMag * 1.1, maxMag * 1.1]}
            series={
              view === 'magnitude'
                ? [{ kind: 'stem', x: idx, y: Array.from(mag), color: 'c5' }]
                : view === 'phase'
                  ? [{ kind: 'stem', x: idx, y: Array.from(ph), color: 'c2' }]
                  : [{ kind: 'stem', x: idx.map((i) => i - 0.12), y: Array.from(X.re), color: 'c1' }, { kind: 'stem', x: idx.map((i) => i + 0.12), y: Array.from(X.im), color: 'c4' }]
            }
            markers={[{ x: k, y: view === 'magnitude' ? mag[k] : view === 'phase' ? ph[k] : X.re[k], color: 'accent', r: 6 }]}
            xLabel="bin k"
            zoom="none"
            height={180}
          />
        </div>

        <div>
          <div className="mb-1 text-sm font-semibold">Inverse DFT: rebuild the samples</div>
          <p className="mb-2 text-xs text-muted">Click a bin to drop it from the reconstruction. With all bins kept the samples come back exactly.</p>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {idx.map((i) => (
              <button key={i} type="button" aria-pressed={mask[i]} onClick={() => setMask((m) => m.map((v, j) => (j === i ? !v : v)))} className={`rounded-md border px-2 py-0.5 font-mono text-xs ${mask[i] ? 'border-c5 bg-c5/15 text-ink' : 'border-line text-muted line-through'}`}>{i}</button>
            ))}
          </div>
          <Plot
            ariaLabel="Original samples versus inverse DFT"
            xDomain={[-0.6, N - 0.4]}
            yDomain={[Math.min(...x, ...back.re, 0) - 0.5, Math.max(...x, ...back.re, 0) + 0.5]}
            series={[{ kind: 'stem', x: idx, y: x, color: 'muted', radius: 6, alpha: 0.5 }, { kind: 'stem', x: idx, y: Array.from(back.re), color: 'c3', radius: 3.5 }]}
            xLabel="n"
            zoom="none"
            height={160}
          />
          <p className="mt-1 text-xs text-muted">Grey: original x[n]. Yellow: IDFT result. Largest difference: {Math.max(...x.map((v, i) => Math.abs(v - back.re[i]))).toExponential(1)}</p>
        </div>
      </div>
    </WidgetFrame>
  )
}
