import { fftInPlace } from './fft'

export interface ContinuousSpectrum {
  f: Float64Array // frequencies in Hz, ascending, from −N/(2T) to (N/2 − 1)/T
  re: Float64Array
  im: Float64Array
  mag: Float64Array
  phase: Float64Array
  t: Float64Array // the time samples used
  x: Float64Array // signal real part at those times
  xi: Float64Array // signal imaginary part
  dt: number
  df: number
}

/**
 * Numerical continuous-time Fourier transform  X(f) = ∫ x(t) e^{−i2πft} dt
 * using a Riemann sum over t ∈ [−T/2, T/2) with N samples, evaluated by the FFT.
 * Accurate when x(t) is negligible outside the window and band-limited below N/(2T).
 *
 * With t_n = −T/2 + nΔt and f_k = k/T:  X(f_k) ≈ Δt · (−1)^k · FFT{x}[k].
 */
export function ctft(fn: (t: number) => number | [number, number], T = 16, N = 1024): ContinuousSpectrum {
  const dt = T / N
  const re = new Float64Array(N)
  const im = new Float64Array(N)
  const t = new Float64Array(N)
  const x = new Float64Array(N)
  const xi = new Float64Array(N)
  for (let n = 0; n < N; n++) {
    t[n] = -T / 2 + n * dt
    const v = fn(t[n])
    if (Array.isArray(v)) {
      re[n] = v[0]
      im[n] = v[1]
    } else re[n] = v
    x[n] = re[n]
    xi[n] = im[n]
  }
  fftInPlace(re, im)
  const f = new Float64Array(N)
  const oRe = new Float64Array(N)
  const oIm = new Float64Array(N)
  const mag = new Float64Array(N)
  const phase = new Float64Array(N)
  let peak = 0
  for (let j = 0; j < N; j++) {
    const k = j - N / 2 // −N/2 .. N/2−1
    const idx = (k + N) % N
    const s = (k & 1 ? -1 : 1) * dt
    f[j] = k / T
    oRe[j] = re[idx] * s
    oIm[j] = im[idx] * s
    mag[j] = Math.hypot(oRe[j], oIm[j])
    if (mag[j] > peak) peak = mag[j]
  }
  for (let j = 0; j < N; j++) phase[j] = mag[j] > peak * 1e-3 ? Math.atan2(oIm[j], oRe[j]) : NaN
  return { f, re: oRe, im: oIm, mag, phase, t, x, xi, dt, df: 1 / T }
}

/** ∫|x(t)|² dt and ∫|X(f)|² df, for checking Parseval's theorem. */
export function energies(s: ContinuousSpectrum): { time: number; freq: number } {
  let et = 0
  let ef = 0
  for (let i = 0; i < s.x.length; i++) et += (s.x[i] ** 2 + s.xi[i] ** 2) * s.dt
  for (let i = 0; i < s.mag.length; i++) ef += s.mag[i] ** 2 * s.df
  return { time: et, freq: ef }
}
