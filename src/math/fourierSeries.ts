import { TAU } from './util'
import { unitWave, type WaveType } from './signals'

/**
 * Trigonometric Fourier series of a period-1 function, in the convention used throughout the course:
 *
 *   f(x) = a₀ + Σ_{n≥1} [ aₙ cos(2πnx) + bₙ sin(2πnx) ]
 *   a₀ = ∫₀¹ f(x) dx,   aₙ = 2∫₀¹ f(x) cos(2πnx) dx,   bₙ = 2∫₀¹ f(x) sin(2πnx) dx
 *
 * Index 0 of the `a`/`b` arrays is unused so that a[n] means the nth harmonic.
 */
export interface SeriesCoefficients {
  a0: number
  a: number[]
  b: number[]
}

export type SeriesShape = WaveType | 'halfwave' | 'pulse'

/** Exact (closed-form) coefficients of the built-in unit waveforms, up to harmonic nMax. */
export function analyticCoefficients(type: WaveType, nMax: number): SeriesCoefficients {
  const a = new Array(nMax + 1).fill(0)
  const b = new Array(nMax + 1).fill(0)
  for (let n = 1; n <= nMax; n++) {
    switch (type) {
      case 'sine':
        b[n] = n === 1 ? 1 : 0
        break
      case 'cosine':
        a[n] = n === 1 ? 1 : 0
        break
      case 'square':
        b[n] = n % 2 === 1 ? 4 / (Math.PI * n) : 0
        break
      case 'triangle':
        b[n] = n % 2 === 1 ? ((((n - 1) / 2) % 2 === 0 ? 1 : -1) * 8) / (Math.PI * Math.PI * n * n) : 0
        break
      case 'sawtooth':
        b[n] = ((n % 2 === 1 ? 1 : -1) * 2) / (Math.PI * n)
        break
    }
  }
  return { a0: 0, a, b }
}

/** Numerical coefficients of any period-1 function using a midpoint rule with `samples` points. */
export function numericCoefficients(f: (x: number) => number, nMax: number, samples = 4096): SeriesCoefficients {
  const a = new Array(nMax + 1).fill(0)
  const b = new Array(nMax + 1).fill(0)
  let a0 = 0
  const dx = 1 / samples
  const vals = new Float64Array(samples)
  for (let i = 0; i < samples; i++) {
    vals[i] = f((i + 0.5) * dx)
    a0 += vals[i] * dx
  }
  for (let n = 1; n <= nMax; n++) {
    let sa = 0
    let sb = 0
    for (let i = 0; i < samples; i++) {
      const x = (i + 0.5) * dx
      sa += vals[i] * Math.cos(TAU * n * x)
      sb += vals[i] * Math.sin(TAU * n * x)
    }
    a[n] = 2 * sa * dx
    b[n] = 2 * sb * dx
  }
  return { a0, a, b }
}

/** Unit-amplitude period-1 shapes, including two that are only handled numerically. */
export function shapeFunction(shape: SeriesShape, duty = 0.25): (x: number) => number {
  if (shape === 'halfwave') return (x) => Math.max(0, Math.sin(TAU * x))
  if (shape === 'pulse') return (x) => {
    const f = x - Math.floor(x)
    return f < duty ? 1 : 0
  }
  return (x) => unitWave(shape, x)
}

export function coefficientsFor(shape: SeriesShape, nMax: number, duty = 0.25): SeriesCoefficients {
  if (shape === 'halfwave' || shape === 'pulse') return numericCoefficients(shapeFunction(shape, duty), nMax)
  return analyticCoefficients(shape, nMax)
}

/** Partial sum S_N(x) using harmonics 1..N (optionally only those enabled in `mask`). */
export function partialSum(c: SeriesCoefficients, x: number, N: number, mask?: boolean[]): number {
  let s = c.a0
  const top = Math.min(N, c.a.length - 1)
  for (let n = 1; n <= top; n++) {
    if (mask && !mask[n]) continue
    s += c.a[n] * Math.cos(TAU * n * x) + c.b[n] * Math.sin(TAU * n * x)
  }
  return s
}

/** Amplitude and phase of harmonic n written as Aₙ sin(2πnx + φₙ). */
export function harmonicPolar(c: SeriesCoefficients, n: number): { amplitude: number; phase: number } {
  return { amplitude: Math.hypot(c.a[n], c.b[n]), phase: Math.atan2(c.a[n], c.b[n]) }
}

/**
 * Complex coefficients cₙ for n = −N..N, where f(x) = Σ cₙ e^{i2πnx}.
 * Relation: c₀ = a₀, cₙ = (aₙ − i bₙ)/2, c₋ₙ = conj(cₙ).
 */
export function complexCoefficients(c: SeriesCoefficients, N: number): { n: number; re: number; im: number }[] {
  const out: { n: number; re: number; im: number }[] = []
  for (let n = -N; n <= N; n++) {
    if (n === 0) out.push({ n, re: c.a0, im: 0 })
    else {
      const k = Math.abs(n)
      const an = c.a[k] ?? 0
      const bn = c.b[k] ?? 0
      out.push({ n, re: an / 2, im: n > 0 ? -bn / 2 : bn / 2 })
    }
  }
  return out
}

/** Mean-square value of the function over one period (numerical). */
export function meanSquare(f: (x: number) => number, samples = 8192): number {
  let s = 0
  for (let i = 0; i < samples; i++) {
    const v = f((i + 0.5) / samples)
    s += v * v
  }
  return s / samples
}

/** Parseval: mean of f² = a₀² + ½ Σ (aₙ² + bₙ²). Returns the right-hand side up to N harmonics. */
export function parsevalSum(c: SeriesCoefficients, N: number): number {
  let s = c.a0 * c.a0
  for (let n = 1; n <= Math.min(N, c.a.length - 1); n++) s += 0.5 * (c.a[n] ** 2 + c.b[n] ** 2)
  return s
}

/** Largest value of the partial sum over one period: shows the Gibbs overshoot. */
export function peakOfPartialSum(c: SeriesCoefficients, N: number, samples = 4000): number {
  let peak = -Infinity
  for (let i = 0; i < samples; i++) peak = Math.max(peak, partialSum(c, i / samples, N))
  return peak
}
