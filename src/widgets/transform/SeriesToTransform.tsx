import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { sinc } from '../../math/signals'
import { fmt } from '../common'

const W = 1 // pulse width in seconds

/**
 * A pulse train with period T. Its Fourier-series lines sit at f = n/T. Scaled by T they all lie on the same
 * envelope W·sinc(Wf). As T → ∞ the lines crowd together and become the continuous Fourier transform.
 */
export default function SeriesToTransform() {
  const [T, setT] = useState(2)
  const pulse = useMemo(() => (t: number) => {
    const r = ((t % T) + T) % T
    return r < W / 2 || r > T - W / 2 ? 1 : 0
  }, [T])
  const lines = useMemo(() => {
    const fx: number[] = []
    const fy: number[] = []
    const nMax = Math.ceil(5 * T)
    for (let n = -nMax; n <= nMax; n++) {
      fx.push(n / T)
      fy.push(T * (W / T) * sinc((n * W) / T)) // T·cₙ
    }
    return { fx, fy }
  }, [T])
  return (
    <WidgetFrame
      title="From Fourier series to Fourier transform"
      subtitle="Stretch the period. The harmonics get closer together until they fill in a continuous curve."
      controls={<Slider label="Period T" value={T} min={1.1} max={24} step={0.1} onChange={setT} unit="s" />}
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="Spacing between lines 1/T" value={`${fmt(1 / T, 3)} Hz`} />
          <Readout label="Lines between −5 and 5 Hz" value={lines.fx.filter((f) => Math.abs(f) <= 5).length} />
          <Readout label="As T → ∞" value="lines → continuous X(f)" mono={false} />
        </div>
      }
    >
      <TeX block tex="T\,c_n = \int_{-T/2}^{T/2} x(t)\,e^{-i2\pi (n/T) t}\,dt \;\xrightarrow{\;T\to\infty\;}\; X(f) = \int_{-\infty}^{\infty} x(t)\,e^{-i2\pi f t}\,dt" />
      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Time: pulses of width 1 s repeating every T</div>
          <Plot ariaLabel="Pulse train" xDomain={[-12, 12]} yDomain={[-0.2, 1.3]} height={200} zoom="x" series={[{ fn: pulse, color: 'c1', width: 2.5, fill: 0.15 }]} xLabel="t (s)" />
        </div>
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Frequency: T·cₙ (stems) and the envelope sinc(f)</div>
          <Plot ariaLabel="Line spectrum approaching continuous spectrum" xDomain={[-5, 5]} yDomain={[-0.3, 1.15]} height={200} zoom="x" xLabel="f (Hz)"
            series={[{ fn: (f) => W * sinc(W * f), color: 'c3', width: 1.5, dash: [5, 4] }, { kind: 'stem', x: lines.fx, y: lines.fy, color: 'c5', radius: T > 8 ? 2 : 3.5 }]} />
        </div>
      </div>
    </WidgetFrame>
  )
}
