import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Segmented, Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { fft, ifft } from '../../math/fft'
import { filterSignal } from '../../math/filters'
import { rng, gaussian } from '../../math/util'
import { fmt } from '../common'

// Simulation units: 1 "kHz" on screen = 1 Hz in the maths, so everything is fast to compute.
const FS = 400
const N = 2048
const STATIONS = [
  { fc: 40, fm: 2, name: 'Station A' },
  { fc: 80, fm: 3.5, name: 'Station B' },
  { fc: 120, fm: 1.2, name: 'Station C' },
]

/** AM radio (stations side by side in frequency, a tuner picks one) and OFDM (Wi-Fi / 4G / 5G subcarriers). */
export default function Modulation({ mode: initial = 'am' }: { mode?: 'am' | 'ofdm' }) {
  const [mode, setMode] = useState(initial)
  const [tune, setTune] = useState(80)
  const [symbols, setSymbols] = useState<number[]>(() => [1, -1, 1, 1, -1, 1, -1, -1])
  const [noise, setNoise] = useState(0.05)
  const [seed, setSeed] = useState(1)

  const am = useMemo(() => {
    if (mode !== 'am') return null
    const t = Array.from({ length: N }, (_, n) => n / FS)
    const msg = STATIONS.map((s) => t.map((tt) => Math.sin(2 * Math.PI * s.fm * tt)))
    const air = t.map((tt, n) => STATIONS.reduce((acc, s, i) => acc + (1 + 0.6 * msg[i][n]) * Math.cos(2 * Math.PI * s.fc * tt), 0))
    const X = fft(air)
    const fx: number[] = []
    const fy: number[] = []
    for (let k = 0; k <= N / 2; k++) (fx.push((k * FS) / N), fy.push((2 * Math.hypot(X.re[k], X.im[k])) / N))
    // tuner: band-pass around the chosen carrier, then envelope detection (rectify + low-pass)
    const band = filterSignal(air, FS, (f) => (Math.abs(Math.abs(f) - tune) < 8 ? 1 : 0))
    const env = filterSignal(band.map((v) => Math.abs(v)), FS, (f) => (Math.abs(f) < 6 ? 1 : 0))
    const mean = env.reduce((a, b) => a + b, 0) / N
    const demod = Array.from(env, (v) => (v - mean) * 2.6)
    return { t, air, fx, fy, demod }
  }, [mode, tune])

  const ofdm = useMemo(() => {
    if (mode !== 'ofdm') return null
    const K = symbols.length
    const M = 64 // samples per OFDM symbol, subcarriers on bins 4..4+K−1
    const re = new Float64Array(M)
    const im = new Float64Array(M)
    symbols.forEach((s, i) => {
      re[4 + i] = s
      re[M - 4 - i] = s // mirror so the transmitted signal is real
    })
    const tx = ifft(re, im).re.map((v) => v * M / 4)
    const r = rng(seed)
    const rx = tx.map((v) => v + noise * 3 * gaussian(r))
    const R = fft(rx)
    const decoded = symbols.map((_, i) => R.re[4 + i] / (M / 4))
    // spectrum of each subcarrier pulse (sinc-shaped), sampled finely
    const fx = Array.from({ length: 400 }, (_, j) => 2 + (j / 400) * (K + 4))
    const sub = symbols.map((s, i) => fx.map((f) => s * (f === 4 + i ? 1 : Math.sin(Math.PI * (f - 4 - i)) / (Math.PI * (f - 4 - i)))))
    return { tx, rx, decoded, fx, sub, M }
  }, [mode, symbols, noise, seed])

  return (
    <WidgetFrame
      title={mode === 'am' ? 'Radio: many stations share the air by using different frequencies' : 'OFDM: the Fourier trick inside Wi-Fi, 4G and 5G'}
      actions={<Segmented size="sm" value={mode} onChange={setMode} options={[{ value: 'am', label: 'AM radio tuner' }, { value: 'ofdm', label: 'OFDM subcarriers' }]} />}
      controls={
        mode === 'am' ? (
          <Slider label="Tuner frequency" value={tune} min={20} max={140} step={1} onChange={setTune} unit="kHz (sim)" />
        ) : (
          <>
            <Slider label="Channel noise" value={noise} min={0} max={0.6} step={0.01} onChange={setNoise} />
            <div className="flex flex-wrap items-end gap-2">
              <Button onClick={() => setSymbols(symbols.map(() => (Math.random() < 0.5 ? -1 : 1)))}>New random data</Button>
              <Button variant="ghost" onClick={() => setSeed((s) => s + 1)}>New noise</Button>
            </div>
          </>
        )
      }
      footer={
        mode === 'am' && am ? (
          <span>{(() => { const s = STATIONS.find((st) => Math.abs(st.fc - tune) < 8); return s ? `Tuned to ${s.name} (${s.fc} kHz). The demodulated audio is its ${s.fm} Hz message tone.` : 'Between stations: only static.' })()}</span>
        ) : ofdm ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Readout label="Bits sent" value={symbols.map((s) => (s > 0 ? 1 : 0)).join('')} />
            <Readout label="Bits received" value={ofdm.decoded.map((s) => (s > 0 ? 1 : 0)).join('')} color={ofdm.decoded.every((d, i) => Math.sign(d) === Math.sign(symbols[i])) ? 'var(--good)' : 'var(--bad)'} />
            <Readout label="Bit errors" value={ofdm.decoded.filter((d, i) => Math.sign(d) !== Math.sign(symbols[i])).length} />
            <Readout label="Method" value="IFFT to send, FFT to receive" mono={false} />
          </div>
        ) : null
      }
    >
      {mode === 'am' && am ? (
        <div className="grid gap-3">
          <TeX block tex="s(t) = \big[1 + m\,x(t)\big]\cos(2\pi f_c t) \;\Longrightarrow\; \text{spectrum: carrier at } f_c,\ \text{sidebands at } f_c \pm f_m" />
          <div className="text-xs uppercase tracking-wider text-muted">Spectrum of everything in the air (three stations)</div>
          <Plot ariaLabel="Radio spectrum with three stations" xDomain={[0, 160]} yDomain={[0, 1.2]} height={170} zoom="x" xLabel="kHz (sim)" series={[{ x: am.fx, y: am.fy, color: 'c5', width: 1.5 }]} bands={[{ x0: tune - 8, x1: tune + 8, color: 'c3', alpha: 0.2 }]} />
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted">The antenna signal (first 0.25 s)</div>
              <Plot ariaLabel="Combined antenna signal" xDomain={[0, 0.25]} yDomain={[-5, 5]} height={140} zoom="x" series={[{ x: am.t, y: am.air, color: 'c1', width: 1 }]} />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted">After tuning + envelope detection</div>
              <Plot ariaLabel="Demodulated message" xDomain={[0.5, 4.5]} yDomain={[-1.5, 1.5]} height={140} zoom="x" series={[{ x: am.t, y: am.demod, color: 'c3', width: 2.5 }]} xLabel="s" />
            </div>
          </div>
        </div>
      ) : ofdm ? (
        <div className="grid gap-3">
          <TeX block tex="\text{send: } x[n] = \text{IFFT}\{d_0, d_1, \dots\} \qquad \text{receive: } \hat d_k = \text{FFT}\{x\}[k]" />
          <div className="text-xs uppercase tracking-wider text-muted">Click a subcarrier to flip its bit</div>
          <div className="flex flex-wrap gap-1.5">
            {symbols.map((s, i) => (
              <button key={i} type="button" onClick={() => setSymbols(symbols.map((v, j) => (j === i ? -v : v)))} className={`h-9 w-12 rounded-lg border font-mono text-sm ${s > 0 ? 'border-c5 bg-c5/15' : 'border-c4 bg-c4/15'}`}>{s > 0 ? '1' : '0'}</button>
            ))}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted">Subcarrier spectra: each peak sits on the others’ zeros</div>
              <Plot ariaLabel="Overlapping orthogonal subcarrier spectra" xDomain={[2, symbols.length + 6]} yDomain={[-1.3, 1.3]} height={180} zoom="x" xLabel="subcarrier frequency"
                series={ofdm.sub.map((row, i) => ({ x: ofdm.fx, y: row, color: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'][i % 6], width: 1.5 }))}
                vlines={symbols.map((_, i) => ({ at: 4 + i, color: 'grid', dash: [2, 3] }))} />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted">Transmitted time signal (one OFDM symbol) + channel noise</div>
              <Plot ariaLabel="Transmitted OFDM time signal" xDomain={[0, ofdm.M]} yDomain={[-4, 4]} height={180} zoom="x" xLabel="sample"
                series={[{ x: Array.from({ length: ofdm.M }, (_, i) => i), y: Array.from(ofdm.rx), color: 'muted', width: 1 }, { x: Array.from({ length: ofdm.M }, (_, i) => i), y: Array.from(ofdm.tx), color: 'c1', width: 2 }]} />
            </div>
          </div>
          <div className="text-xs uppercase tracking-wider text-muted">Receiver FFT output per subcarrier (sign = bit)</div>
          <Plot ariaLabel="Decoded subcarrier values" xDomain={[-0.6, symbols.length - 0.4]} yDomain={[-2, 2]} height={130} zoom="none"
            series={[{ kind: 'stem', x: symbols.map((_, i) => i), y: ofdm.decoded, color: 'c3', radius: 5 }, { kind: 'points', x: symbols.map((_, i) => i), y: symbols, color: 'muted', radius: 3 }]} hlines={[{ at: 0, color: 'axis' }]} />
          <p className="text-xs text-muted">Real systems also add a cyclic prefix, use QAM symbols instead of ±1, and use hundreds to thousands of subcarriers. Readout: {fmt(ofdm.decoded[0], 2)} is the received value on subcarrier 0.</p>
        </div>
      ) : null}
    </WidgetFrame>
  )
}
