import type { WaveType } from '../math/signals'

let ctx: AudioContext | null = null

/** Shared AudioContext, created lazily on first user gesture (browsers block audio before that). */
export function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

const OSC: Partial<Record<WaveType, OscillatorType>> = { sine: 'sine', cosine: 'sine', square: 'square', triangle: 'triangle', sawtooth: 'sawtooth' }

/** Play a short tone with a gentle envelope. Volume is kept low on purpose. */
export function playTone(type: WaveType, freq: number, seconds = 0.6, gain = 0.15) {
  const ac = audioContext()
  if (!ac) return
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = OSC[type] ?? 'sine'
  osc.frequency.value = freq
  const now = ac.currentTime
  g.gain.setValueAtTime(0, now)
  g.gain.linearRampToValueAtTime(gain, now + 0.02)
  g.gain.setTargetAtTime(0, now + seconds - 0.1, 0.05)
  osc.connect(g).connect(ac.destination)
  osc.start(now)
  osc.stop(now + seconds + 0.2)
}

/** Play an arbitrary buffer of samples (values roughly in −1..1). Returns a stop function. */
export function playSamples(samples: Float32Array | Float64Array, sampleRate: number, gain = 0.3): () => void {
  const ac = audioContext()
  if (!ac) return () => {}
  const buf = ac.createBuffer(1, samples.length, sampleRate)
  const ch = buf.getChannelData(0)
  let peak = 0
  for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]))
  const norm = peak > 1 ? 1 / peak : 1
  for (let i = 0; i < samples.length; i++) ch[i] = samples[i] * norm
  const src = ac.createBufferSource()
  const g = ac.createGain()
  g.gain.value = gain
  src.buffer = buf
  src.connect(g).connect(ac.destination)
  src.start()
  return () => {
    try {
      src.stop()
    } catch {
      /* already stopped */
    }
  }
}
