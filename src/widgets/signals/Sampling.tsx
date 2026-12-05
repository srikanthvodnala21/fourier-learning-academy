import { useMemo, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Slider, Readout, Toggle, Legend } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { aliasFrequency, sinc } from '../../math/signals'
import { fmt } from '../common'

/**
 * Sample a sinusoid at rate fs. Shows the samples, a band-limited (sinc) reconstruction and, when fs ≤ 2f,
 * the slower alias wave that passes through exactly the same samples.
 */
export default function Sampling({ initialF = 2, initialFs = 10, mode = 'sampling' }: { initialF?: number; initialFs?: number; mode?: 'sampling' | 'nyquist' | 'aliasing' }) {
  const [f, setF] = useState(initialF)
  const [fs, setFs] = useState(initialFs)
  const [recon, setRecon] = useState(mode !== 'sampling')
  const [showAlias, setShowAlias] = useState(mode === 'aliasing')
  const duration = 2
  const fa = aliasFrequency(f, fs)
  const ok = fs > 2 * f
  const { ts, ys } = useMemo(() => {
    const ts: number[] = []
    const ys: number[] = []
    // extra samples beyond the window so the sinc reconstruction is accurate inside it
    for (let i = Math.floor(-1 * fs); i <= Math.ceil((duration + 1) * fs); i++) {
      ts.push(i / fs)
      ys.push(Math.sin(2 * Math.PI * f * (i / fs) + 0.3))
    }
    return { ts, ys }
  }, [f, fs])
  const reconstruct = useMemo(
    () => (t: number) => {
      let s = 0
      for (let i = 0; i < ts.length; i++) s += ys[i] * sinc(fs * (t - ts[i]))
      return s
    },
    [ts, ys, fs],
  )
  // the alias that passes through the same samples: frequency fa with matching sign/phase
  const aliasFn = useMemo(() => {
    const r = ((f % fs) + fs) % fs
    const sign = r > fs / 2 ? -1 : 1
    return (t: number) => sign * Math.sin(2 * Math.PI * fa * t + sign * 0.3)
  }, [f, fs, fa])
  const visible = ts.map((t, i) => [t, ys[i]] as const).filter(([t]) => t >= 0 && t <= duration)
  const series = [
    { fn: (t: number) => Math.sin(2 * Math.PI * f * t + 0.3), color: 'c1', width: 2, alpha: 0.65 },
    ...(recon ? [{ fn: reconstruct, color: ok ? 'c5' : 'c4', width: 2.5, dash: [6, 4] }] : []),
    ...(showAlias && !ok ? [{ fn: aliasFn, color: 'c3', width: 2.5 }] : []),
    { kind: 'stem' as const, x: visible.map((v) => v[0]), y: visible.map((v) => v[1]), color: 'c2', radius: 4 },
  ]
  return (
    <WidgetFrame
      title={mode === 'aliasing' ? 'Aliasing: a fast wave in disguise' : mode === 'nyquist' ? 'The Nyquist criterion: fs > 2f' : 'Sampling a continuous signal'}
      actions={
        <>
          <Toggle label="Reconstruct" checked={recon} onChange={setRecon} />
          <Toggle label="Show alias" checked={showAlias} onChange={setShowAlias} />
        </>
      }
      controls={
        <>
          <Slider label="Signal frequency f" value={f} min={0.5} max={12} step={0.1} onChange={setF} unit="Hz" />
          <Slider label="Sampling rate fs" value={fs} min={1} max={30} step={0.5} onChange={setFs} unit="Hz" />
          <Readout label="Nyquist frequency fs/2" value={`${fmt(fs / 2, 1)} Hz`} />
        </>
      }
      footer={
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Readout label="Samples per cycle" value={fmt(fs / f, 2)} />
            <Readout label="Sample spacing Ts = 1/fs" value={`${fmt(1 / fs, 3)} s`} />
            <Readout label="Status" value={ok ? '✓ fs > 2f' : '✗ undersampled'} color={ok ? 'var(--good)' : 'var(--bad)'} mono={false} />
            <Readout label="Frequency you will see" value={`${fmt(ok ? f : fa, 2)} Hz`} color={ok ? undefined : 'var(--c3)'} />
          </div>
          <Legend items={[{ label: 'true signal', color: 'var(--c1)' }, { label: 'samples', color: 'var(--c2)' }, ...(recon ? [{ label: 'reconstruction from samples', color: ok ? 'var(--c5)' : 'var(--c4)', dashed: true }] : []), ...(showAlias && !ok ? [{ label: `alias at ${fmt(fa, 2)} Hz`, color: 'var(--c3)' }] : [])]} />
        </div>
      }
    >
      <Plot ariaLabel="Sampled sine wave" xDomain={[0, duration]} yDomain={[-1.5, 1.5]} series={series} zoom="x" xLabel="time (s)" height={260} />
    </WidgetFrame>
  )
}
