import type { Spectrum } from './dft'
import { isPowerOfTwo, TAU } from './util'

/** Reverse the lowest `bits` bits of i. Example (bits=3): 1 (001) → 4 (100). */
export function bitReverse(i: number, bits: number): number {
  let r = 0
  for (let b = 0; b < bits; b++) {
    r = (r << 1) | (i & 1)
    i >>= 1
  }
  return r
}

export function bitReversalOrder(N: number): number[] {
  const bits = Math.log2(N)
  return Array.from({ length: N }, (_, i) => bitReverse(i, bits))
}

/**
 * In-place iterative radix-2 Cooley–Tukey FFT (decimation in time).
 * `re` and `im` must have the same power-of-two length.
 * inverse=true computes the unscaled inverse; use ifft() for the scaled one.
 */
export function fftInPlace(re: Float64Array, im: Float64Array, inverse = false): void {
  const N = re.length
  if (!isPowerOfTwo(N)) throw new Error(`FFT length must be a power of two (got ${N})`)
  const bits = Math.log2(N)
  for (let i = 0; i < N; i++) {
    const j = bitReverse(i, bits)
    if (j > i) {
      ;[re[i], re[j]] = [re[j], re[i]]
      ;[im[i], im[j]] = [im[j], im[i]]
    }
  }
  const sign = inverse ? 1 : -1
  for (let size = 2; size <= N; size <<= 1) {
    const half = size >> 1
    const step = (sign * TAU) / size
    for (let start = 0; start < N; start += size) {
      for (let k = 0; k < half; k++) {
        const wr = Math.cos(step * k)
        const wi = Math.sin(step * k)
        const a = start + k
        const b = a + half
        const tr = re[b] * wr - im[b] * wi
        const ti = re[b] * wi + im[b] * wr
        re[b] = re[a] - tr
        im[b] = im[a] - ti
        re[a] += tr
        im[a] += ti
      }
    }
  }
}

export function fft(xRe: ArrayLike<number>, xIm?: ArrayLike<number>): Spectrum {
  const re = Float64Array.from(xRe as ArrayLike<number>)
  const im = xIm ? Float64Array.from(xIm as ArrayLike<number>) : new Float64Array(re.length)
  fftInPlace(re, im)
  return { re, im }
}

export function ifft(XRe: ArrayLike<number>, XIm: ArrayLike<number>): Spectrum {
  const re = Float64Array.from(XRe as ArrayLike<number>)
  const im = Float64Array.from(XIm as ArrayLike<number>)
  fftInPlace(re, im, true)
  const N = re.length
  for (let i = 0; i < N; i++) {
    re[i] /= N
    im[i] /= N
  }
  return { re, im }
}

/** Zero-pad (or truncate) to length L. */
export function padTo(x: ArrayLike<number>, L: number): Float64Array {
  const out = new Float64Array(L)
  for (let i = 0; i < Math.min(L, x.length); i++) out[i] = x[i]
  return out
}

export interface Butterfly {
  top: number
  bottom: number
  /** Twiddle factor W_size^k = e^{−i2πk/size}. */
  k: number
  size: number
  twRe: number
  twIm: number
  inTop: [number, number]
  inBottom: [number, number]
  outTop: [number, number]
  outBottom: [number, number]
}

export interface FftTrace {
  N: number
  order: number[]
  /** Values after bit-reversal, then after each stage. */
  values: [number, number][][]
  stages: Butterfly[][]
}

/** Run the FFT while recording every butterfly, for the step-by-step visualizer. */
export function fftTrace(x: ArrayLike<number>, xIm?: ArrayLike<number>): FftTrace {
  const N = x.length
  if (!isPowerOfTwo(N)) throw new Error('FFT length must be a power of two')
  const order = bitReversalOrder(N)
  let cur: [number, number][] = order.map((i) => [x[i], xIm ? xIm[i] : 0])
  const values = [cur.map((v) => [...v] as [number, number])]
  const stages: Butterfly[][] = []
  for (let size = 2; size <= N; size <<= 1) {
    const half = size >> 1
    const next = cur.map((v) => [...v] as [number, number])
    const flies: Butterfly[] = []
    for (let start = 0; start < N; start += size) {
      for (let k = 0; k < half; k++) {
        const a = start + k
        const b = a + half
        const wr = Math.cos((-TAU * k) / size)
        const wi = Math.sin((-TAU * k) / size)
        const [br, bi] = cur[b]
        const tr = br * wr - bi * wi
        const ti = br * wi + bi * wr
        next[a] = [cur[a][0] + tr, cur[a][1] + ti]
        next[b] = [cur[a][0] - tr, cur[a][1] - ti]
        flies.push({ top: a, bottom: b, k, size, twRe: wr, twIm: wi, inTop: cur[a], inBottom: cur[b], outTop: next[a], outBottom: next[b] })
      }
    }
    stages.push(flies)
    values.push(next)
    cur = next
  }
  return { N, order, values, stages }
}

/** Approximate count of complex multiplications. */
export const dftMultiplications = (N: number) => N * N
export const fftMultiplications = (N: number) => (N / 2) * Math.log2(N)
