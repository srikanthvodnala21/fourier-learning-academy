import { fft, ifft } from './fft'
import { nextPow2 } from './util'

export type FilterType = 'lowpass' | 'highpass' | 'bandpass' | 'bandstop'
export const FILTER_TYPES: FilterType[] = ['lowpass', 'highpass', 'bandpass', 'bandstop']

/** Ideal ("brick-wall") frequency response: 1 in the pass band, 0 elsewhere. */
export function idealResponse(type: FilterType, f: number, lo: number, hi: number): number {
  const a = Math.abs(f)
  switch (type) {
    case 'lowpass':
      return a <= lo ? 1 : 0
    case 'highpass':
      return a >= lo ? 1 : 0
    case 'bandpass':
      return a >= lo && a <= hi ? 1 : 0
    case 'bandstop':
      return a >= lo && a <= hi ? 0 : 1
  }
}

/**
 * Filter a real signal in the frequency domain: FFT → multiply by H(f) → inverse FFT.
 * The signal is zero-padded to a power of two and the result trimmed back.
 * H is applied symmetrically to positive and negative frequencies, so the output stays real.
 */
export function filterSignal(x: ArrayLike<number>, fs: number, H: (fHz: number) => number): Float64Array {
  const N = x.length
  const L = nextPow2(N)
  const re = new Float64Array(L)
  for (let i = 0; i < N; i++) re[i] = x[i]
  const X = fft(re)
  for (let k = 0; k < L; k++) {
    const f = k <= L / 2 ? (k * fs) / L : ((k - L) * fs) / L
    const g = H(f)
    X.re[k] *= g
    X.im[k] *= g
  }
  const y = ifft(X.re, X.im)
  return y.re.slice(0, N)
}

/** Linear convolution (direct sum): (x * h)[n] = Σ_k x[k] h[n−k]. */
export function convolve(x: ArrayLike<number>, h: ArrayLike<number>): Float64Array {
  const out = new Float64Array(x.length + h.length - 1)
  for (let i = 0; i < x.length; i++) for (let j = 0; j < h.length; j++) out[i + j] += x[i] * h[j]
  return out
}

/** Linear convolution through the FFT (convolution theorem). Same result as convolve(). */
export function convolveFft(x: ArrayLike<number>, h: ArrayLike<number>): Float64Array {
  const M = x.length + h.length - 1
  const L = nextPow2(M)
  const a = new Float64Array(L)
  const b = new Float64Array(L)
  a.set(x as ArrayLike<number>)
  b.set(h as ArrayLike<number>)
  const A = fft(a)
  const B = fft(b)
  const re = new Float64Array(L)
  const im = new Float64Array(L)
  for (let k = 0; k < L; k++) {
    re[k] = A.re[k] * B.re[k] - A.im[k] * B.im[k]
    im[k] = A.re[k] * B.im[k] + A.im[k] * B.re[k]
  }
  return ifft(re, im).re.slice(0, M)
}

/**
 * Cross-correlation r[lag] = Σ_n received[n + lag] · template[n] for lag = 0..maxLag.
 * If `received` contains a copy of `template` delayed by d samples, r peaks at lag = d.
 */
export function crossCorrelate(received: ArrayLike<number>, template: ArrayLike<number>, maxLag: number): Float64Array {
  const out = new Float64Array(maxLag + 1)
  for (let lag = 0; lag <= maxLag; lag++) {
    let s = 0
    for (let n = 0; n < template.length; n++) {
      const i = n + lag
      if (i < received.length) s += received[i] * template[n]
    }
    out[lag] = s
  }
  return out
}
