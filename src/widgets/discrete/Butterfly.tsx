import { useEffect, useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, PlayPause, Segmented } from '../../components/ui/controls'
import { TeX } from '../../components/ui/TeX'
import { fftTrace } from '../../math/fft'
import { dft } from '../../math/dft'
import { fmt } from '../common'

const DEFAULT_INPUT: Record<number, number[]> = {
  4: [1, 2, 3, 4],
  8: [1, 1, 1, 1, 0, 0, 0, 0],
  16: Array.from({ length: 16 }, (_, n) => +Math.cos((2 * Math.PI * 3 * n) / 16).toFixed(3)),
}

const c = (v: [number, number], d = 2) => {
  const re = Math.abs(v[0]) < 0.005 ? 0 : v[0]
  const im = Math.abs(v[1]) < 0.005 ? 0 : v[1]
  if (im === 0) return fmt(re, d)
  if (re === 0) return `${fmt(im, d)}i`
  return `${fmt(re, d)}${im < 0 ? '−' : '+'}${fmt(Math.abs(im), d)}i`
}

/**
 * Radix-2 decimation-in-time signal-flow graph. Step through every butterfly:
 *   top' = top + W·bottom,  bottom' = top − W·bottom,  W = e^{−i2πk/size}
 */
export default function Butterfly({ input }: { input?: number[] }) {
  const [N, setN] = useState<4 | 8 | 16>(input && [4, 8, 16].includes(input.length) ? (input.length as 4 | 8 | 16) : 8)
  const x = input && input.length === N ? input : DEFAULT_INPUT[N]
  const trace = useMemo(() => fftTrace(x), [x])
  const flat = useMemo(() => trace.stages.flatMap((s, si) => s.map((b) => ({ ...b, stage: si }))), [trace])
  const [step, setStep] = useState(0) // number of butterflies completed
  const [playing, setPlaying] = useState(false)
  useEffect(() => setStep(0), [N, input])
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setStep((s) => (s >= flat.length ? (setPlaying(false), s) : s + 1)), 900)
    return () => window.clearInterval(id)
  }, [playing, flat.length])

  const stages = trace.stages.length
  const perStage = N / 2
  const doneStages = Math.floor(step / perStage)
  const cur = step < flat.length ? flat[step] : null
  // value at (column, row): column 0 = bit-reversed input, column s+1 = after stage s (only if reached)
  const valueAt = (col: number, row: number): [number, number] | null => {
    if (col === 0) return trace.values[0][row]
    const s = col - 1
    if (s < doneStages) return trace.values[col][row]
    if (s === doneStages) {
      const done = flat.slice(s * perStage, step)
      const hit = done.find((b) => b.top === row || b.bottom === row)
      if (hit) return hit.top === row ? hit.outTop : hit.outBottom
    }
    return null
  }
  const exact = useMemo(() => dft(x), [x])

  const W = 720
  const rowH = N === 16 ? 26 : 44
  const H = N * rowH + 40
  const colX = (col: number) => 60 + (col * (W - 150)) / stages
  const rowY = (row: number) => 30 + row * rowH
  const showVals = N <= 8

  return (
    <WidgetFrame
      title="Butterfly diagram, step by step"
      actions={
        <>
          {!input && <Segmented size="sm" value={String(N)} onChange={(v) => { setN(Number(v) as 4 | 8 | 16); setPlaying(false) }} options={[{ value: '4', label: 'N = 4' }, { value: '8', label: 'N = 8' }, { value: '16', label: 'N = 16' }]} />}
          <Button variant="ghost" onClick={() => { setStep(0); setPlaying(false) }}>Reset</Button>
          <Button onClick={() => setStep((s) => Math.min(flat.length, s + 1))} disabled={step >= flat.length} variant="primary">Next butterfly</Button>
          <Button variant="ghost" onClick={() => setStep(flat.length)}>Finish</Button>
          <PlayPause playing={playing} onToggle={() => setPlaying(!playing)} />
        </>
      }
      footer={
        <div className="space-y-2">
          <div>Input x = [{x.map((v) => fmt(v, 2)).join(', ')}]. Butterflies done: {step} / {flat.length} ({stages} stages × {perStage} butterflies).</div>
          {step >= flat.length && (
            <div className="text-good">
              ✓ Finished. The outputs equal the direct DFT: max difference {Math.max(...trace.values[stages].map((v, k) => Math.hypot(v[0] - exact.re[k], v[1] - exact.im[k]))).toExponential(1)}.
            </div>
          )}
        </div>
      }
    >
      <div className="grid gap-4 2xl:grid-cols-[1fr_280px]">
        <div className="overflow-x-auto">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[520px]" role="img" aria-label={`FFT butterfly diagram for N = ${N}`}>
            {Array.from({ length: stages + 1 }, (_, col) => (
              <text key={col} x={colX(col)} y={14} textAnchor="middle" fontSize="11" fill="var(--muted)">{col === 0 ? 'bit-reversed input' : `stage ${col}`}</text>
            ))}
            {flat.map((b, i) => {
              const x0 = colX(b.stage)
              const x1 = colX(b.stage + 1)
              const active = i === step
              const done = i < step
              const stroke = active ? 'var(--accent)' : done ? 'var(--c5)' : 'var(--border)'
              const sw = active ? 2.6 : 1.2
              return (
                <g key={i} opacity={done || active ? 1 : 0.55}>
                  <line x1={x0} y1={rowY(b.top)} x2={x1} y2={rowY(b.top)} stroke={stroke} strokeWidth={sw} />
                  <line x1={x0} y1={rowY(b.bottom)} x2={x1} y2={rowY(b.bottom)} stroke={stroke} strokeWidth={sw} />
                  <line x1={x0} y1={rowY(b.bottom)} x2={x1} y2={rowY(b.top)} stroke={stroke} strokeWidth={sw} />
                  <line x1={x0} y1={rowY(b.top)} x2={x1} y2={rowY(b.bottom)} stroke={stroke} strokeWidth={sw} />
                  {b.k > 0 && (
                    <text x={x0 + 14} y={rowY(b.bottom) - 4} fontSize="10" fill={active ? 'var(--accent)' : 'var(--c3)'}>
                      W<tspan fontSize="7" dy="3">{b.size}</tspan><tspan fontSize="7" dy="-8">{b.k}</tspan>
                    </text>
                  )}
                </g>
              )
            })}
            {Array.from({ length: stages + 1 }, (_, col) =>
              Array.from({ length: N }, (_, row) => {
                const v = valueAt(col, row)
                const isCur = cur && ((col === cur.stage && (row === cur.top || row === cur.bottom)) || (col === cur.stage + 1 && (row === cur.top || row === cur.bottom)))
                return (
                  <g key={`${col}-${row}`}>
                    <circle cx={colX(col)} cy={rowY(row)} r={N === 16 ? 4 : 6} fill={v ? (isCur ? 'var(--accent)' : 'var(--c1)') : 'var(--surface-2)'} stroke="var(--border)" />
                    {col === 0 && <text x={colX(0) - 12} y={rowY(row) + 4} fontSize="11" textAnchor="end" fill="var(--text)">x[{trace.order[row]}]</text>}
                    {col === stages && <text x={colX(stages) + 12} y={rowY(row) + 4} fontSize="11" fill="var(--text)">X[{row}]</text>}
                    {showVals && v && (
                      <text x={colX(col) + (col === stages ? 44 : 8)} y={rowY(row) + 16} fontSize="9.5" fill="var(--muted)">{c(v)}</text>
                    )}
                  </g>
                )
              }),
            )}
          </svg>
        </div>
        <div className="grid items-center gap-3 text-sm sm:grid-cols-[auto_1fr] 2xl:grid-cols-1">
          {cur ? (
            <>
              <TwiddleCircle k={cur.k} size={cur.size} />
              <div className="space-y-2">
              <div className="text-xs uppercase tracking-wider text-muted">Stage {cur.stage + 1}, butterfly {(step % perStage) + 1}</div>
              <TeX block tex={`W = e^{-i2\\pi\\cdot ${cur.k}/${cur.size}} = ${c([cur.twRe, cur.twIm], 3).replace('−', '-')}`} />
              <div className="space-y-1 rounded-xl border border-line p-3 font-mono text-xs">
                <div>a = node {cur.top}: {c(cur.inTop)}</div>
                <div>b = node {cur.bottom}: {c(cur.inBottom)}</div>
                <div className="pt-1 text-c5">a + W·b = {c(cur.outTop)}</div>
                <div className="text-c4">a − W·b = {c(cur.outBottom)}</div>
              </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-line p-3 sm:col-span-2 2xl:col-span-1">
              <div className="mb-2 text-xs uppercase tracking-wider text-muted">Output spectrum</div>
              <div className="grid grid-cols-2 gap-1 font-mono text-xs">
                {trace.values[stages].map((v, k) => <div key={k}>X[{k}] = {c(v)}</div>)}
              </div>
            </div>
          )}
        </div>
      </div>
    </WidgetFrame>
  )
}

function TwiddleCircle({ k, size }: { k: number; size: number }) {
  const R = 46
  return (
    <svg viewBox="-60 -60 120 120" className="mx-auto h-32 w-32" role="img" aria-label={`Twiddle factor ${k} of ${size} on the unit circle`}>
      <circle r={R} fill="none" stroke="var(--border)" />
      <line x1={-55} x2={55} stroke="var(--axis)" />
      <line y1={-55} y2={55} stroke="var(--axis)" />
      {Array.from({ length: size }, (_, j) => {
        const a = (-2 * Math.PI * j) / size
        return <circle key={j} cx={R * Math.cos(a)} cy={-R * Math.sin(a)} r={j === k ? 5 : 2.5} fill={j === k ? 'var(--accent)' : 'var(--muted)'} />
      })}
      <line x1={0} y1={0} x2={R * Math.cos((-2 * Math.PI * k) / size)} y2={-R * Math.sin((-2 * Math.PI * k) / size)} stroke="var(--accent)" strokeWidth="2" />
    </svg>
  )
}
