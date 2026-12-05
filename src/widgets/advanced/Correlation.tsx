import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Segmented, Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { crossCorrelate } from '../../math/filters'
import { rng, gaussian } from '../../math/util'

const L = 600
const TEMPLATES = {
  chirp: { label: 'Chirp', make: () => Array.from({ length: 80 }, (_, n) => Math.sin(2 * Math.PI * (0.02 * n + 0.0025 * n * n))) },
  barker: { label: 'Barker-13 code', make: () => [1, 1, 1, 1, 1, -1, -1, 1, 1, -1, 1, -1, 1].flatMap((b) => Array(6).fill(b)) },
  tone: { label: 'Plain tone', make: () => Array.from({ length: 80 }, (_, n) => Math.sin((2 * Math.PI * n) / 10)) },
}
type K = keyof typeof TEMPLATES

/** Hide a known pattern in noise at an unknown delay; cross-correlation finds it as a peak. */
export default function Correlation() {
  const [k, setK] = useState<K>('chirp')
  const [noise, setNoise] = useState(0.8)
  const [delay, setDelay] = useState(247)
  const [seed, setSeed] = useState(1)
  const tpl = useMemo(() => TEMPLATES[k].make(), [k])
  const rx = useMemo(() => {
    const r = rng(seed)
    const out = Array.from({ length: L }, () => noise * gaussian(r))
    tpl.forEach((v, i) => (out[delay + i] += v))
    return out
  }, [tpl, noise, delay, seed])
  const corr = useMemo(() => crossCorrelate(rx, tpl, L - tpl.length), [rx, tpl])
  const found = corr.indexOf(Math.max(...corr))
  const n = Array.from({ length: L }, (_, i) => i)
  return (
    <WidgetFrame
      title="Correlation: finding a known pattern in noise"
      actions={
        <>
          <Segmented size="sm" value={k} onChange={setK} options={(Object.keys(TEMPLATES) as K[]).map((v) => ({ value: v, label: TEMPLATES[v].label }))} />
          <Button onClick={() => { setDelay(40 + Math.floor(Math.random() * (L - tpl.length - 60))); setSeed((s) => s + 1) }}>Hide it somewhere else</Button>
        </>
      }
      controls={<Slider label="Noise level" value={noise} min={0} max={2.5} step={0.05} onChange={setNoise} />}
      footer={
        <div className="grid grid-cols-3 gap-2">
          <Readout label="True delay" value={`${delay} samples`} />
          <Readout label="Correlation peak at" value={`${found} samples`} color={found === delay ? 'var(--good)' : 'var(--bad)'} />
          <Readout label="Result" value={found === delay ? '✓ found' : '✗ fooled by noise'} mono={false} color={found === delay ? 'var(--good)' : 'var(--bad)'} />
        </div>
      }
    >
      <TeX block tex="r[\ell] = \sum_n \text{received}[n+\ell]\cdot \text{template}[n] \qquad(\text{like convolution, but without flipping})" />
      <div className="grid gap-2">
        <div className="text-xs uppercase tracking-wider text-muted">Template (what we are looking for)</div>
        <Plot ariaLabel="Template" xDomain={[0, tpl.length]} yDomain={[-1.4, 1.4]} height={80} zoom="none" series={[{ x: tpl.map((_, i) => i), y: tpl, color: 'c3', width: 1.8 }]} />
        <div className="text-xs uppercase tracking-wider text-muted">Received signal: can you spot it by eye?</div>
        <Plot ariaLabel="Noisy received signal" xDomain={[0, L]} yDomain={[-4, 4]} height={130} zoom="x" series={[{ x: n, y: rx, color: 'c1', width: 1 }]} bands={[{ x0: found, x1: found + tpl.length, color: 'c5', alpha: 0.15 }]} />
        <div className="text-xs uppercase tracking-wider text-muted">Cross-correlation: one clear peak</div>
        <Plot ariaLabel="Cross-correlation" xDomain={[0, L]} yDomain={[Math.min(...corr) * 1.1, Math.max(...corr) * 1.15]} height={130} zoom="x" series={[{ x: Array.from(corr, (_, i) => i), y: Array.from(corr), color: 'c5', width: 1.5 }]} markers={[{ x: found, y: corr[found], color: 'c3', label: `peak at ${found}` }]} />
      </div>
    </WidgetFrame>
  )
}
