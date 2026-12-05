import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { crossCorrelate } from '../../math/filters'
import { fft } from '../../math/fft'
import { rng, gaussian } from '../../math/util'
import { fmt } from '../common'

const C = 3e8
const FS = 20e6 // 20 MHz sampling → 7.5 m per sample (range)
const L = 1400
const chirpLen = 100
// Linear chirp sweeping 0 → 0.45 cycles/sample (kept below the Nyquist limit of 0.5)
const chirp = Array.from({ length: chirpLen }, (_, n) => Math.cos((Math.PI * 0.45 * n * n) / chirpLen))
const PRF = 5000 // pulses per second
const LAMBDA = 0.03 // 10 GHz radar
const VMAX = (PRF * LAMBDA) / 4 // largest unambiguous speed (Doppler Nyquist limit) = 37.5 m/s
const PULSES = 64

/** Range by correlating echoes with the transmitted chirp; speed by an FFT across pulses (Doppler). */
export default function Radar() {
  const [r1, setR1] = useState(2400)
  const [r2, setR2] = useState(6300)
  const [v, setV] = useState(12)
  const [noise, setNoise] = useState(1)
  const rx = useMemo(() => {
    const r = rng(5)
    const out = Array.from({ length: L }, () => noise * gaussian(r))
    for (const [dist, amp] of [[r1, 0.8], [r2, 0.5]] as const) {
      const d = Math.round(((2 * dist) / C) * FS)
      chirp.forEach((c, i) => {
        if (d + i < L) out[d + i] += amp * c
      })
    }
    return out
  }, [r1, r2, noise])
  const corr = useMemo(() => crossCorrelate(rx, chirp, L - chirpLen), [rx])
  const metres = Array.from(corr, (_, i) => (i / FS) * C / 2)
  // Doppler: phase of the echo advances by 4πv/λ per second; sample once per pulse.
  const doppler = useMemo(() => {
    const fd = (2 * v) / LAMBDA
    const r = rng(11)
    const re = Array.from({ length: PULSES }, (_, n) => Math.cos((2 * Math.PI * fd * n) / PRF) + 0.3 * noise * gaussian(r))
    const im = Array.from({ length: PULSES }, (_, n) => Math.sin((2 * Math.PI * fd * n) / PRF) + 0.3 * noise * gaussian(r))
    const X = fft(re, im)
    const speeds: number[] = []
    const mags: number[] = []
    for (let j = 0; j < PULSES; j++) {
      const k = j - PULSES / 2
      const idx = (k + PULSES) % PULSES
      speeds.push(((k * PRF) / PULSES) * (LAMBDA / 2))
      mags.push(Math.hypot(X.re[idx], X.im[idx]) / PULSES)
    }
    const best = mags.indexOf(Math.max(...mags))
    return { speeds, mags, est: speeds[best], fd }
  }, [v, noise])
  const peaks = (() => {
    const out: number[] = []
    const arr = Array.from(corr)
    const thr = Math.max(...arr) * 0.45
    for (let i = 2; i < arr.length - 2; i++) if (arr[i] > thr && arr[i] >= arr[i - 1] && arr[i] >= arr[i + 1] && arr[i] >= arr[i - 2] && arr[i] >= arr[i + 2]) out.push(metres[i])
    return out
  })()
  return (
    <WidgetFrame
      title="Radar: distance from echo delay, speed from the Doppler spectrum"
      controls={
        <>
          <Slider label="Target 1 distance" value={r1} min={300} max={9000} step={10} onChange={setR1} unit="m" />
          <Slider label="Target 2 distance" value={r2} min={300} max={9000} step={10} onChange={setR2} unit="m" />
          <Slider label="Target 1 speed (towards radar)" value={v} min={-35} max={35} step={0.5} onChange={setV} unit="m/s" />
          <Slider label="Noise" value={noise} min={0} max={3} step={0.05} onChange={setNoise} />
        </>
      }
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Detected ranges" value={peaks.map((m) => `${fmt(m, 0)} m`).join(', ') || 'none'} color="var(--c5)" />
          <Readout label="Range resolution c/(2·fs)" value={`${fmt(C / (2 * FS), 1)} m`} />
          <Readout label="Doppler shift 2v/λ" value={`${fmt(doppler.fd, 0)} Hz`} />
          <Readout label="Estimated speed" value={`${fmt(doppler.est, 1)} m/s`} color="var(--c3)" />
        </div>
      }
    >
      <TeX block tex="R = \frac{c\,\Delta t}{2}, \qquad f_D = \frac{2v}{\lambda}" />
      <div className="grid gap-3">
        <div className="text-xs uppercase tracking-wider text-muted">Received signal: two weak chirp echoes buried in noise</div>
        <Plot ariaLabel="Received radar signal" xDomain={[0, (L / FS) * 1e6]} yDomain={[-5, 5]} height={110} zoom="x" xLabel="μs" series={[{ x: rx.map((_, i) => (i / FS) * 1e6), y: rx, color: 'c1', width: 1 }]} />
        <div className="text-xs uppercase tracking-wider text-muted">Matched filter (correlation with the chirp): sharp peaks at each target’s range</div>
        <Plot ariaLabel="Correlation output versus range" xDomain={[0, 10000]} yDomain={[0, Math.max(...Array.from(corr).map(Math.abs)) * 1.15]} height={150} zoom="x" xLabel="range (m)" series={[{ x: metres, y: Array.from(corr).map(Math.abs), color: 'c5', width: 1.5 }]} vlines={[{ at: r1, color: 'c3', label: 'target 1' }, { at: r2, color: 'c4', label: 'target 2' }]} />
        <div className="text-xs uppercase tracking-wider text-muted">FFT across {PULSES} pulses → speed of target 1</div>
        <Plot ariaLabel="Doppler spectrum versus speed" xDomain={[-VMAX, VMAX]} yDomain={[0, 1.2]} height={140} zoom="x" xLabel="speed (m/s)" series={[{ kind: 'stem', x: doppler.speeds, y: doppler.mags, color: 'c3', radius: 2.5 }]} vlines={[{ at: v, color: 'c4', label: 'true speed' }]} />
      </div>
    </WidgetFrame>
  )
}
