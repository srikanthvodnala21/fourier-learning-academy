import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, Upload, Wand2 } from 'lucide-react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Button, Slider, Readout } from '../../components/ui/controls'
import { Plot } from '../../components/ui/Plot'
import { audioContext } from '../../lib/audio'
import { fft } from '../../math/fft'
import { makeWindow } from '../../math/windows'
import { stft } from '../../math/stft'
import { HeatmapView } from '../advanced/HeatmapView'
import { fmt } from '../common'

const MAX_BYTES = 60 * 1024 * 1024
const MAX_SECONDS = 600
const FFT_SIZE = 8192
const NOTE_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']

export function noteName(f: number): string {
  if (f < 16) return '–'
  const midi = Math.round(69 + 12 * Math.log2(f / 440))
  const cents = Math.round(100 * (69 + 12 * Math.log2(f / 440) - midi))
  return `${NOTE_NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}${cents ? ` ${cents > 0 ? '+' : ''}${cents}¢` : ''}`
}

interface Loaded {
  name: string
  samples: Float32Array
  sampleRate: number
  buffer: AudioBuffer
}

/** Make a short demo sound so the analyzer works without a file: a C-major arpeggio with harmonics plus a sweep. */
function demoSound(ac: AudioContext): Loaded {
  const sr = 22050
  const dur = 4
  const x = new Float32Array(sr * dur)
  const notes = [261.63, 329.63, 392.0, 523.25]
  for (let n = 0; n < x.length; n++) {
    const t = n / sr
    const i = Math.min(3, Math.floor(t))
    const local = t - i
    const env = Math.min(1, local * 40) * Math.exp(-local * 1.5)
    let v = 0
    for (let h = 1; h <= 5; h++) v += Math.sin(2 * Math.PI * notes[i] * h * t) / (h * h)
    v *= env * 0.5
    if (t > 3) v += 0.15 * Math.sin(2 * Math.PI * (300 * (t - 3) + 1200 * (t - 3) ** 2))
    x[n] = v
  }
  const buffer = ac.createBuffer(1, x.length, sr)
  buffer.copyToChannel(x, 0)
  return { name: 'Demo: C-major arpeggio + sweep', samples: x, sampleRate: sr, buffer }
}

/**
 * Audio Fourier analyzer: upload a file (decoded in the browser), play it, and see its waveform, the spectrum at
 * the playhead, a full spectrogram, a selectable frequency range and the dominant frequencies with note names.
 */
export default function AudioAnalyzer() {
  const [audio, setAudio] = useState<Loaded | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [pos, setPos] = useState(0) // seconds
  const [fLo, setFLo] = useState(0)
  const [fHi, setFHi] = useState(5000)
  const src = useRef<AudioBufferSourceNode | null>(null)
  const startedAt = useRef(0)
  const offset = useRef(0)

  const stop = () => {
    if (src.current) {
      src.current.onended = null
      try {
        src.current.stop()
      } catch {
        /* already stopped */
      }
      src.current = null
    }
    setPlaying(false)
  }
  useEffect(() => stop, [])

  const load = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    stop()
    if (!file.type.startsWith('audio/') && !/\.(wav|mp3|ogg|oga|flac|m4a|aac|webm|opus)$/i.test(file.name)) {
      setError(`“${file.name}” does not look like an audio file. Try WAV, MP3, OGG, FLAC or M4A.`)
      return
    }
    if (file.size > MAX_BYTES) {
      setError(`That file is ${(file.size / 1e6).toFixed(1)} MB. Please use one under 60 MB.`)
      return
    }
    const ac = audioContext()
    if (!ac) {
      setError('This browser does not support the Web Audio API.')
      return
    }
    setBusy(true)
    try {
      const buf = await ac.decodeAudioData(await file.arrayBuffer())
      if (buf.duration > MAX_SECONDS) throw new Error(`The audio is ${Math.round(buf.duration)} s long. Please use a clip under 10 minutes.`)
      const mono = new Float32Array(buf.length)
      for (let c = 0; c < buf.numberOfChannels; c++) {
        const ch = buf.getChannelData(c)
        for (let i = 0; i < ch.length; i++) mono[i] += ch[i] / buf.numberOfChannels
      }
      setAudio({ name: file.name, samples: mono, sampleRate: buf.sampleRate, buffer: buf })
      setPos(0)
      offset.current = 0
      setFHi(Math.min(5000, buf.sampleRate / 2))
    } catch (e) {
      setError(e instanceof Error && e.message.startsWith('The audio') ? e.message : 'The browser could not decode this audio file. It may be corrupted or use an unsupported codec.')
    } finally {
      setBusy(false)
    }
  }

  const useDemo = () => {
    const ac = audioContext()
    if (!ac) return setError('This browser does not support the Web Audio API.')
    stop()
    setError(null)
    const d = demoSound(ac)
    setAudio(d)
    setPos(0)
    offset.current = 0
    setFHi(Math.min(3000, d.sampleRate / 2))
  }

  /** Start playback from offset.current. Does not read React state, so it is safe to call from any handler. */
  const start = () => {
    const ac = audioContext()
    if (!ac || !audio) return
    if (offset.current >= audio.buffer.duration - 0.05) offset.current = 0
    const s = ac.createBufferSource()
    s.buffer = audio.buffer
    const g = ac.createGain()
    g.gain.value = 0.8
    s.connect(g).connect(ac.destination)
    s.start(0, offset.current)
    startedAt.current = ac.currentTime
    s.onended = () => {
      setPlaying(false)
      offset.current = 0
    }
    src.current = s
    setPlaying(true)
  }

  const pause = () => {
    const ac = audioContext()
    if (ac && audio && src.current) offset.current = Math.min(audio.buffer.duration, offset.current + ac.currentTime - startedAt.current)
    stop()
  }

  const toggle = () => (src.current ? pause() : start())

  // playhead clock
  useEffect(() => {
    if (!playing || !audio) return
    let raf = 0
    const tick = () => {
      const ac = audioContext()
      if (ac) setPos(Math.min(audio.buffer.duration, offset.current + ac.currentTime - startedAt.current))
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [playing, audio])

  const seek = (t: number) => {
    const wasPlaying = !!src.current
    stop()
    offset.current = t
    setPos(t)
    if (wasPlaying) start()
  }

  const overview = useMemo(() => {
    if (!audio) return null
    const cols = 1200
    const per = Math.max(1, Math.floor(audio.samples.length / cols))
    const ts: number[] = []
    const hi: number[] = []
    const lo: number[] = []
    for (let c = 0; c * per < audio.samples.length; c++) {
      let mx = -1
      let mn = 1
      for (let i = c * per; i < Math.min(audio.samples.length, (c + 1) * per); i++) {
        mx = Math.max(mx, audio.samples[i])
        mn = Math.min(mn, audio.samples[i])
      }
      ts.push((c * per) / audio.sampleRate)
      hi.push(mx)
      lo.push(mn)
    }
    return { ts, hi, lo }
  }, [audio])

  const win = useMemo(() => makeWindow('hann', FFT_SIZE), [])
  const spectrum = useMemo(() => {
    if (!audio) return null
    const begin = Math.max(0, Math.min(audio.samples.length - FFT_SIZE, Math.round(pos * audio.sampleRate) - FFT_SIZE / 2))
    const re = new Float64Array(FFT_SIZE)
    for (let i = 0; i < FFT_SIZE; i++) re[i] = (audio.samples[begin + i] ?? 0) * win[i]
    const X = fft(re)
    const fx: number[] = []
    const db: number[] = []
    for (let k = 1; k <= FFT_SIZE / 2; k++) {
      fx.push((k * audio.sampleRate) / FFT_SIZE)
      db.push(20 * Math.log10((2 * Math.hypot(X.re[k], X.im[k])) / (FFT_SIZE * 0.5) + 1e-9))
    }
    return { fx, db }
  }, [audio, pos, win])

  const spectro = useMemo(() => {
    if (!audio) return null
    const size = 2048
    const hop = Math.max(256, Math.floor(audio.samples.length / 700 / 256) * 256)
    const S = stft(audio.samples, audio.sampleRate, size, hop, 'hann')
    return S
  }, [audio])

  const spectroCols = useMemo(() => {
    if (!spectro) return []
    const k0 = Math.floor(fLo / spectro.binHz)
    const k1 = Math.max(k0 + 2, Math.ceil(fHi / spectro.binHz))
    return spectro.frames.map((f) => f.subarray(k0, k1))
  }, [spectro, fLo, fHi])

  // Dominant frequencies: peaks of the average spectrum within the selected range.
  const dominant = useMemo(() => {
    if (!spectro) return []
    const nb = spectro.frames[0]?.length ?? 0
    const avg = new Float64Array(nb)
    for (const f of spectro.frames) for (let k = 0; k < nb; k++) avg[k] += 10 ** (f[k] / 20) / spectro.frames.length
    const peaks: { f: number; a: number }[] = []
    for (let k = 2; k < nb - 2; k++) {
      const f = k * spectro.binHz
      if (f < Math.max(20, fLo) || f > fHi) continue
      if (avg[k] > avg[k - 1] && avg[k] >= avg[k + 1] && avg[k] > avg[k - 2] && avg[k] >= avg[k + 2]) {
        // parabolic interpolation for a finer frequency estimate
        const a = Math.log(avg[k - 1] + 1e-12)
        const b = Math.log(avg[k] + 1e-12)
        const c = Math.log(avg[k + 1] + 1e-12)
        const d = (0.5 * (a - c)) / (a - 2 * b + c || 1)
        peaks.push({ f: (k + d) * spectro.binHz, a: avg[k] })
      }
    }
    peaks.sort((p, q) => q.a - p.a)
    const top = peaks.slice(0, 6)
    const max = top[0]?.a ?? 1
    return top.map((p) => ({ ...p, rel: 20 * Math.log10(p.a / max) }))
  }, [spectro, fLo, fHi])

  const nyq = audio ? audio.sampleRate / 2 : 22050
  const dur = audio?.buffer.duration ?? 1
  const peakDb = spectrum ? Math.max(...spectrum.db) : 0

  return (
    <WidgetFrame
      title="Audio Fourier analyzer"
      subtitle={audio ? `${audio.name} · ${fmt(dur, 1)} s · ${audio.sampleRate} Hz` : 'Upload a sound file, or try the demo sound'}
      actions={
        <>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface-2/70 px-3 py-1.5 text-sm font-medium hover:border-accent/60">
            <Upload size={15} /> {busy ? 'Decoding…' : 'Upload audio'}
            <input type="file" accept="audio/*,.wav,.mp3,.ogg,.flac,.m4a" className="sr-only" onChange={(e) => { void load(e.target.files?.[0]); e.target.value = '' }} />
          </label>
          <Button onClick={useDemo}><Wand2 size={15} /> Demo sound</Button>
          <Button variant="primary" onClick={toggle} disabled={!audio}>{playing ? <Pause size={15} /> : <Play size={15} />} {playing ? 'Pause' : 'Play'}</Button>
        </>
      }
      controls={
        audio ? (
          <>
            <Slider label="Playhead" value={pos} min={0} max={dur} step={0.01} onChange={seek} format={(v) => `${fmt(v, 2)} s`} />
            <Slider label="Lowest frequency shown" value={fLo} min={0} max={fHi - 50} step={10} onChange={setFLo} unit="Hz" />
            <Slider label="Highest frequency shown" value={fHi} min={fLo + 50} max={nyq} step={10} onChange={setFHi} unit="Hz" />
          </>
        ) : undefined
      }
      footer={
        <div className="space-y-2">
          {error && <p className="text-bad" role="alert">{error}</p>}
          {dominant.length > 0 && (
            <div>
              <div className="mb-1 text-xs uppercase tracking-wider text-muted">Dominant frequencies in {fLo}–{fHi} Hz (whole clip)</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {dominant.map((d, i) => <Readout key={i} label={`#${i + 1} · ${fmt(d.rel, 0)} dB`} value={<>{fmt(d.f, 1)} Hz<br /><span className="text-xs text-muted">{noteName(d.f)}</span></>} color={i === 0 ? 'var(--c3)' : undefined} />)}
              </div>
              <p className="mt-2 text-xs">
                How to read this: the strongest peak is usually the fundamental (pitch) of the main sound, or a strong harmonic of it. Peaks at whole-number multiples of one frequency are harmonics of the same note. A peak at 50 or 60 Hz often means mains hum. Your file is decoded and analysed locally; it is never uploaded anywhere.
              </p>
            </div>
          )}
        </div>
      }
    >
      {!audio ? (
        <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line text-center text-sm text-muted">
          <Upload size={28} />
          <p>Choose an audio file (WAV, MP3, OGG, FLAC, M4A; up to 60 MB, up to 10 minutes).</p>
          <p>No file handy? Press “Demo sound”.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          <div className="text-xs uppercase tracking-wider text-muted">Waveform (click to seek)</div>
          {overview && (
            <Plot ariaLabel="Audio waveform overview" xDomain={[0, dur]} yDomain={[-1.05, 1.05]} height={110} zoom="none"
              onDrag={(x, _y, ph) => ph !== 'move' && seek(Math.max(0, Math.min(dur, x)))}
              series={[{ x: overview.ts, y: overview.hi, color: 'c1', width: 1 }, { x: overview.ts, y: overview.lo, color: 'c1', width: 1 }]} vlines={[{ at: pos, color: 'c3' }]} xLabel="s" />
          )}
          <div className="grid gap-3 lg:grid-cols-2">
            <div>
              <div className="mb-1 text-xs uppercase tracking-wider text-muted">Spectrum around the playhead ({FFT_SIZE}-point FFT, Hann window)</div>
              {spectrum && (
                <Plot ariaLabel="Spectrum at the playhead" xDomain={[fLo, fHi]} yDomain={[peakDb - 90, peakDb + 5]} height={220} zoom="x" xLabel="Hz" yLabel="dB"
                  series={[{ x: spectrum.fx, y: spectrum.db, color: 'c5', width: 1.3 }]} vlines={dominant.slice(0, 3).map((d) => ({ at: d.f, color: 'c3', dash: [2, 4] }))} />
              )}
            </div>
            <div>
              <div className="mb-1 text-xs uppercase tracking-wider text-muted">Spectrogram ({fLo}–{fHi} Hz)</div>
              {spectro && spectroCols.length > 0 && (
                <HeatmapView columns={spectroCols} range={[spectro.maxDb - 80, spectro.maxDb]} duration={dur} fMin={Math.floor(fLo / spectro.binHz) * spectro.binHz} fMax={Math.floor(fLo / spectro.binHz) * spectro.binHz + spectroCols[0].length * spectro.binHz} ariaLabel="Spectrogram of the audio file" height={220} markers={[{ t: pos, color: '#ffffff' }]} />
              )}
            </div>
          </div>
        </div>
      )}
    </WidgetFrame>
  )
}
