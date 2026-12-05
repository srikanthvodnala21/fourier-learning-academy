import { useMemo, useRef, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { PlayPause, Slider, Toggle, Readout, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { TeX } from '../../components/ui/TeX'
import { useAnimationClock, prefersReducedMotion } from '../../hooks/useAnimation'
import { fmt } from '../common'

/** y(t) = A·sin(2πft + φ): adjust amplitude, frequency and phase of a moving sine wave. */
export default function WaveParams({ initial = { A: 1, f: 1, phi: 0 }, showPeriod = true }: { initial?: { A: number; f: number; phi: number }; showPeriod?: boolean }) {
  const [A, setA] = useState(initial.A)
  const [f, setF] = useState(initial.f)
  const [phi, setPhi] = useState(initial.phi)
  const [ref0, setRef0] = useState(true)
  const [playing, setPlaying] = useState(!prefersReducedMotion())
  const box = useRef<HTMLDivElement>(null)
  const { t } = useAnimationClock(playing, box, 0.25)
  const T = 1 / f
  const series = useMemo(
    () => [
      ...(ref0 ? [{ fn: (x: number) => Math.sin(2 * Math.PI * (x - t)), color: 'muted', width: 1.5, dash: [5, 5] }] : []),
      { fn: (x: number) => A * Math.sin(2 * Math.PI * f * (x - t) + phi), color: 'c1', width: 3 },
    ],
    [A, f, phi, t, ref0],
  )
  // first crest at or after the window start, for the period marker
  const crest = (((0.25 - phi / (2 * Math.PI)) / f + t) % T + T) % T

  return (
    <WidgetFrame
      title="Amplitude, frequency and phase"
      actions={
        <>
          <Toggle label="Reference sin(2πt)" checked={ref0} onChange={setRef0} />
          <PlayPause playing={playing} onToggle={() => setPlaying(!playing)} />
        </>
      }
      controls={
        <>
          <Slider label={<>Amplitude <TeX tex="A" /></>} value={A} min={0} max={2} step={0.05} onChange={setA} hint="Height of the peaks" />
          <Slider label={<>Frequency <TeX tex="f" /></>} value={f} min={0.25} max={4} step={0.05} onChange={setF} unit="Hz" hint="Cycles per second" />
          <Slider label={<>Phase <TeX tex="\varphi" /></>} value={phi} min={-Math.PI} max={Math.PI} step={0.01} onChange={setPhi} format={(v) => `${fmt(v)} rad (${fmt((v * 180) / Math.PI, 0)}°)`} hint="Shift along the time axis" />
        </>
      }
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Amplitude" value={fmt(A)} />
          <Readout label="Frequency" value={`${fmt(f)} Hz`} />
          <Readout label="Period T = 1/f" value={`${fmt(T, 3)} s`} />
          <Readout label="Time shift = −φ/(2πf)" value={`${fmt(-phi / (2 * Math.PI * f), 3)} s`} />
        </div>
      }
    >
      <div ref={box}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <TeX tex={`y(t) = ${fmt(A)}\\,\\sin(2\\pi \\cdot ${fmt(f)}\\, t ${phi < 0 ? '-' : '+'} ${fmt(Math.abs(phi))})`} className="text-base" />
          <Legend items={[{ label: 'your wave', color: 'var(--c1)' }, ...(ref0 ? [{ label: 'reference', color: 'var(--muted)', dashed: true }] : [])]} />
        </div>
        <Plot
          ariaLabel="Sine wave with adjustable amplitude, frequency and phase"
          xDomain={[0, 2]}
          yDomain={[-2.2, 2.2]}
          series={series}
          xLabel="time t (s)"
          zoom="x"
          height={260}
          hlines={[{ at: A, color: 'c3', label: 'A' }, { at: -A, color: 'c3' }]}
          bands={showPeriod && T <= 2 ? [{ x0: crest, x1: crest + T, color: 'c2', alpha: 0.1 }] : []}
        />
        {showPeriod && <p className="mt-1 text-xs text-muted">The shaded band is exactly one period T, from one crest to the next.</p>}
      </div>
    </WidgetFrame>
  )
}
