import { fftInPlace } from './fft'
import { makeWindow, type WindowType } from './windows'

export interface Spectrogram {
  /** frames[t][k] = magnitude in dB of bin k in frame t (k = 0..size/2). */
  frames: Float32Array[]
  frameTimes: number[]
  binHz: number
  size: number
  hop: number
  maxDb: number
}

/** Short-Time Fourier Transform. `size` must be a power of two. */
export function stft(signal: ArrayLike<number>, fs: number, size: number, hop: number, windowType: WindowType = 'hann'): Spectrogram {
  const win = makeWindow(windowType, size)
  const frames: Float32Array[] = []
  const frameTimes: number[] = []
  const re = new Float64Array(size)
  const im = new Float64Array(size)
  let maxDb = -Infinity
  for (let start = 0; start + size <= signal.length; start += hop) {
    for (let n = 0; n < size; n++) {
      re[n] = signal[start + n] * win[n]
      im[n] = 0
    }
    fftInPlace(re, im)
    const half = size / 2
    const frame = new Float32Array(half + 1)
    for (let k = 0; k <= half; k++) {
      const db = 20 * Math.log10(Math.hypot(re[k], im[k]) + 1e-12)
      frame[k] = db
      if (db > maxDb) maxDb = db
    }
    frames.push(frame)
    frameTimes.push((start + size / 2) / fs)
  }
  return { frames, frameTimes, binHz: fs / size, size, hop, maxDb }
}
