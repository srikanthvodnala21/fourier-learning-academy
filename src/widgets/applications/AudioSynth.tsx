import { useEffect, useMemo, useRef, useState } from 'react'
import { Mic, MicOff, Play, Square } from 'lucide-react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Segmented } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { audioContext } from '../../lib/audio'
import { fft } from '../../math/fft'
import { usePalette } from '../../hooks/useTheme'

const NOTES = [
  { name: 'C4', f: 261.63, black: false }, { name: 'C♯4', f: 277.18, black: true }, { name: 'D4', f: 293.66, black: false }, { name: 'D♯4', f: 311.13, black: true },
  { name: 'E4', f: 329.63, black: false }, { name: 'F4', f: 349.23, black: false }, { name: 'F♯4', f: 369.99, black: true }, { name: 'G4', f: 392.0, black: false },
  { name: 'G♯4', f: 415.3, black: true }, { name: 'A4', f: 440.0, black: false }, { name: 'A♯4', f: 466.16, black: true }, { name: 'B4', f: 493.88, black: false }, { name: 'C5', f: 523.25, black: false },
]
const TIMBRES = { sine: [1], organ: [1, 0.5, 0.33, 0.25], bright: [1, 0.7, 0.5, 0.4, 0.3, 0.2] }
type Timbre = keyof typeof TIMBRES
const FS = 8192

/** Pick notes on a keyboard; see their computed spectrum and a live analyser visualization while they play (or from the microphone). */
export default function AudioSynth() {
  const [on, setOn] = useState<boolean[]>(() => NOTES.map((n) => ['C4', 'E4', 'G4'].includes(n.name)))
  const [timbre, setTimbre] = useState<Timbre>('organ')
  const [playing, setPlaying] = useState(false)
  const [mic, setMic] = useState(false)
  const [micError, setMicError] = useState<string | null>(null)
  const nodes = useRef<{ stop: () => void } | null>(null)
  const analyser = useRef<AnalyserNode | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const p = usePalette()
  const chosen = NOTES.filter((_, i) => on[i])

  const spectrum = useMemo(() => {
    const N = 8192
    const x = new Float64Array(N)
    for (let n = 0; n < N; n++) {
      const t = n / FS
      let s = 0
      for (const note of chosen) TIMBRES[timbre].forEach((a, h) => (s += a * Math.sin(2 * Math.PI * note.f * (h + 1) * t)))
      x[n] = s * (0.5 - 0.5 * Math.cos((2 * Math.PI * n) / (N - 1)))
    }
    const X = fft(x)
    const fx: number[] = []
    const fy: number[] = []
    for (let k = 0; k < N / 2; k++) if ((k * FS) / N < 2200) (fx.push((k * FS) / N), fy.push(Math.hypot(X.re[k], X.im[k]) / (N / 4)))
    return { fx, fy }
  }, [chosen, timbre])

  const stop = () => {
    nodes.current?.stop()
    nodes.current = null
    setPlaying(false)
    setMic(false)
  }
  useEffect(() => () => nodes.current?.stop(), [])

  const play = () => {
    stop()
    const ac = audioContext()
    if (!ac || chosen.length === 0) return
    const an = ac.createAnalyser()
    an.fftSize = 4096
    const master = ac.createGain()
    master.gain.value = 0.12 / Math.max(1, chosen.length)
    master.connect(an).connect(ac.destination)
    const oscs: OscillatorNode[] = []
    for (const note of chosen)
      TIMBRES[timbre].forEach((a, h) => {
        const o = ac.createOscillator()
        const g = ac.createGain()
        o.frequency.value = note.f * (h + 1)
        g.gain.value = a
        o.connect(g).connect(master)
        o.start()
        oscs.push(o)
      })
    analyser.current = an
    nodes.current = { stop: () => { oscs.forEach((o) => o.stop()); master.disconnect() } }
    setPlaying(true)
  }

  const startMic = async () => {
    stop()
    setMicError(null)
    const ac = audioContext()
    if (!ac || !navigator.mediaDevices?.getUserMedia) return setMicError('Microphone input is not available in this browser.')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const srcNode = ac.createMediaStreamSource(stream)
      const an = ac.createAnalyser()
      an.fftSize = 4096
      srcNode.connect(an) // not connected to speakers, which avoids feedback
      analyser.current = an
      nodes.current = { stop: () => { stream.getTracks().forEach((t) => t.stop()); srcNode.disconnect() } }
      setMic(true)
      setPlaying(true)
    } catch {
      setMicError('Microphone permission was denied, or no microphone was found.')
    }
  }

  // live bars from the AnalyserNode (which itself runs an FFT inside the browser)
  useEffect(() => {
    if (!playing) return
    let raf = 0
    const draw = () => {
      const an = analyser.current
      const c = canvas.current
      if (an && c) {
        const w = (c.width = c.clientWidth * 2)
        const h = (c.height = c.clientHeight * 2)
        const ctx = c.getContext('2d')!
        const data = new Uint8Array(an.frequencyBinCount)
        an.getByteFrequencyData(data)
        const maxBin = Math.floor((2200 / (an.context.sampleRate / 2)) * data.length)
        const bars = 72
        for (let b = 0; b < bars; b++) {
          const k0 = Math.floor((b / bars) * maxBin)
          const k1 = Math.max(k0 + 1, Math.floor(((b + 1) / bars) * maxBin))
          let v = 0
          for (let k = k0; k < k1; k++) v = Math.max(v, data[k])
          const bh = (v / 255) * h
          const g = ctx.createLinearGradient(0, h, 0, h - bh)
          g.addColorStop(0, p.accent)
          g.addColorStop(1, p.accent2)
          ctx.fillStyle = g
          ctx.fillRect((b * w) / bars + 2, h - bh, w / bars - 4, bh)
        }
      }
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [playing, p])

  return (
    <WidgetFrame
      title="Music visualizer: chords and their spectra"
      subtitle="Click keys to build a chord. Each note adds a spike at its frequency, plus its harmonics."
      actions={
        <>
          <Segmented size="sm" value={timbre} onChange={(v) => { setTimbre(v); if (playing && !mic) stop() }} options={[{ value: 'sine', label: 'Pure' }, { value: 'organ', label: 'Organ' }, { value: 'bright', label: 'Bright' }]} />
          {playing ? <Button onClick={stop}><Square size={14} /> Stop</Button> : <Button variant="primary" onClick={play} disabled={!chosen.length}><Play size={14} /> Play chord</Button>}
          <Button onClick={mic ? stop : startMic} title="Visualize your microphone live">{mic ? <MicOff size={14} /> : <Mic size={14} />} {mic ? 'Stop mic' : 'Use microphone'}</Button>
        </>
      }
      footer={micError ? <span className="text-bad">{micError}</span> : <span>Chord: {chosen.map((n) => `${n.name} (${n.f.toFixed(0)} Hz)`).join(', ') || 'none'}. Microphone audio stays on your device and is not recorded.</span>}
    >
      <div className="relative mb-3 flex h-28 select-none">
        {NOTES.filter((n) => !n.black).map((n) => {
          const i = NOTES.indexOf(n)
          return (
            <button key={n.name} type="button" aria-pressed={on[i]} aria-label={`${n.name} key`} onClick={() => { if (playing && !mic) stop(); setOn((o) => o.map((v, j) => (j === i ? !v : v))) }}
              className={`flex flex-1 items-end justify-center rounded-b-lg border border-line pb-1 text-[10px] ${on[i] ? 'bg-accent text-white' : 'bg-white text-slate-500'}`}>{n.name}</button>
          )
        })}
        {NOTES.map((n, i) => {
          if (!n.black) return null
          const whiteBefore = NOTES.slice(0, i).filter((m) => !m.black).length
          return (
            <button key={n.name} type="button" aria-pressed={on[i]} aria-label={`${n.name} key`} onClick={() => { if (playing && !mic) stop(); setOn((o) => o.map((v, j) => (j === i ? !v : v))) }}
              className={`absolute top-0 h-16 w-[5%] -translate-x-1/2 rounded-b-md ${on[i] ? 'bg-accent-2' : 'bg-slate-900'}`} style={{ left: `${(whiteBefore / 8) * 100}%` }} />
          )
        })}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Computed spectrum (FFT of the synthesized chord)</div>
          <Plot ariaLabel="Spectrum of the chord" xDomain={[0, 2200]} yDomain={[0, 1.15]} height={190} zoom="x" xLabel="Hz" series={[{ x: spectrum.fx, y: spectrum.fy, color: 'c5', width: 1.5, fill: 0.2 }]} vlines={chosen.map((n) => ({ at: n.f, color: 'c3', label: n.name }))} />
        </div>
        <div>
          <div className="mb-1 text-xs uppercase tracking-wider text-muted">Live analyser (0–2.2 kHz){playing ? (mic ? ': microphone' : ': playing') : ': press play'}</div>
          <canvas ref={canvas} className="h-[190px] w-full rounded-lg border border-line bg-surface-2/40" role="img" aria-label="Live audio spectrum bars" />
        </div>
      </div>
    </WidgetFrame>
  )
}
