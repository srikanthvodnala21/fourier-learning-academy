import { TAU } from './util'

export type WaveType = 'sine' | 'cosine' | 'square' | 'triangle' | 'sawtooth'
export const WAVE_TYPES: WaveType[] = ['sine', 'cosine', 'square', 'triangle', 'sawtooth']

/** Fractional part in [0, 1). */
const frac = (x: number) => x - Math.floor(x)

/**
 * Unit-amplitude periodic waveform with period 1, evaluated at `x` (in cycles).
 * The non-sinusoidal shapes are aligned with sine: they all start at 0 and rise.
 *  - square:   +1 on (0, ½), −1 on (½, 1)
 *  - triangle: (2/π)·arcsin(sin 2πx), peaks at x = ¼
 *  - sawtooth: rises linearly from −1 to +1, centred so that saw(0) = 0
 */
export function unitWave(type: WaveType, x: number): number {
  switch (type) {
    case 'sine':
      return Math.sin(TAU * x)
    case 'cosine':
      return Math.cos(TAU * x)
    case 'square': {
      const f = frac(x)
      if (f === 0 || f === 0.5) return 0 // midpoint of the jump, matching the Fourier series
      return f < 0.5 ? 1 : -1
    }
    case 'triangle': {
      const f = frac(x + 0.25) // shift so the peak is at x = 0.25
      return 1 - 4 * Math.abs(f - 0.5)
    }
    case 'sawtooth': {
      const f = frac(x + 0.5)
      if (f === 0) return 0
      return 2 * f - 1
    }
  }
}

/** A(t) = amplitude · wave(frequency · t + phase / 2π). Phase is in radians. */
export function wave(type: WaveType, t: number, amplitude = 1, frequency = 1, phase = 0): number {
  return amplitude * unitWave(type, frequency * t + phase / TAU)
}

export interface Component {
  type: WaveType
  amplitude: number
  frequency: number
  phase: number
}

export function sumOfWaves(components: Component[], t: number): number {
  let s = 0
  for (const c of components) s += wave(c.type, t, c.amplitude, c.frequency, c.phase)
  return s
}

/** Sample a function on n points uniformly spaced over [t0, t1). */
export function sample(fn: (t: number) => number, t0: number, t1: number, n: number): Float64Array {
  const out = new Float64Array(n)
  const dt = (t1 - t0) / n
  for (let i = 0; i < n; i++) out[i] = fn(t0 + i * dt)
  return out
}

/** Linear chirp whose instantaneous frequency moves from f0 to f1 over `duration` seconds. */
export function chirp(t: number, f0: number, f1: number, duration: number): number {
  const k = (f1 - f0) / duration
  return Math.sin(TAU * (f0 * t + 0.5 * k * t * t))
}

/** Gaussian pulse e^{−t²/(2σ²)}. */
export const gaussianPulse = (t: number, sigma: number) => Math.exp((-t * t) / (2 * sigma * sigma))

/** Rectangular pulse of total width `width`, centred at zero. */
export const rectPulse = (t: number, width: number) => (Math.abs(t) < width / 2 ? 1 : Math.abs(t) === width / 2 ? 0.5 : 0)

/** Normalised sinc: sin(πx)/(πx), with sinc(0) = 1. */
export const sinc = (x: number) => (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x))

/** Uniform quantiser to `bits` bits over [−range, range]. */
export function quantize(v: number, bits: number, range = 1): number {
  const levels = 2 ** bits
  const step = (2 * range) / (levels - 1)
  const clamped = Math.max(-range, Math.min(range, v))
  return Math.round((clamped + range) / step) * step - range
}

/**
 * The frequency you actually observe when a sinusoid of frequency f is sampled at fs.
 * Result is in [0, fs/2].
 */
export function aliasFrequency(f: number, fs: number): number {
  const r = ((f % fs) + fs) % fs
  return r > fs / 2 ? fs - r : r
}
