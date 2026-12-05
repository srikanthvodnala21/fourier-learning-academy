import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Readout, Toggle, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { fft } from '../../math/fft'
import { makeWindow, WINDOW_FORMULAS, WINDOW_TYPES, type WindowType } from '../../math/windows'

const SIDELOBE: Record<WindowType, number> = { rectangular: -13.3, hann: -31.5, hamming: -42.7, blackman: -58.1 }
const MAINLOBE: Record<WindowType, number> = { rectangular: 2, hann: 4, hamming: 4, blackman: 6 }
const N = 64

/**
 * Window functions, spectral leakage and zero padding on one bench:
 * a tone (optionally plus a weak neighbour) is windowed, zero-padded and transformed.
 */
export default function Windows({ focus = 'windows' }: { focus?: 'windows' | 'leakage' | 'zeropad' }) {
  const [win, setWin] = useState<WindowType>(focus === 'leakage' ? 'rectangular' : 'hann')
  const [bin, setBin] = useState(focus === 'leakage' ? 10.5 : 10.3)
  const [weak, setWeak] = useState(focus === 'windows')
  const [pad, setPad] = useState(focus === 'zeropad' ? 4 : 8)
  const w = useMemo(() => makeWindow(win, N), [win])
  const x = useMemo(() => Array.from({ length: N }, (_, n) => Math.cos((2 * Math.PI * bin * n) / N) + (weak ? 0.01 * Math.cos((2 * Math.PI * (bin + 6) * n) / N) : 0)), [bin, weak])
  const xw = x.map((v, n) => v * w[n])
  const L = N * pad
  const spec = useMemo(() => {
    const padded = new Float64Array(L)
    xw.forEach((v, i) => (padded[i] = v))
    const X = fft(padded)
    const mags = Array.from({ length: L / 2 + 1 }, (_, k) => Math.hypot(X.re[k], X.im[k]))
    const peak = Math.max(...mags)
    return { f: mags.map((_, k) => (k * N) / L), db: mags.map((m) => Math.max(-100, 20 * Math.log10(m / peak + 1e-12))) }
  }, [xw, L])
  const raw = useMemo(() => {
    const X = fft(xw)
    const mags = Array.from({ length: N / 2 + 1 }, (_, k) => Math.hypot(X.re[k], X.im[k]))
    const peak = Math.max(...mags)
    return { f: mags.map((_, k) => k), db: mags.map((m) => Math.max(-100, 20 * Math.log10(m / peak + 1e-12))) }
  }, [xw])
  const n = Array.from({ length: N }, (_, i) => i)
  return (
    <WidgetFrame
      title={focus === 'zeropad' ? 'Zero padding: interpolating the spectrum' : focus === 'leakage' ? 'Spectral leakage and resolution' : 'Window functions'}
      actions={<Segmented size="sm" value={win} onChange={setWin} options={WINDOW_TYPES} />}
      controls={
        <>
          <Slider label="Tone frequency (in bins)" value={bin} min={8} max={14} step={0.05} onChange={setBin} hint="Integer = exactly on a bin" />
          <Slider label="Zero-padding factor" value={pad} min={1} max={16} step={1} onChange={setPad} format={(v) => `×${v} → ${N * v}-point FFT`} />
          <Toggle label="Add a weak tone (−40 dB, 6 bins away)" checked={weak} onChange={setWeak} />
        </>
      }
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Highest side lobe" value={`${SIDELOBE[win]} dB`} color="var(--c4)" />
          <Readout label="Main-lobe width" value={`${MAINLOBE[win]} bins`} color="var(--c3)" />
          <Readout label="Tone on a bin?" value={Math.abs(bin - Math.round(bin)) < 1e-6 ? 'yes, no leakage' : 'no, leaks'} mono={false} />
          <Readout label="True resolution fs/N" value="1 bin (padding can't change it)" mono={false} />
        </div>
      }
    >
      <TeX block tex={WINDOW_FORMULAS[win]} />
      <div className="grid gap-3 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">{N} samples × window</div>
          <Plot ariaLabel="Windowed signal" xDomain={[-1, N]} yDomain={[-1.2, 1.2]} zoom="x" height={220}
            series={[{ kind: 'line', x: n, y: Array.from(w), color: 'c3', width: 2, dash: [5, 4] }, { kind: 'line', x: n, y: x, color: 'muted', width: 1, alpha: 0.5 }, { kind: 'stem', x: n, y: xw, color: 'c1', radius: 2 }]} />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-xs uppercase tracking-wider text-muted">
            <span>Spectrum (dB)</span>
            <Legend items={[{ label: `×${pad} padded`, color: 'var(--c5)' }, { label: 'raw N-point bins', color: 'var(--c2)' }]} />
          </div>
          <Plot ariaLabel="Spectrum in decibels" xDomain={[0, 32]} yDomain={[-100, 5]} zoom="xy" height={220} xLabel="frequency (bins)"
            series={[{ kind: 'line', x: spec.f, y: spec.db, color: 'c5', width: 2 }, { kind: 'points', x: raw.f, y: raw.db, color: 'c2', radius: 3.5 }]}
            vlines={[{ at: bin, color: 'c4', dash: [3, 4] }, ...(weak ? [{ at: bin + 6, color: 'c6', dash: [3, 4], label: 'weak tone' }] : [])]}
            hlines={[{ at: SIDELOBE[win], color: 'c4', dash: [2, 5] }]} />
        </div>
      </div>
    </WidgetFrame>
  )
}
