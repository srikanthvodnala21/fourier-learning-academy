import { fftInPlace } from './fft'
import { nextPow2, TAU } from './util'

export interface DwtLevel {
  approximation: Float64Array
  detail: Float64Array
}

/** One level of the orthonormal Haar wavelet transform. Length must be even. */
export function haarStep(x: ArrayLike<number>): DwtLevel {
  const h = Math.floor(x.length / 2)
  const approximation = new Float64Array(h)
  const detail = new Float64Array(h)
  for (let i = 0; i < h; i++) {
    approximation[i] = (x[2 * i] + x[2 * i + 1]) / Math.SQRT2
    detail[i] = (x[2 * i] - x[2 * i + 1]) / Math.SQRT2
  }
  return { approximation, detail }
}

export function haarInverseStep(approximation: ArrayLike<number>, detail: ArrayLike<number>): Float64Array {
  const out = new Float64Array(approximation.length * 2)
  for (let i = 0; i < approximation.length; i++) {
    out[2 * i] = (approximation[i] + detail[i]) / Math.SQRT2
    out[2 * i + 1] = (approximation[i] - detail[i]) / Math.SQRT2
  }
  return out
}

/** Multi-level Haar DWT. Returns details from finest to coarsest plus the final approximation. */
export function haarDwt(x: ArrayLike<number>, levels: number): { details: Float64Array[]; approximation: Float64Array } {
  let cur: Float64Array = Float64Array.from(x as ArrayLike<number>)
  const details: Float64Array[] = []
  for (let l = 0; l < levels && cur.length >= 2; l++) {
    const s = haarStep(cur)
    details.push(s.detail)
    cur = s.approximation
  }
  return { details, approximation: cur }
}

export function haarIdwt(details: Float64Array[], approximation: Float64Array): Float64Array {
  let cur = approximation
  for (let l = details.length - 1; l >= 0; l--) cur = haarInverseStep(cur, details[l])
  return cur
}

/**
 * Continuous wavelet transform with a complex Morlet wavelet (ω₀ = 6), computed by FFT
 * convolution. Returns |W(scale, t)| for each requested analysis frequency in Hz.
 */
export function morletCwt(signal: ArrayLike<number>, fs: number, freqs: number[]): Float32Array[] {
  const N = signal.length
  const L = nextPow2(2 * N)
  const sRe = new Float64Array(L)
  const sIm = new Float64Array(L)
  for (let i = 0; i < N; i++) sRe[i] = signal[i]
  fftInPlace(sRe, sIm)
  const w0 = 6
  const rows: Float32Array[] = []
  for (const f of freqs) {
    const scale = w0 / (TAU * f) // seconds
    // Fourier transform of the analytic Morlet wavelet at this scale, applied in the frequency domain.
    const pRe = new Float64Array(L)
    const pIm = new Float64Array(L)
    for (let k = 0; k < L; k++) {
      const freqHz = k <= L / 2 ? (k * fs) / L : ((k - L) * fs) / L
      const w = TAU * freqHz
      const psi = w > 0 ? Math.pow(Math.PI, -0.25) * Math.exp(-0.5 * (scale * w - w0) ** 2) * Math.sqrt(TAU * scale * fs) : 0
      pRe[k] = sRe[k] * psi
      pIm[k] = sIm[k] * psi
    }
    fftInPlace(pRe, pIm, true)
    const row = new Float32Array(N)
    for (let i = 0; i < N; i++) row[i] = Math.hypot(pRe[i], pIm[i]) / L
    rows.push(row)
  }
  return rows
}
