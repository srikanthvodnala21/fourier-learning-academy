import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { fmt } from '../common'

const SERIES = {
  geometric: { label: 'Geometric ½ⁿ', tex: '\\sum_{n=1}^{N} \\frac{1}{2^n}', term: (n: number) => 1 / 2 ** n, termTex: (n: number) => `\\tfrac{1}{${2 ** n}}`, limit: 1, verdict: 'converges to 1' },
  basel: { label: '1/n²', tex: '\\sum_{n=1}^{N} \\frac{1}{n^2}', term: (n: number) => 1 / (n * n), termTex: (n: number) => `\\tfrac{1}{${n * n}}`, limit: Math.PI ** 2 / 6, verdict: 'converges to π²/6 ≈ 1.6449' },
  leibniz: { label: 'Alternating odd', tex: '\\sum_{n=0}^{N-1} \\frac{(-1)^n}{2n+1}', term: (n: number) => (n % 2 ? -1 : 1) / (2 * (n - 1) + 1), termTex: (n: number) => `${n % 2 ? '' : '-'}\\tfrac{1}{${2 * (n - 1) + 1}}`, limit: Math.PI / 4, verdict: 'converges (slowly) to π/4 ≈ 0.7854' },
  harmonic: { label: 'Harmonic 1/n', tex: '\\sum_{n=1}^{N} \\frac{1}{n}', term: (n: number) => 1 / n, termTex: (n: number) => `\\tfrac{1}{${n}}`, limit: NaN, verdict: 'diverges: it grows without limit, even though the terms shrink' },
}
type Key = keyof typeof SERIES

/** Terms of a sequence (bars) and partial sums of the series (line), with Σ expanded. */
export default function SeriesExplorer() {
  const [k, setK] = useState<Key>('geometric')
  const [N, setN] = useState(6)
  const S = SERIES[k]
  const { idx, terms, sums } = useMemo(() => {
    const idx: number[] = []
    const terms: number[] = []
    const sums: number[] = []
    let s = 0
    for (let n = 1; n <= N; n++) {
      s += S.term(n)
      idx.push(n)
      terms.push(S.term(n))
      sums.push(s)
    }
    return { idx, terms, sums }
  }, [S, N])
  const total = sums[sums.length - 1]
  const shown = Math.min(N, 5)
  const expansion = Array.from({ length: shown }, (_, i) => S.termTex(i + 1)).join(' + ').replace(/\+ -/g, '- ') + (N > shown ? ' + \\cdots' : '')
  const ymax = k === 'harmonic' ? Math.max(2, total * 1.15) : k === 'basel' ? 1.8 : 1.15
  return (
    <WidgetFrame
      title="Sequences and series"
      subtitle="Bars: the sequence of terms. Line: the running total (partial sums)."
      actions={<Segmented size="sm" value={k} onChange={setK} options={(Object.keys(SERIES) as Key[]).map((v) => ({ value: v, label: SERIES[v].label }))} />}
      controls={<Slider label="Number of terms N" value={N} min={1} max={60} step={1} onChange={setN} />}
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label={`Partial sum S_${N}`} value={fmt(total, 6)} color="var(--c3)" />
          <Readout label="Limit" value={isNaN(S.limit) ? '∞' : fmt(S.limit, 6)} color="var(--c5)" />
          <Readout label="Verdict" value={S.verdict} mono={false} />
        </div>
      }
    >
      <TeX block tex={`${S.tex} = ${expansion} = ${fmt(total, 5)}`} />
      <Plot
        ariaLabel="Terms and partial sums"
        xDomain={[0, N + 1]}
        yDomain={[k === 'leibniz' ? -0.5 : 0, ymax]}
        series={[
          { kind: 'bar', x: idx, y: terms, color: 'c2', barWidth: 0.6 },
          { kind: 'line', x: idx, y: sums, color: 'c3', width: 2.5 },
          { kind: 'points', x: idx, y: sums, color: 'c3', radius: 3 },
        ]}
        hlines={isNaN(S.limit) ? [] : [{ at: S.limit, color: 'c5', label: 'limit' }]}
        xLabel="n"
        height={250}
      />
    </WidgetFrame>
  )
}
