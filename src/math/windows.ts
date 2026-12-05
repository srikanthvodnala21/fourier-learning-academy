import { TAU } from './util'

export type WindowType = 'rectangular' | 'hann' | 'hamming' | 'blackman'
export const WINDOW_TYPES: WindowType[] = ['rectangular', 'hann', 'hamming', 'blackman']

/** Symmetric window of length N (n = 0..N−1). */
export function windowValue(type: WindowType, n: number, N: number): number {
  if (N === 1) return 1
  const x = (TAU * n) / (N - 1)
  switch (type) {
    case 'rectangular':
      return 1
    case 'hann':
      return 0.5 - 0.5 * Math.cos(x)
    case 'hamming':
      return 0.54 - 0.46 * Math.cos(x)
    case 'blackman':
      return 0.42 - 0.5 * Math.cos(x) + 0.08 * Math.cos(2 * x)
  }
}

export function makeWindow(type: WindowType, N: number): Float64Array {
  const w = new Float64Array(N)
  for (let n = 0; n < N; n++) w[n] = windowValue(type, n, N)
  return w
}

export function applyWindow(x: ArrayLike<number>, type: WindowType): Float64Array {
  const N = x.length
  const out = new Float64Array(N)
  for (let n = 0; n < N; n++) out[n] = x[n] * windowValue(type, n, N)
  return out
}

/** Sum of the window divided by N: used to correct amplitude estimates. */
export function coherentGain(type: WindowType, N: number): number {
  let s = 0
  for (let n = 0; n < N; n++) s += windowValue(type, n, N)
  return s / N
}

export const WINDOW_FORMULAS: Record<WindowType, string> = {
  rectangular: String.raw`w[n] = 1`,
  hann: String.raw`w[n] = 0.5 - 0.5\cos\!\left(\frac{2\pi n}{N-1}\right)`,
  hamming: String.raw`w[n] = 0.54 - 0.46\cos\!\left(\frac{2\pi n}{N-1}\right)`,
  blackman: String.raw`w[n] = 0.42 - 0.5\cos\!\left(\frac{2\pi n}{N-1}\right) + 0.08\cos\!\left(\frac{4\pi n}{N-1}\right)`,
}
