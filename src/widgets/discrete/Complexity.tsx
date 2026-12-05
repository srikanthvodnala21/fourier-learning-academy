import { useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Slider, Readout, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { dft } from '../../math/dft'
import { fft } from '../../math/fft'

const fmtBig = (v: number) => (v >= 1e9 ? `${(v / 1e9).toFixed(2)} billion` : v >= 1e6 ? `${(v / 1e6).toFixed(2)} million` : v >= 1e3 ? `${(v / 1e3).toFixed(1)} thousand` : String(Math.round(v)))

/** Operation counts N² vs (N/2)·log₂N, plus a real timing race in the browser. */
export default function Complexity() {
  const [logN, setLogN] = useState(10)
  const [bench, setBench] = useState<{ N: number; dft: number; fft: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const N = 2 ** logN
  const dOps = N * N
  const fOps = (N / 2) * logN
  const xs = Array.from({ length: 17 }, (_, i) => i + 1)
  const run = () => {
    setBusy(true)
    setTimeout(() => {
      const n = Math.min(N, 4096)
      const x = Array.from({ length: n }, () => Math.random())
      const t0 = performance.now()
      dft(x)
      const t1 = performance.now()
      let reps = 0
      const t2 = performance.now()
      while (performance.now() - t2 < 50 || reps < 3) {
        fft(x)
        reps++
      }
      const t3 = performance.now()
      setBench({ N: n, dft: t1 - t0, fft: (t3 - t2) / reps })
      setBusy(false)
    }, 30)
  }
  return (
    <WidgetFrame
      title="How much work? O(N²) versus O(N log N)"
      controls={
        <>
          <Slider label="Signal length N" value={logN} min={2} max={20} step={1} onChange={setLogN} format={(v) => `2^${v} = ${(2 ** v).toLocaleString()}`} />
          <div className="flex items-end gap-2">
            <Button variant="primary" onClick={run} disabled={busy}>{busy ? 'Running…' : `Race them in your browser (N = ${Math.min(N, 4096).toLocaleString()})`}</Button>
          </div>
        </>
      }
      footer={
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Readout label="DFT multiplications N²" value={fmtBig(dOps)} color="var(--c4)" />
            <Readout label="FFT multiplications (N/2)log₂N" value={fmtBig(fOps)} color="var(--c5)" />
            <Readout label="Speed-up" value={`${fmtBig(dOps / fOps)}×`} color="var(--c3)" />
            <Readout label="At 1 billion ops/s, DFT takes" value={dOps / 1e9 > 60 ? `${(dOps / 1e9 / 60).toFixed(1)} min` : `${(dOps / 1e9).toPrecision(2)} s`} />
          </div>
          {bench && (
            <div className="grid grid-cols-3 gap-2">
              <Readout label={`Measured DFT, N=${bench.N}`} value={`${bench.dft.toFixed(1)} ms`} color="var(--c4)" />
              <Readout label="Measured FFT" value={`${bench.fft < 1 ? bench.fft.toFixed(3) : bench.fft.toFixed(1)} ms`} color="var(--c5)" />
              <Readout label="Measured speed-up" value={`${(bench.dft / bench.fft).toFixed(0)}×`} color="var(--c3)" />
            </div>
          )}
        </div>
      }
    >
      <Legend items={[{ label: 'DFT: N²', color: 'var(--c4)' }, { label: 'FFT: (N/2)·log₂N', color: 'var(--c5)' }]} />
      <Plot
        ariaLabel="Operation count versus N on logarithmic axes"
        xDomain={[1, 20]}
        yDomain={[0, 12.5]}
        xTicks={xs.filter((v) => v % 2 === 0).map((v) => ({ value: v, label: v <= 10 ? String(2 ** v) : `2^${v}` }))}
        yTicks={[0, 3, 6, 9, 12].map((v) => ({ value: v, label: v === 0 ? '1' : `10^${v}` }))}
        series={[
          { fn: (l) => Math.log10(2 ** (2 * l)), color: 'c4', width: 3 },
          { fn: (l) => Math.log10(2 ** (l - 1) * l), color: 'c5', width: 3 },
        ]}
        markers={[{ x: logN, y: Math.log10(dOps), color: 'c4' }, { x: logN, y: Math.log10(fOps), color: 'c5' }]}
        vlines={[{ at: logN, color: 'muted' }]}
        xLabel="N (log scale)"
        yLabel="operations (log scale)"
        zoom="none"
        height={260}
      />
    </WidgetFrame>
  )
}
