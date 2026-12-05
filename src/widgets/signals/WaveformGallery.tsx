import { useRef, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { PlayPause, Slider } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { unitWave, WAVE_TYPES, type WaveType } from '../../math/signals'
import { useAnimationClock, prefersReducedMotion } from '../../hooks/useAnimation'
import { playTone } from '../../lib/audio'

const INFO: Record<WaveType, { color: string; note: string }> = {
  sine: { color: 'c1', note: 'Smooth, pure single frequency.' },
  cosine: { color: 'c2', note: 'A sine shifted by a quarter cycle.' },
  square: { color: 'c3', note: 'Jumps between two levels: digital clocks.' },
  triangle: { color: 'c4', note: 'Straight ramps up and down.' },
  sawtooth: { color: 'c5', note: 'Ramps up, then drops instantly.' },
}

/** All five classic waveforms side by side with a shared frequency and amplitude. Click to hear one. */
export default function WaveformGallery({ only }: { only?: WaveType[] }) {
  const [f, setF] = useState(1)
  const [A, setA] = useState(1)
  const [playing, setPlaying] = useState(!prefersReducedMotion())
  const ref = useRef<HTMLDivElement>(null)
  const { t } = useAnimationClock(playing, ref, 0.2)
  const types = only ?? WAVE_TYPES
  return (
    <WidgetFrame
      title="Classic waveforms compared"
      subtitle="Same frequency, same amplitude, different shapes. Press ▶ on a card to hear it (220 Hz × frequency)."
      actions={<PlayPause playing={playing} onToggle={() => setPlaying(!playing)} />}
      controls={
        <>
          <Slider label="Frequency" value={f} min={0.5} max={3} step={0.1} onChange={setF} unit="Hz" />
          <Slider label="Amplitude" value={A} min={0.2} max={1.5} step={0.05} onChange={setA} />
        </>
      }
    >
      <div ref={ref} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {types.map((type) => (
          <div key={type} className="rounded-xl border border-line bg-surface-2/40 p-2">
            <div className="flex items-center justify-between px-1">
              <span className="font-display text-sm font-semibold capitalize" style={{ color: `var(--${INFO[type].color})` }}>{type}</span>
              <button type="button" onClick={() => playTone(type, 220 * f, 0.6, 0.15 * A)} className="rounded-md px-2 text-xs text-muted hover:bg-surface hover:text-ink" aria-label={`Play ${type} wave`}>▶ listen</button>
            </div>
            <Plot ariaLabel={`${type} wave`} xDomain={[0, 2]} yDomain={[-1.6, 1.6]} zoom="none" height={120} series={[{ fn: (x) => A * unitWave(type, f * (x - t)), color: INFO[type].color, width: 2.5 }]} />
            <p className="px-1 text-xs text-muted">{INFO[type].note}</p>
          </div>
        ))}
      </div>
    </WidgetFrame>
  )
}
