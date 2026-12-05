import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { fft } from '../../math/fft'
import { fmt } from '../common'

/** Which real frequency does each bin represent? A tone on a bin is crisp; between bins it leaks. */
export default function FrequencyBins() {
  const [logN, setLogN] = useState(5)
  const [fs, setFs] = useState(64)
  const [f, setF] = useState(8)
  const N = 2 ** logN
  const df = fs / N
  const { ts, xs, ks, mags, freqs } = useMemo(() => {
    const ts = Array.from({ length: N }, (_, n) => n / fs)
    const xs = ts.map((t) => Math.cos(2 * Math.PI * f * t))
    const X = fft(xs)
    const ks = Array.from({ length: N }, (_, k) => k)
    const mags = ks.map((k) => Math.hypot(X.re[k], X.im[k]))
    const freqs = ks.map((k) => (k <= N / 2 ? k * df : (k - N) * df))
    return { ts, xs, ks, mags, freqs }
  }, [N, fs, f, df])
  const onBin = Math.abs(f / df - Math.round(f / df)) < 1e-9
  const peakBin = ks.slice(0, N / 2 + 1).reduce((b, k) => (mags[k] > mags[b] ? k : b), 0)
  return (
    <WidgetFrame
      title="Frequency bins: bin k means k·fs/N hertz"
      controls={
        <>
          <Slider label="Number of samples N" value={logN} min={3} max={7} step={1} onChange={setLogN} format={(v) => String(2 ** v)} />
          <Slider label="Sampling rate fs" value={fs} min={16} max={128} step={8} onChange={setFs} unit="Hz" />
          <Slider label="Tone frequency f" value={f} min={0} max={fs / 2} step={0.25} onChange={setF} unit="Hz" />
        </>
      }
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Bin spacing Δf = fs/N" value={`${fmt(df, 3)} Hz`} />
          <Readout label="Tone falls at bin" value={fmt(f / df, 2)} color={onBin ? 'var(--good)' : 'var(--c3)'} />
          <Readout label="Tallest bin" value={`k = ${peakBin} → ${fmt(peakBin * df, 2)} Hz`} />
          <Readout label="Nyquist bin N/2" value={`${N / 2} → ${fmt(fs / 2, 1)} Hz`} />
        </div>
      }
    >
      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">{N} samples of cos(2π·{fmt(f, 2)}·t)</div>
          <Plot ariaLabel="Samples" xDomain={[-0.5 / fs, (N - 0.5) / fs]} yDomain={[-1.3, 1.3]} series={[{ fn: (t) => Math.cos(2 * Math.PI * f * t), color: 'muted', width: 1, alpha: 0.5 }, { kind: 'stem', x: ts, y: xs, color: 'c1', radius: 2.5 }]} xLabel="t (s)" height={200} zoom="x" />
        </div>
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">|X[k]| plotted against bin frequency (negative frequencies are bins above N/2)</div>
          <Plot ariaLabel="Spectrum by bin frequency" xDomain={[-fs / 2 - df, fs / 2 + df]} yDomain={[0, N * 0.6]} series={[{ kind: 'stem', x: freqs, y: mags, color: onBin ? 'c5' : 'c3', radius: 3 }]} xLabel="frequency (Hz)" height={200} zoom="x" vlines={[{ at: f, color: 'c4', label: 'true f' }, { at: -f, color: 'c4' }]} />
        </div>
      </div>
      <p className="mt-2 text-sm text-muted">
        {onBin
          ? `The tone completes a whole number of cycles in the window, so it lands exactly on bin ${Math.round(f / df)} (and its mirror). All other bins are zero.`
          : 'The tone falls between two bins, so its energy leaks into neighbouring bins. This is spectral leakage, and windowing (Module 8) reduces it.'}
      </p>
    </WidgetFrame>
  )
}
