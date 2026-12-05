import { useState } from 'react'
import { LayoutGroup, motion } from 'motion/react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Segmented } from '../../components/ui/controls'
import { TeX } from '../../components/ui/TeX'

/** Split indices recursively into even / odd halves, `depth` times. */
function groups(N: number, depth: number): number[][] {
  let g: number[][] = [Array.from({ length: N }, (_, i) => i)]
  for (let d = 0; d < depth; d++) g = g.flatMap((arr) => [arr.filter((_, i) => i % 2 === 0), arr.filter((_, i) => i % 2 === 1)])
  return g
}

const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)', 'var(--accent)', 'var(--accent-2)']

/** Animated divide-and-conquer: x[n] splits into even- and odd-indexed halves until single samples remain. */
export default function FftDivide() {
  const [N, setN] = useState<8 | 16>(8)
  const [depth, setDepth] = useState(0)
  const levels = Math.log2(N)
  const g = groups(N, depth)
  return (
    <WidgetFrame
      title="Divide and conquer: even and odd samples"
      actions={
        <>
          <Segmented size="sm" value={String(N)} onChange={(v) => { setN(Number(v) as 8 | 16); setDepth(0) }} options={[{ value: '8', label: 'N = 8' }, { value: '16', label: 'N = 16' }]} />
          <Button onClick={() => setDepth(0)} variant="ghost">Reset</Button>
          <Button onClick={() => setDepth((d) => Math.min(levels, d + 1))} variant="primary" disabled={depth >= levels}>Split again</Button>
        </>
      }
      footer={
        depth === 0
          ? 'One DFT of size N. Press “Split again”.'
          : depth < levels
            ? `${g.length} DFTs of size ${N / g.length}. Each split halves the size and doubles the count, so there are log₂N = ${levels} levels.`
            : `Done: ${N} DFTs of size 1 (a 1-point DFT is just the sample itself). The final order is bit-reversed. Now the butterflies combine them back up in ${levels} stages.`
      }
    >
      <div className="mb-4 space-y-1">
        <TeX block tex="X[k] = \underbrace{\sum_{m} x[2m]\,e^{-i2\pi k m/(N/2)}}_{E[k]\text{: DFT of even samples}} \;+\; e^{-i2\pi k/N}\underbrace{\sum_{m} x[2m+1]\,e^{-i2\pi k m/(N/2)}}_{O[k]\text{: DFT of odd samples}}" />
      </div>
      <LayoutGroup>
        <div className="flex flex-wrap justify-center gap-3 py-4">
          {g.map((arr, gi) => (
            <motion.div layout key={`${depth}-${gi}`} className="flex gap-1 rounded-xl border border-dashed border-line p-1.5" style={{ borderColor: depth ? COLORS[gi % COLORS.length] : undefined }}>
              {arr.map((i) => (
                <motion.div
                  layout
                  layoutId={`x${N}-${i}`}
                  key={i}
                  transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                  className="flex h-11 w-11 flex-col items-center justify-center rounded-lg font-mono text-sm text-white shadow"
                  style={{ background: depth ? COLORS[gi % COLORS.length] : 'var(--accent)' }}
                >
                  x[{i}]
                  <span className="text-[9px] opacity-80">{i.toString(2).padStart(levels, '0')}</span>
                </motion.div>
              ))}
            </motion.div>
          ))}
        </div>
      </LayoutGroup>
      <div className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
        <div className="rounded-xl border border-line p-3"><div className="text-xs text-muted">Level</div><div className="font-mono text-lg">{depth} / {levels}</div></div>
        <div className="rounded-xl border border-line p-3"><div className="text-xs text-muted">Sub-DFTs at this level</div><div className="font-mono text-lg">{g.length} × size {N / g.length}</div></div>
        <div className="rounded-xl border border-line p-3"><div className="text-xs text-muted">Work to combine each level</div><div className="font-mono text-lg">≈ N = {N} operations</div></div>
      </div>
    </WidgetFrame>
  )
}
