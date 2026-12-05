import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { fmt } from '../common'

const LOADS = {
  heater: { label: 'Kettle / heater', h: [0, 0, 0] },
  led: { label: 'LED lamps / chargers', h: [0.75, 0.5, 0.3] },
  drive: { label: 'Variable-speed motor drive', h: [0.05, 0.35, 0.2] },
  custom: { label: 'Custom', h: [0.2, 0.1, 0.05] },
}
type L = keyof typeof LOADS

/** Mains current with 3rd, 5th and 7th harmonics: waveform, spectrum and total harmonic distortion. */
export default function PowerHarmonics() {
  const [f0, setF0] = useState<'50' | '60'>('50')
  const [load, setLoad] = useState<L>('led')
  const [h, setH] = useState(LOADS.led.h)
  const F = Number(f0)
  const choose = (l: L) => {
    setLoad(l)
    if (l !== 'custom') setH(LOADS[l].h)
  }
  const thd = Math.sqrt(h.reduce((s, a) => s + a * a, 0))
  const wave = useMemo(() => (t: number) => Math.sin(2 * Math.PI * F * t) + h[0] * Math.sin(2 * Math.PI * 3 * F * t) + h[1] * Math.sin(2 * Math.PI * 5 * F * t) + h[2] * Math.sin(2 * Math.PI * 7 * F * t), [F, h])
  return (
    <WidgetFrame
      title="Power quality: harmonics on the mains"
      actions={
        <>
          <Segmented size="sm" value={f0} onChange={setF0} options={[{ value: '50', label: '50 Hz grid' }, { value: '60', label: '60 Hz grid' }]} />
          <Segmented size="sm" value={load} onChange={choose} options={(Object.keys(LOADS) as L[]).map((k) => ({ value: k, label: LOADS[k].label }))} />
        </>
      }
      controls={[3, 5, 7].map((n, i) => (
        <Slider key={n} label={`${['3rd', '5th', '7th'][i]} harmonic (${n * F} Hz)`} value={h[i]} min={0} max={1} step={0.01} onChange={(v) => { setLoad('custom'); setH(h.map((o, j) => (j === i ? v : o))) }} format={(v) => `${Math.round(v * 100)}%`} />
      ))}
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="Total harmonic distortion (THD)" value={`${fmt(thd * 100, 1)}%`} color={thd > 0.08 ? 'var(--bad)' : 'var(--good)'} />
          <Readout label="Typical limit (voltage)" value="about 5–8%" mono={false} />
          <Readout label="Effects" value={thd > 0.08 ? 'heating, neutral overload, interference' : 'clean supply'} mono={false} />
        </div>
      }
    >
      <TeX block tex="\text{THD} = \frac{\sqrt{I_3^2 + I_5^2 + I_7^2 + \cdots}}{I_1}" />
      <div className="grid gap-3 lg:grid-cols-2">
        <Plot ariaLabel="Current waveform over two mains cycles" xDomain={[0, 2 / F]} yDomain={[-2.5, 2.5]} height={210} zoom="x" xFormat={(v) => `${+(v * 1000).toFixed(0)}ms`}
          series={[{ fn: (t) => Math.sin(2 * Math.PI * F * t), color: 'muted', width: 1.5, dash: [5, 4] }, { fn: wave, color: 'c1', width: 2.5 }]} />
        <Plot ariaLabel="Harmonic spectrum" xDomain={[0, 9 * F]} yDomain={[0, 1.15]} height={210} zoom="none" xLabel="Hz"
          series={[{ kind: 'bar', x: [F, 3 * F, 5 * F, 7 * F], y: [1, ...h], color: 'c5', barWidth: F * 0.5 }]} />
      </div>
    </WidgetFrame>
  )
}
