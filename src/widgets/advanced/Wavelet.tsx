import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Readout, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { morletCwt, haarDwt, haarIdwt } from '../../math/wavelets'
import { stft } from '../../math/stft'
import { HeatmapView } from './HeatmapView'
import { rng, gaussian } from '../../math/util'
import { fmt } from '../common'

const FS = 512
const N = 1024
const DUR = N / FS
const test = (t: number) => (t < 1 ? Math.sin(2 * Math.PI * 12 * t) : Math.sin(2 * Math.PI * 60 * t)) * 0.8 + (Math.abs(t - 0.5) < 0.004 ? 2 : 0) + (Math.abs(t - 1.5) < 0.004 ? -2 : 0)

/** Continuous (Morlet) wavelet scalogram vs STFT, and a Haar DWT with threshold denoising. */
export default function Wavelet({ mode: initial = 'cwt', compare = false }: { mode?: 'cwt' | 'dwt'; compare?: boolean }) {
  const [mode, setMode] = useState(initial)
  const [win, setWin] = useState(6)
  const [levels, setLevels] = useState(4)
  const [thr, setThr] = useState(0.4)
  const x = useMemo(() => Float64Array.from({ length: N }, (_, n) => test(n / FS)), [])
  const freqs = useMemo(() => Array.from({ length: 56 }, (_, i) => 4 * Math.pow(200 / 4, i / 55)), [])
  const cwt = useMemo(() => {
    if (mode !== 'cwt') return null
    const rows = morletCwt(x, FS, freqs)
    // transpose into time columns, downsample in time to 256 columns
    const cols: Float32Array[] = []
    const step = N / 256
    let mx = 0
    rows.forEach((r) => r.forEach((v) => (mx = Math.max(mx, v))))
    for (let c = 0; c < 256; c++) {
      const col = new Float32Array(freqs.length)
      for (let f = 0; f < freqs.length; f++) col[f] = rows[f][Math.floor(c * step)] / mx
      cols.push(col)
    }
    return cols
  }, [mode, x, freqs])
  const spec = useMemo(() => {
    if (mode !== 'cwt') return null
    const S = stft(x, FS, 2 ** win, Math.max(1, 2 ** win / 8), 'hann')
    return { cols: S.frames.map((f) => f.subarray(0, Math.ceil(200 / S.binHz))), max: S.maxDb, binHz: S.binHz }
  }, [mode, x, win])

  // DWT on a noisy step + bump signal
  const noisy = useMemo(() => {
    const r = rng(7)
    return Float64Array.from({ length: 512 }, (_, n) => (n > 180 && n < 330 ? 1 : 0) + 0.6 * Math.exp(-(((n - 420) / 12) ** 2)) + 0.15 * gaussian(r))
  }, [])
  const dwt = useMemo(() => {
    if (mode !== 'dwt') return null
    const d = haarDwt(noisy, levels)
    const kept = d.details.map((arr) => arr.map((v) => (Math.abs(v) < thr ? 0 : v)))
    const zeroed = kept.reduce((s, a, i) => s + a.filter((v, j) => v === 0 && d.details[i][j] !== 0).length, 0)
    const total = d.details.reduce((s, a) => s + a.length, 0)
    return { d, rec: haarIdwt(kept, d.approximation), zeroed, total }
  }, [mode, noisy, levels, thr])

  return (
    <WidgetFrame
      title={mode === 'cwt' ? 'Continuous wavelet transform (Morlet)' : 'Discrete wavelet transform (Haar) and denoising'}
      actions={<Segmented size="sm" value={mode} onChange={setMode} options={[{ value: 'cwt', label: 'Continuous (scalogram)' }, { value: 'dwt', label: 'Discrete (Haar)' }]} />}
      controls={
        mode === 'cwt' ? (
          compare ? <Slider label="STFT window (for comparison)" value={win} min={4} max={9} step={1} onChange={setWin} format={(v) => `${2 ** v} samples`} /> : undefined
        ) : (
          <>
            <Slider label="Decomposition levels" value={levels} min={1} max={6} step={1} onChange={setLevels} />
            <Slider label="Threshold (zero small details)" value={thr} min={0} max={1.5} step={0.01} onChange={setThr} />
          </>
        )
      }
      footer={
        mode === 'cwt' ? (
          'Test signal: 12 Hz for 1 s, then 60 Hz, plus two sharp clicks. The wavelet view (log frequency axis) is sharp in time at high frequencies (clicks are thin vertical lines) and sharp in frequency at low frequencies. A single STFT window cannot do both.'
        ) : dwt ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Readout label="Detail coefficients zeroed" value={`${dwt.zeroed} / ${dwt.total}`} />
            <Readout label="Kept" value={`${fmt((100 * (dwt.total - dwt.zeroed)) / dwt.total, 1)}%`} color="var(--c5)" />
            <Readout label="Idea" value="noise = many small coefficients" mono={false} />
          </div>
        ) : null
      }
    >
      {mode === 'cwt' && cwt && spec ? (
        <div className={`grid gap-3 ${compare ? 'lg:grid-cols-2' : ''}`}>
          <div>
            <div className="mb-1 text-xs uppercase tracking-wider text-muted">Wavelet scalogram (log frequency)</div>
            <HeatmapView columns={cwt} range={[0, 1]} duration={DUR} fMin={4} fMax={200} logY yTicks={[5, 10, 20, 50, 100, 200]} ariaLabel="Wavelet scalogram" height={240} />
          </div>
          {compare && (
            <div>
              <div className="mb-1 text-xs uppercase tracking-wider text-muted">STFT spectrogram ({2 ** win} samples, linear frequency)</div>
              <HeatmapView columns={spec.cols} range={[spec.max - 50, spec.max]} duration={DUR} fMax={spec.cols[0].length * spec.binHz} ariaLabel="STFT spectrogram" height={240} />
            </div>
          )}
          <div className={compare ? 'lg:col-span-2' : ''}>
            <Plot ariaLabel="Test signal" xDomain={[0, DUR]} yDomain={[-2.3, 2.3]} series={[{ x: Array.from({ length: N }, (_, n) => n / FS), y: x, color: 'c1', width: 1.2 }]} height={110} zoom="x" />
          </div>
        </div>
      ) : dwt ? (
        <div className="grid gap-3">
          <Legend items={[{ label: 'noisy input', color: 'var(--muted)' }, { label: 'denoised reconstruction', color: 'var(--c5)' }]} />
          <Plot ariaLabel="Noisy signal and wavelet-denoised reconstruction" xDomain={[0, 512]} yDomain={[-0.6, 1.6]} height={200} zoom="x"
            series={[{ x: Array.from({ length: 512 }, (_, i) => i), y: noisy, color: 'muted', width: 1, alpha: 0.6 }, { x: Array.from({ length: 512 }, (_, i) => i), y: dwt.rec, color: 'c5', width: 2.5 }]} />
          <div className="grid gap-2 sm:grid-cols-2">
            {dwt.d.details.map((arr, i) => (
              <div key={i}>
                <div className="text-xs text-muted">Level {i + 1} details ({arr.length} coeffs, finer → coarser)</div>
                <Plot ariaLabel={`Level ${i + 1} detail coefficients`} xDomain={[-1, arr.length]} yDomain={[-1.6, 1.6]} height={80} zoom="none"
                  series={[{ kind: 'stem', x: Array.from({ length: arr.length }, (_, j) => j), y: arr, color: 'c2', radius: arr.length > 64 ? 1 : 2 }]} hlines={[{ at: thr, color: 'c4' }, { at: -thr, color: 'c4' }]} />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </WidgetFrame>
  )
}
