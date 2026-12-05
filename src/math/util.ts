export const TAU = 2 * Math.PI

export function linspace(start: number, end: number, n: number): Float64Array {
  const out = new Float64Array(n)
  if (n === 1) {
    out[0] = start
    return out
  }
  const step = (end - start) / (n - 1)
  for (let i = 0; i < n; i++) out[i] = start + i * step
  return out
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** Round to a fixed number of decimals and remove "-0". */
export function round(v: number, digits = 3): number {
  const f = 10 ** digits
  const r = Math.round(v * f) / f
  return Object.is(r, -0) ? 0 : r
}

export function fmt(v: number, digits = 3): string {
  return round(v, digits).toFixed(digits)
}

export const isPowerOfTwo = (n: number) => n > 0 && (n & (n - 1)) === 0
export const nextPow2 = (n: number) => 2 ** Math.ceil(Math.log2(Math.max(1, n)))

/** Convert a linear magnitude to decibels relative to `ref`, with a floor. */
export function toDb(mag: number, ref = 1, floor = -120): number {
  if (mag <= 0) return floor
  return Math.max(floor, 20 * Math.log10(mag / ref))
}

export function energy(x: ArrayLike<number>): number {
  let e = 0
  for (let i = 0; i < x.length; i++) e += x[i] * x[i]
  return e
}

/** Small deterministic PRNG (mulberry32) so demos with noise are repeatable. */
export function rng(seed = 1): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Standard normal sample via Box–Muller. */
export function gaussian(rand: () => number): number {
  const u = Math.max(rand(), 1e-12)
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}
