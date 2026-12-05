import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { quantize } from '../../math/signals'

type View = 'analog' | 'discrete' | 'digital'
const signal = (t: number) => 0.75 * Math.sin(2 * Math.PI * 1.1 * t) + 0.25 * Math.sin(2 * Math.PI * 3.3 * t + 0.6)

/** The same "temperature-like" signal as continuous-analog, discrete-time samples, and quantized digital values. */
export default function SignalTypes() {
  const [view, setView] = useState<View>('analog')
  const [rate, setRate] = useState(16)
  const [bits, setBits] = useState(3)
  const { ts, ys, qs } = useMemo(() => {
    const ts: number[] = []
    const ys: number[] = []
    const qs: number[] = []
    for (let i = 0; i <= 2 * rate; i++) {
      const t = i / rate
      ts.push(t)
      ys.push(signal(t))
      qs.push(quantize(signal(t), bits))
    }
    return { ts, ys, qs }
  }, [rate, bits])
  const levels = 2 ** bits
  const series = [
    { fn: signal, color: 'c1', width: view === 'analog' ? 3 : 1.5, alpha: view === 'analog' ? 1 : 0.35 },
    ...(view === 'discrete' ? [{ kind: 'stem' as const, x: ts, y: ys, color: 'c2' }] : []),
    ...(view === 'digital' ? [{ kind: 'step' as const, x: ts, y: qs, color: 'c3', width: 2 }, { kind: 'points' as const, x: ts, y: qs, color: 'c3', radius: 3.5 }] : []),
  ]
  const hl = view === 'digital' ? Array.from({ length: levels }, (_, i) => ({ at: -1 + (2 * i) / (levels - 1), color: 'grid' as string, dash: [2, 4] })) : []
  const desc = {
    analog: 'Continuous in time and in value: defined at every instant, can take any value. Like the voltage from a microphone.',
    discrete: `Discrete in time: only measured ${rate} times per second (the stems). Between samples there is nothing, but each value is still exact.`,
    digital: `Discrete in time AND value: each sample is rounded to one of 2^${bits} = ${levels} levels, so it can be stored as a ${bits}-bit number.`,
  }[view]
  return (
    <WidgetFrame
      title="Analog, discrete-time and digital signals"
      actions={<Segmented value={view} onChange={setView} options={[{ value: 'analog', label: 'Analog (continuous)' }, { value: 'discrete', label: 'Discrete-time' }, { value: 'digital', label: 'Digital' }]} />}
      controls={
        view === 'analog' ? undefined : (
          <>
            <Slider label="Samples per second" value={rate} min={4} max={40} step={1} onChange={setRate} unit="Hz" />
            {view === 'digital' && <Slider label="Bits per sample" value={bits} min={1} max={8} step={1} onChange={setBits} format={(v) => `${v} bits = ${2 ** v} levels`} />}
          </>
        )
      }
      footer={desc}
    >
      <Plot ariaLabel={`${view} signal`} xDomain={[0, 2]} yDomain={[-1.25, 1.25]} series={series} hlines={hl} zoom="x" xLabel="time (s)" height={250} />
    </WidgetFrame>
  )
}
