import { TAU } from './util'

export interface Spectrum {
  re: Float64Array
  im: Float64Array
}

/**
 * Direct Discrete Fourier Transform, O(N²):
 *   X[k] = Σ_{n=0}^{N−1} x[n] · e^{−i2πkn/N}
 * Accepts complex input (im optional).
 */
export function dft(xRe: ArrayLike<number>, xIm?: ArrayLike<number>): Spectrum {
  const N = xRe.length
  const re = new Float64Array(N)
  const im = new Float64Array(N)
  for (let k = 0; k < N; k++) {
    let sr = 0
    let si = 0
    for (let n = 0; n < N; n++) {
      const ang = (-TAU * k * n) / N
      const c = Math.cos(ang)
      const s = Math.sin(ang)
      const xr = xRe[n]
      const xi = xIm ? xIm[n] : 0
      sr += xr * c - xi * s
      si += xr * s + xi * c
    }
    re[k] = sr
    im[k] = si
  }
  return { re, im }
}

/** Inverse DFT: x[n] = (1/N) Σ_k X[k] e^{+i2πkn/N}. */
export function idft(XRe: ArrayLike<number>, XIm: ArrayLike<number>): Spectrum {
  const N = XRe.length
  const re = new Float64Array(N)
  const im = new Float64Array(N)
  for (let n = 0; n < N; n++) {
    let sr = 0
    let si = 0
    for (let k = 0; k < N; k++) {
      const ang = (TAU * k * n) / N
      const c = Math.cos(ang)
      const s = Math.sin(ang)
      sr += XRe[k] * c - XIm[k] * s
      si += XRe[k] * s + XIm[k] * c
    }
    re[n] = sr / N
    im[n] = si / N
  }
  return { re, im }
}

export interface DftTerm {
  n: number
  x: number
  angle: number // −2πkn/N
  cos: number
  sin: number
  re: number // x[n]·cos(angle)
  im: number // x[n]·sin(angle)
}

/** Every term of the sum for one frequency bin k, for step-by-step teaching. */
export function dftTerms(x: ArrayLike<number>, k: number): DftTerm[] {
  const N = x.length
  const out: DftTerm[] = []
  for (let n = 0; n < N; n++) {
    const angle = (-TAU * k * n) / N
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    out.push({ n, x: x[n], angle, cos: c, sin: s, re: x[n] * c, im: x[n] * s })
  }
  return out
}

export function magnitudes(s: Spectrum): Float64Array {
  const out = new Float64Array(s.re.length)
  for (let i = 0; i < out.length; i++) out[i] = Math.hypot(s.re[i], s.im[i])
  return out
}

/** Phase of each bin; bins whose magnitude is tiny get phase 0 to avoid noise. */
export function phases(s: Spectrum, eps = 1e-9): Float64Array {
  const out = new Float64Array(s.re.length)
  for (let i = 0; i < out.length; i++) {
    out[i] = Math.hypot(s.re[i], s.im[i]) < eps ? 0 : Math.atan2(s.im[i], s.re[i])
  }
  return out
}

/** Frequency in Hz of bin k for N samples at rate fs. */
export const binFrequency = (k: number, N: number, fs: number) => (k * fs) / N
