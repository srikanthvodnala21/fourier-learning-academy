import { useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider } from '../../components/ui/controls'
import { TeX } from '../../components/ui/TeX'

const EXAMPLES = [
  { label: '7', tex: '7', value: 7, set: 0, note: 'A counting number: you can count 7 apples.' },
  { label: '0', tex: '0', value: 0, set: 1, note: 'Zero is an integer (in this course ℕ starts at 1).' },
  { label: '−3', tex: '-3', value: -3, set: 1, note: 'Negative whole numbers are integers, e.g. −3 °C.' },
  { label: '½', tex: '\\tfrac{1}{2}', value: 0.5, set: 2, note: 'A ratio of two integers: rational.' },
  { label: '−2.75', tex: '-2.75', value: -2.75, set: 2, note: 'Any terminating decimal is rational: −2.75 = −11/4.' },
  { label: '√2', tex: '\\sqrt{2}', value: Math.SQRT2, set: 3, note: 'Irrational: its decimals never end or repeat. Still a real number.' },
  { label: 'π', tex: '\\pi', value: Math.PI, set: 3, note: 'π ≈ 3.14159… is irrational, and it appears in every Fourier formula.' },
  { label: '3 + 2i', tex: '3+2i', value: NaN, set: 4, note: 'A complex number: not on the number line at all, it lives in a plane.' },
]
const SETS = [
  { sym: '\\mathbb{N}', name: 'Natural', desc: '1, 2, 3, …' },
  { sym: '\\mathbb{Z}', name: 'Integers', desc: '…, −2, −1, 0, 1, 2, …' },
  { sym: '\\mathbb{Q}', name: 'Rational', desc: 'fractions p/q' },
  { sym: '\\mathbb{R}', name: 'Real', desc: 'every point on the line' },
  { sym: '\\mathbb{C}', name: 'Complex', desc: 'a + bi' },
]
const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)']

export default function NumberSets() {
  const [mode, setMode] = useState<'sets' | 'bases'>('sets')
  const [pick, setPick] = useState(3)
  const [n, setN] = useState(13)
  const ex = EXAMPLES[pick]
  const bits = n.toString(2).padStart(8, '0').split('')

  return (
    <WidgetFrame
      title={mode === 'sets' ? 'The family of numbers' : 'Number systems: same number, different bases'}
      actions={<Segmented value={mode} onChange={setMode} options={[{ value: 'sets', label: 'Number sets' }, { value: 'bases', label: 'Bases' }]} />}
    >
      {mode === 'sets' ? (
        <div className="grid gap-4 md:grid-cols-[1.1fr_1fr]">
          <div className="relative">
            {SETS.map((s, i) => {
              const inset = (4 - i) * 0
              const active = ex.set <= i
              return (
                <div
                  key={s.name}
                  className="absolute rounded-2xl border-2 transition-all duration-500"
                  style={{
                    inset: `${(4 - i) * 26 + inset}px ${(4 - i) * 30}px ${(4 - i) * 10}px ${(4 - i) * 30}px`,
                    borderColor: COLORS[i],
                    background: active ? `color-mix(in srgb, ${COLORS[i]} 10%, transparent)` : 'transparent',
                    opacity: active ? 1 : 0.35,
                  }}
                >
                  <div className="px-2 pt-1 text-xs font-semibold" style={{ color: COLORS[i] }}>
                    <TeX tex={s.sym} /> {s.name}
                  </div>
                </div>
              )
            })}
            <div className="relative h-[250px]">
              <div
                className="absolute left-1/2 top-[64%] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-ink px-3 py-1.5 text-lg font-semibold text-bg shadow-xl transition-all"
                key={pick}
              >
                <TeX tex={ex.tex} />
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-sm text-muted">Pick a number to see the smallest set it belongs to. Each set sits inside the next.</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((e, i) => (
                <button
                  key={e.label}
                  type="button"
                  onClick={() => setPick(i)}
                  className={`rounded-lg border px-3 py-1 text-sm transition ${i === pick ? 'border-accent bg-accent/15 text-ink' : 'border-line text-muted hover:text-ink'}`}
                >
                  {e.label}
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-line bg-surface-2/50 p-3 text-sm">
              <div className="font-semibold" style={{ color: COLORS[ex.set] }}>
                Smallest set: <TeX tex={SETS[ex.set].sym} /> ({SETS[ex.set].name})
              </div>
              <p className="mt-1 text-muted">{ex.note}</p>
            </div>
            <NumberLine value={ex.value} />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <Slider label="Number (decimal)" value={n} min={0} max={255} step={1} onChange={setN} />
          <div>
            <div className="mb-1 text-xs uppercase tracking-wider text-muted">Binary: click a bit to flip it</div>
            <div className="flex flex-wrap gap-1.5">
              {bits.map((b, i) => {
                const weight = 2 ** (7 - i)
                return (
                  <button
                    key={i}
                    type="button"
                    aria-label={`bit worth ${weight}, currently ${b}`}
                    onClick={() => setN(n ^ weight)}
                    className={`flex w-12 flex-col items-center rounded-lg border py-1 font-mono transition ${b === '1' ? 'border-accent bg-accent/20 text-ink' : 'border-line text-muted'}`}
                  >
                    <span className="text-lg">{b}</span>
                    <span className="text-[10px]">{weight}</span>
                  </button>
                )
              })}
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl border border-line p-3"><div className="text-xs text-muted">Decimal (base 10)</div><div className="font-mono text-xl">{n}</div></div>
            <div className="rounded-xl border border-line p-3"><div className="text-xs text-muted">Binary (base 2)</div><div className="font-mono text-xl">{n.toString(2)}</div></div>
            <div className="rounded-xl border border-line p-3"><div className="text-xs text-muted">Hexadecimal (base 16)</div><div className="font-mono text-xl">{n.toString(16).toUpperCase()}</div></div>
          </div>
          <p className="text-sm text-muted">
            <TeX tex={`${n} = ${bits.map((b, i) => (b === '1' ? 2 ** (7 - i) : null)).filter((v) => v !== null).join(' + ') || '0'}`} />. Computers store every audio sample and pixel as binary numbers like these.
          </p>
        </div>
      )}
    </WidgetFrame>
  )
}

function NumberLine({ value }: { value: number }) {
  const min = -4
  const max = 4
  const pos = (v: number) => ((v - min) / (max - min)) * 100
  return (
    <div className="pt-2">
      <div className="relative h-10">
        <div className="absolute left-0 right-0 top-4 h-0.5 bg-line" />
        {Array.from({ length: 9 }, (_, i) => i + min).map((t) => (
          <div key={t} className="absolute top-2.5 -translate-x-1/2 text-center" style={{ left: `${pos(t)}%` }}>
            <div className="mx-auto h-3 w-0.5 bg-line" />
            <div className="text-[10px] text-muted">{t}</div>
          </div>
        ))}
        {isFinite(value) ? (
          <div className="absolute top-2 h-4 w-4 -translate-x-1/2 rounded-full bg-accent-2 shadow-lg shadow-accent-2/40 transition-all duration-500" style={{ left: `${pos(value)}%` }} />
        ) : (
          <div className="absolute right-0 top-[-6px] text-xs text-c5">not on the line ↑ lives in the complex plane</div>
        )}
      </div>
    </div>
  )
}
