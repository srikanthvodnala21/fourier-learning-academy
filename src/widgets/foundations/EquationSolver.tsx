import { useState } from 'react'
import { motion } from 'motion/react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Slider } from '../../components/ui/controls'
import { TeX } from '../../components/ui/TeX'

/** Balance-scale picture of a·x + b = c. The learner guesses x; the scale tilts until it balances. */
export default function EquationSolver() {
  const [a, setA] = useState(3)
  const [b, setB] = useState(4)
  const [c, setC] = useState(19)
  const [guess, setGuess] = useState(1)
  const left = a * guess + b
  const diff = left - c
  const tilt = Math.max(-14, Math.min(14, diff * 2))
  const solution = (c - b) / a
  const balanced = Math.abs(diff) < 1e-9
  const s = (v: number) => (v < 0 ? `- ${-v}` : `+ ${v}`)

  return (
    <WidgetFrame
      title="Solving an equation = keeping the scale balanced"
      subtitle="Whatever you do to one side, do to the other"
      controls={
        <>
          <Slider label={<>coefficient <TeX tex="a" /></>} value={a} min={1} max={6} step={1} onChange={setA} />
          <Slider label={<>constant <TeX tex="b" /></>} value={b} min={-6} max={10} step={1} onChange={setB} />
          <Slider label={<>right side <TeX tex="c" /></>} value={c} min={-10} max={30} step={1} onChange={setC} />
          <Slider label={<>your guess for <TeX tex="x" /></>} value={guess} min={-6} max={10} step={0.5} onChange={setGuess} />
        </>
      }
    >
      <div className="grid items-center gap-4 md:grid-cols-[1.2fr_1fr]">
        <svg viewBox="0 0 320 190" className="w-full" role="img" aria-label={`Balance scale, left side ${left}, right side ${c}`}>
          <polygon points="160,110 140,180 180,180" fill="var(--surface-2)" stroke="var(--border)" />
          <motion.g animate={{ rotate: tilt }} style={{ originX: '160px', originY: '100px' }} transition={{ type: 'spring', stiffness: 80, damping: 12 }}>
            <line x1="40" y1="100" x2="280" y2="100" stroke="var(--muted)" strokeWidth="4" strokeLinecap="round" />
            <line x1="60" y1="100" x2="60" y2="60" stroke="var(--muted)" strokeWidth="1.5" />
            <line x1="260" y1="100" x2="260" y2="60" stroke="var(--muted)" strokeWidth="1.5" />
            <rect x="15" y="40" width="90" height="22" rx="6" fill="color-mix(in srgb, var(--c1) 25%, transparent)" stroke="var(--c1)" />
            <text x="60" y="55" textAnchor="middle" fontSize="12" fill="var(--text)">{a}·{guess} {s(b)} = {+left.toFixed(2)}</text>
            <rect x="215" y="40" width="90" height="22" rx="6" fill="color-mix(in srgb, var(--c3) 25%, transparent)" stroke="var(--c3)" />
            <text x="260" y="55" textAnchor="middle" fontSize="12" fill="var(--text)">{c}</text>
          </motion.g>
          <circle cx="160" cy="100" r="5" fill="var(--accent)" />
          <text x="160" y="22" textAnchor="middle" fontSize="13" fill={balanced ? 'var(--good)' : 'var(--muted)'}>
            {balanced ? 'Balanced! x is a solution' : diff > 0 ? 'Left side too heavy, so try a smaller x' : 'Right side heavier, so try a bigger x'}
          </text>
        </svg>
        <ol className="space-y-2 text-sm">
          <li className="rounded-lg border border-line p-2"><TeX tex={`${a}x ${s(b)} = ${c}`} /> <span className="text-muted">the equation</span></li>
          <li className="rounded-lg border border-line p-2"><TeX tex={`${a}x = ${c} ${s(-b)} = ${c - b}`} /> <span className="text-muted">remove {b} from both sides</span></li>
          <li className="rounded-lg border border-line p-2"><TeX tex={`x = \\dfrac{${c - b}}{${a}} = ${+solution.toFixed(3)}`} /> <span className="text-muted">divide both sides by {a}</span></li>
        </ol>
      </div>
    </WidgetFrame>
  )
}
