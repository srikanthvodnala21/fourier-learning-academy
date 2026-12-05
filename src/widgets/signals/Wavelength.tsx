import { useRef, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { PlayPause, Slider, Readout, Segmented } from '../../components/ui/controls'
import { Canvas, label, fmt } from '../common'
import { useAnimationClock, prefersReducedMotion } from '../../hooks/useAnimation'

const MEDIA = {
  string: { label: 'Toy string (2 m/s)', v: 2, unit: 'm' },
  sound: { label: 'Sound in air (343 m/s)', v: 343, unit: 'm' },
} as const

/** A wave travelling in space. The distance between crests is λ = v / f. */
export default function Wavelength() {
  const [medium, setMedium] = useState<keyof typeof MEDIA>('string')
  const [f, setF] = useState(1)
  const [playing, setPlaying] = useState(!prefersReducedMotion())
  const ref = useRef<HTMLDivElement>(null)
  const { t } = useAnimationClock(playing, ref)
  const M = MEDIA[medium]
  const freq = medium === 'sound' ? f * 220 : f
  const lambda = M.v / freq
  // Visual: always show the toy-string physics; for sound we show the same picture scaled.
  const visLambda = 2 / f
  return (
    <WidgetFrame
      title="Wavelength: the length of one cycle in space"
      actions={
        <>
          <Segmented size="sm" value={medium} onChange={setMedium} options={(Object.keys(MEDIA) as (keyof typeof MEDIA)[]).map((k) => ({ value: k, label: MEDIA[k].label }))} />
          <PlayPause playing={playing} onToggle={() => setPlaying(!playing)} />
        </>
      }
      controls={<Slider label="Frequency f" value={f} min={0.4} max={3} step={0.05} onChange={setF} format={(v) => (medium === 'sound' ? `${fmt(v * 220, 0)} Hz` : `${fmt(v)} Hz`)} />}
      footer={
        <div className="grid grid-cols-3 gap-2">
          <Readout label="Speed v" value={`${M.v} m/s`} />
          <Readout label="Frequency f" value={`${fmt(freq, 1)} Hz`} />
          <Readout label="Wavelength λ = v/f" value={`${fmt(lambda, 3)} m`} color="var(--c3)" />
        </div>
      }
    >
      <div ref={ref}>
        <Canvas
          height={220}
          ariaLabel={`Travelling wave with wavelength ${fmt(lambda, 3)} metres`}
          deps={[t, f]}
          draw={(ctx, w, h, p) => {
            const L = 6 // metres shown
            const sx = (x: number) => 20 + (x / L) * (w - 40)
            const mid = h / 2
            const amp = h * 0.28
            const y = (x: number) => Math.sin((2 * Math.PI * (x - 2 * t)) / visLambda)
            ctx.strokeStyle = p.axis
            ctx.beginPath()
            ctx.moveTo(10, mid)
            ctx.lineTo(w - 10, mid)
            ctx.stroke()
            ctx.strokeStyle = p.c1
            ctx.lineWidth = 3
            ctx.beginPath()
            for (let i = 0; i <= 400; i++) {
              const x = (i / 400) * L
              const Y = mid - amp * y(x)
              if (i === 0) ctx.moveTo(sx(x), Y)
              else ctx.lineTo(sx(x), Y)
            }
            ctx.stroke()
            // first crest within view
            const phase = 2 * t + visLambda / 4
            let c0 = phase % visLambda
            if (c0 < 0.1) c0 += visLambda
            if (c0 + visLambda <= L) {
              const yy = mid - amp - 18
              ctx.strokeStyle = p.c3
              ctx.lineWidth = 2
              ctx.beginPath()
              ctx.moveTo(sx(c0), yy)
              ctx.lineTo(sx(c0 + visLambda), yy)
              ctx.moveTo(sx(c0), yy - 6)
              ctx.lineTo(sx(c0), yy + 6)
              ctx.moveTo(sx(c0 + visLambda), yy - 6)
              ctx.lineTo(sx(c0 + visLambda), yy + 6)
              ctx.stroke()
              label(ctx, 'λ', sx(c0 + visLambda / 2), yy - 10, p.c3, 'center', 15)
              ctx.setLineDash([3, 4])
              ctx.beginPath()
              ctx.moveTo(sx(c0), yy)
              ctx.lineTo(sx(c0), mid - amp)
              ctx.moveTo(sx(c0 + visLambda), yy)
              ctx.lineTo(sx(c0 + visLambda), mid - amp)
              ctx.stroke()
              ctx.setLineDash([])
            }
            label(ctx, medium === 'sound' ? 'picture not to scale' : '6 m of string', w - 12, h - 12, p.muted, 'right', 11)
          }}
        />
      </div>
    </WidgetFrame>
  )
}
