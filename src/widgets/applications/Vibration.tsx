import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { fft } from '../../math/fft'
import { applyWindow } from '../../math/windows'
import { rng, gaussian } from '../../math/util'
import { fmt } from '../common'

const FS = 2048
const N = 8192
const BPFO = 3.58 // outer-race bearing defect frequency as a multiple of shaft speed (typical value)

/** Machine condition monitoring (fault peaks at multiples of shaft speed) and a synthetic earthquake vs building resonance. */
export default function Vibration() {
  const [mode, setMode] = useState<'machine' | 'quake'>('machine')
  const [rpm, setRpm] = useState(1800)
  const [imb, setImb] = useState(0.6)
  const [mis, setMis] = useState(0.1)
  const [bear, setBear] = useState(0)
  const [building, setBuilding] = useState(1.2)
  const f1 = rpm / 60
  const machine = useMemo(() => {
    const r = rng(2)
    const x = Array.from({ length: N }, (_, n) => {
      const t = n / FS
      const impacts = bear > 0 ? bear * Math.exp(-((((t * f1 * BPFO) % 1) * 40) ** 1)) * Math.sin(2 * Math.PI * 600 * t) : 0
      return imb * Math.sin(2 * Math.PI * f1 * t) + mis * Math.sin(2 * Math.PI * 2 * f1 * t + 0.4) + 0.5 * mis * Math.sin(2 * Math.PI * 3 * f1 * t) + impacts + 0.08 * gaussian(r)
    })
    const X = fft(applyWindow(x, 'hann'))
    const fx: number[] = []
    const fy: number[] = []
    for (let k = 0; k <= N / 2; k++) if ((k * FS) / N <= 400) (fx.push((k * FS) / N), fy.push((4 * Math.hypot(X.re[k], X.im[k])) / N))
    // envelope spectrum reveals the bearing fault rate even though impacts ring at 600 Hz
    const env = x.map((v) => Math.abs(v))
    const E = fft(applyWindow(env.map((v) => v - env.reduce((a, b) => a + b, 0) / N), 'hann'))
    const ey: number[] = []
    for (let k = 0; k < fx.length; k++) ey.push((4 * Math.hypot(E.re[k], E.im[k])) / N)
    return { t: x.slice(0, 600).map((_, n) => n / FS), x: x.slice(0, 600), fx, fy, ey }
  }, [f1, imb, mis, bear])
  const quake = useMemo(() => {
    const fs = 100
    const n = 4096
    const r = rng(4)
    const x = Array.from({ length: n }, (_, i) => {
      const t = i / fs
      const p = t > 5 ? Math.exp(-(t - 5) / 2) * Math.sin(2 * Math.PI * 6 * t) * 0.4 : 0
      const s = t > 12 ? Math.exp(-(t - 12) / 4) * Math.sin(2 * Math.PI * 2.5 * t) : 0
      const surf = t > 18 ? Math.exp(-(t - 18) / 8) * Math.sin(2 * Math.PI * 0.8 * t) * 1.3 : 0
      return p + s + surf + 0.03 * gaussian(r)
    })
    const X = fft(x)
    const fx: number[] = []
    const fy: number[] = []
    for (let k = 1; k <= n / 2; k++) if ((k * fs) / n <= 10) (fx.push((k * fs) / n), fy.push(Math.hypot(X.re[k], X.im[k])))
    const mx = Math.max(...fy)
    return { t: x.map((_, i) => i / fs), x, fx, fy: fy.map((v) => v / mx) }
  }, [])
  const resp = (f: number) => 1 / Math.hypot(1 - (f / building) ** 2, 0.1 * (f / building))
  const quakePeak = quake.fx.reduce((best, f, i) => (quake.fy[i] > quake.fy[quake.fx.indexOf(best)] ? f : best), quake.fx[0])
  const danger = quake.fy.reduce((s, a, i) => s + a * resp(quake.fx[i]), 0) / quake.fy.reduce((s, a) => s + a, 0)
  const harm = [1, 2, 3].map((h) => ({ at: h * f1, color: 'c3', label: `${h}×` }))
  return (
    <WidgetFrame
      title={mode === 'machine' ? 'Vibration analysis: diagnosing a machine from its spectrum' : 'Seismology: earthquake spectrum vs building resonance'}
      actions={<Segmented size="sm" value={mode} onChange={setMode} options={[{ value: 'machine', label: 'Rotating machine' }, { value: 'quake', label: 'Earthquake' }]} />}
      controls={
        mode === 'machine' ? (
          <>
            <Slider label="Shaft speed" value={rpm} min={600} max={3600} step={30} onChange={setRpm} unit="RPM" />
            <Slider label="Imbalance (1× peak)" value={imb} min={0} max={1} step={0.05} onChange={setImb} />
            <Slider label="Misalignment (2×, 3× peaks)" value={mis} min={0} max={1} step={0.05} onChange={setMis} />
            <Slider label="Bearing damage (impacts)" value={bear} min={0} max={1.5} step={0.05} onChange={setBear} />
          </>
        ) : (
          <Slider label="Building natural frequency" value={building} min={0.3} max={8} step={0.05} onChange={setBuilding} unit="Hz" hint="Roughly 10 / number of storeys" />
        )
      }
      footer={
        mode === 'machine' ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Readout label="Shaft frequency 1×" value={`${fmt(f1, 1)} Hz`} />
            <Readout label="Bearing fault rate" value={`${fmt(BPFO * f1, 1)} Hz`} />
            <Readout label="Diagnosis" value={bear > 0.3 ? 'bearing defect' : mis > 0.4 ? 'misalignment' : imb > 0.7 ? 'imbalance' : 'healthy'} mono={false} color={bear > 0.3 || mis > 0.4 || imb > 0.7 ? 'var(--bad)' : 'var(--good)'} />
            <Readout label="Used in" value="predictive maintenance" mono={false} />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Readout label="Strongest ground frequency" value={`${fmt(quakePeak, 2)} Hz`} />
            <Readout label="Building ≈ storeys" value={`${Math.round(10 / building)} storeys`} />
            <Readout label="Resonance risk (relative)" value={fmt(danger, 2)} color={danger > 2 ? 'var(--bad)' : 'var(--good)'} />
          </div>
        )
      }
    >
      {mode === 'machine' ? (
        <div className="grid gap-3">
          <Plot ariaLabel="Vibration signal" xDomain={[0, 600 / FS]} yDomain={[-2.5, 2.5]} height={110} zoom="x" xFormat={(v) => `${+(v * 1000).toFixed(0)}ms`} series={[{ x: machine.t, y: machine.x, color: 'c1', width: 1.2 }]} />
          <div className="text-xs uppercase tracking-wider text-muted">Spectrum: each fault has its own fingerprint frequency</div>
          <Plot ariaLabel="Vibration spectrum" xDomain={[0, 400]} yDomain={[0, 1.2]} height={170} zoom="x" xLabel="Hz" series={[{ x: machine.fx, y: machine.fy, color: 'c5', width: 1.5 }]} vlines={harm} />
          <div className="text-xs uppercase tracking-wider text-muted">Envelope spectrum: reveals the repetition rate of bearing impacts</div>
          <Plot ariaLabel="Envelope spectrum" xDomain={[0, 400]} yDomain={[0, Math.max(0.2, ...machine.ey) * 1.1]} height={130} zoom="x" xLabel="Hz" series={[{ x: machine.fx, y: machine.ey, color: 'c4', width: 1.5 }]} vlines={[{ at: BPFO * f1, color: 'c6', label: 'BPFO' }, { at: 2 * BPFO * f1, color: 'c6' }]} />
        </div>
      ) : (
        <div className="grid gap-3">
          <Plot ariaLabel="Seismogram" xDomain={[0, 41]} yDomain={[-1.6, 1.6]} height={130} zoom="x" xLabel="s" series={[{ x: quake.t, y: quake.x, color: 'c1', width: 1 }]} vlines={[{ at: 5, color: 'c2', label: 'P' }, { at: 12, color: 'c3', label: 'S' }, { at: 18, color: 'c4', label: 'surface' }]} />
          <div className="text-xs uppercase tracking-wider text-muted">Ground-motion spectrum (green) vs building response (yellow)</div>
          <Plot ariaLabel="Earthquake spectrum and building response" xDomain={[0, 10]} yDomain={[0, 1.2]} height={180} zoom="x" xLabel="Hz"
            series={[{ x: quake.fx, y: quake.fy, color: 'c5', width: 1.5, fill: 0.15 }, { fn: (f) => resp(f) / 10, color: 'c3', width: 2 }]} vlines={[{ at: building, color: 'c3', label: 'building' }]} />
        </div>
      )}
    </WidgetFrame>
  )
}
