import { describe, expect, it } from 'vitest'
import { dft, idft, dftTerms, magnitudes } from './dft'
import { fft, ifft, bitReverse, bitReversalOrder, fftTrace, padTo } from './fft'
import { fft2d, fftshift2d } from './fft2d'
import {
  analyticCoefficients, numericCoefficients, partialSum, complexCoefficients, meanSquare, parsevalSum,
  peakOfPartialSum, shapeFunction, coefficientsFor,
} from './fourierSeries'
import { unitWave, aliasFrequency, quantize, WAVE_TYPES } from './signals'
import { makeWindow, coherentGain } from './windows'
import { stft } from './stft'
import { haarDwt, haarIdwt, morletCwt } from './wavelets'
import { convolve, convolveFft, crossCorrelate, filterSignal, idealResponse } from './filters'
import { dct8x8, idct8x8, quantTable } from './dct'
import { add, mul, div, expi, abs, arg } from './complex'
import { energy, rng, TAU } from './util'

const rand = rng(42)
const randomSignal = (n: number) => Array.from({ length: n }, () => rand() * 2 - 1)

describe('complex numbers', () => {
  it('multiplies and divides correctly', () => {
    const z = mul({ re: 1, im: 2 }, { re: 3, im: -1 }) // (1+2i)(3−i) = 5 + 5i
    expect(z).toEqual({ re: 5, im: 5 })
    const q = div(z, { re: 3, im: -1 })
    expect(q.re).toBeCloseTo(1)
    expect(q.im).toBeCloseTo(2)
    expect(abs(add({ re: 3, im: 0 }, { re: 0, im: 4 }))).toBe(5)
  })
  it("satisfies Euler's identity e^{iπ} + 1 = 0", () => {
    const z = expi(Math.PI)
    expect(z.re + 1).toBeCloseTo(0, 12)
    expect(z.im).toBeCloseTo(0, 12)
    expect(arg(expi(1))).toBeCloseTo(1)
  })
})

describe('waveforms', () => {
  it('square, triangle and sawtooth have the documented values', () => {
    expect(unitWave('square', 0.25)).toBe(1)
    expect(unitWave('square', 0.75)).toBe(-1)
    expect(unitWave('triangle', 0.25)).toBeCloseTo(1)
    expect(unitWave('triangle', 0.75)).toBeCloseTo(-1)
    expect(unitWave('triangle', 0)).toBeCloseTo(0)
    expect(unitWave('sawtooth', 0.25)).toBeCloseTo(0.5)
    expect(unitWave('sawtooth', 0)).toBe(0)
  })
  it('computes alias frequencies', () => {
    expect(aliasFrequency(7, 10)).toBe(3)
    expect(aliasFrequency(12, 10)).toBe(2)
    expect(aliasFrequency(3, 10)).toBe(3)
    expect(aliasFrequency(10, 10)).toBe(0)
  })
  it('quantises to the requested number of levels', () => {
    const levels = new Set<number>()
    for (let v = -1; v <= 1; v += 0.001) levels.add(quantize(v, 2))
    expect(levels.size).toBe(4)
  })
})

describe('Fourier series', () => {
  it('analytic coefficients match numerical integration for every built-in wave', () => {
    for (const type of WAVE_TYPES) {
      const exact = analyticCoefficients(type, 9)
      const num = numericCoefficients((x) => unitWave(type, x), 9, 20000)
      expect(num.a0).toBeCloseTo(0, 3)
      for (let n = 1; n <= 9; n++) {
        expect(num.a[n]).toBeCloseTo(exact.a[n], 3)
        expect(num.b[n]).toBeCloseTo(exact.b[n], 3)
      }
    }
  })
  it('square-wave coefficients are 4/(πn) for odd n', () => {
    const c = analyticCoefficients('square', 5)
    expect(c.b[1]).toBeCloseTo(4 / Math.PI)
    expect(c.b[2]).toBe(0)
    expect(c.b[3]).toBeCloseTo(4 / (3 * Math.PI))
  })
  it('partial sums converge away from discontinuities', () => {
    const c = analyticCoefficients('triangle', 201)
    expect(partialSum(c, 0.1, 201)).toBeCloseTo(unitWave('triangle', 0.1), 3)
    const s = analyticCoefficients('square', 401)
    expect(partialSum(s, 0.25, 401)).toBeCloseTo(1, 2)
  })
  it('shows the Gibbs overshoot of about 9% of the jump', () => {
    const c = analyticCoefficients('square', 199)
    const peak = peakOfPartialSum(c, 199, 20000)
    // Jump is 2, overshoot ≈ 0.0895 × 2 ⇒ peak ≈ 1.179
    expect(peak).toBeGreaterThan(1.17)
    expect(peak).toBeLessThan(1.19)
  })
  it("satisfies Parseval's theorem", () => {
    for (const type of ['square', 'sawtooth', 'triangle'] as const) {
      const c = analyticCoefficients(type, 4000)
      expect(parsevalSum(c, 4000)).toBeCloseTo(meanSquare((x) => unitWave(type, x)), 3)
    }
  })
  it('complex coefficients reconstruct the same function', () => {
    const c = coefficientsFor('halfwave', 15)
    const cc = complexCoefficients(c, 15)
    const x = 0.37
    let re = 0
    let im = 0
    for (const { n, re: cr, im: ci } of cc) {
      re += cr * Math.cos(TAU * n * x) - ci * Math.sin(TAU * n * x)
      im += cr * Math.sin(TAU * n * x) + ci * Math.cos(TAU * n * x)
    }
    expect(im).toBeCloseTo(0, 10)
    expect(re).toBeCloseTo(partialSum(c, x, 15), 10)
    expect(c.a0).toBeCloseTo(1 / Math.PI, 4) // mean of a half-wave rectified sine
    expect(shapeFunction('pulse', 0.25)(0.1)).toBe(1)
  })
})

describe('DFT and FFT', () => {
  it('DFT of a known signal', () => {
    const X = dft([1, 2, 3, 4])
    expect(Array.from(X.re).map((v) => +v.toFixed(10) + 0)).toEqual([10, -2, -2, -2])
    expect(Array.from(X.im).map((v) => +v.toFixed(10) + 0)).toEqual([0, 2, 0, -2])
  })
  it('IDFT inverts the DFT', () => {
    const x = randomSignal(12)
    const X = dft(x)
    const y = idft(X.re, X.im)
    x.forEach((v, i) => expect(y.re[i]).toBeCloseTo(v, 10))
  })
  it('dftTerms sum to the DFT bin', () => {
    const x = randomSignal(8)
    const X = dft(x)
    const terms = dftTerms(x, 3)
    expect(terms.reduce((s, t) => s + t.re, 0)).toBeCloseTo(X.re[3], 10)
    expect(terms.reduce((s, t) => s + t.im, 0)).toBeCloseTo(X.im[3], 10)
  })
  it('FFT equals the direct DFT for many sizes', () => {
    for (const N of [1, 2, 4, 8, 16, 64, 256]) {
      const x = randomSignal(N)
      const xi = randomSignal(N)
      const A = dft(x, xi)
      const B = fft(x, xi)
      for (let k = 0; k < N; k++) {
        expect(B.re[k]).toBeCloseTo(A.re[k], 9)
        expect(B.im[k]).toBeCloseTo(A.im[k], 9)
      }
    }
  })
  it('IFFT inverts the FFT', () => {
    const x = randomSignal(128)
    const X = fft(x)
    const y = ifft(X.re, X.im)
    x.forEach((v, i) => expect(y.re[i]).toBeCloseTo(v, 10))
  })
  it('rejects non power-of-two sizes', () => {
    expect(() => fft([1, 2, 3])).toThrow()
  })
  it('bit reversal', () => {
    expect(bitReverse(1, 3)).toBe(4)
    expect(bitReverse(6, 3)).toBe(3)
    expect(bitReversalOrder(8)).toEqual([0, 4, 2, 6, 1, 5, 3, 7])
  })
  it('the traced FFT produces the same output as the DFT', () => {
    const x = randomSignal(8)
    const t = fftTrace(x)
    const X = dft(x)
    const last = t.values[t.values.length - 1]
    expect(t.stages.length).toBe(3)
    expect(t.stages[0].length).toBe(4)
    last.forEach(([r, i], k) => {
      expect(r).toBeCloseTo(X.re[k], 10)
      expect(i).toBeCloseTo(X.im[k], 10)
    })
  })
  it("Parseval's theorem for the DFT", () => {
    const x = randomSignal(64)
    const m = magnitudes(fft(x))
    expect(energy(m) / 64).toBeCloseTo(energy(x), 9)
  })
  it('a pure tone on a bin lands in exactly one bin pair', () => {
    const N = 32
    const x = Array.from({ length: N }, (_, n) => Math.cos((TAU * 5 * n) / N))
    const m = magnitudes(fft(x))
    expect(m[5]).toBeCloseTo(N / 2, 9)
    expect(m[27]).toBeCloseTo(N / 2, 9)
    expect(m[4]).toBeCloseTo(0, 9)
    expect(padTo([1, 2], 4)).toEqual(Float64Array.from([1, 2, 0, 0]))
  })
})

describe('2-D FFT', () => {
  it('round-trips and puts DC at the centre after shifting', () => {
    const w = 8
    const h = 8
    const re = Float64Array.from({ length: 64 }, () => rand())
    const orig = re.slice()
    const im = new Float64Array(64)
    fft2d(re, im, w, h)
    const dc = re[0]
    expect(dc).toBeCloseTo(orig.reduce((a, b) => a + b, 0), 9)
    expect(fftshift2d(re, w, h)[4 * 8 + 4]).toBeCloseTo(dc, 12)
    fft2d(re, im, w, h, true)
    orig.forEach((v, i) => expect(re[i]).toBeCloseTo(v, 10))
  })
})

describe('windows and STFT', () => {
  it('windows have the right end and centre values', () => {
    const h = makeWindow('hann', 65)
    expect(h[0]).toBeCloseTo(0)
    expect(h[32]).toBeCloseTo(1)
    expect(makeWindow('hamming', 65)[0]).toBeCloseTo(0.08)
    expect(makeWindow('blackman', 65)[0]).toBeCloseTo(0, 10)
    expect(coherentGain('rectangular', 10)).toBe(1)
    expect(coherentGain('hann', 1001)).toBeCloseTo(0.5, 2)
  })
  it('a spectrogram of a pure tone peaks at the tone frequency', () => {
    const fs = 8000
    const x = Array.from({ length: 4096 }, (_, n) => Math.sin((TAU * 1000 * n) / fs))
    const s = stft(x, fs, 256, 128)
    const frame = s.frames[3]
    let best = 0
    for (let k = 1; k < frame.length; k++) if (frame[k] > frame[best]) best = k
    expect(best * s.binHz).toBeCloseTo(1000, 0)
  })
})

describe('wavelets', () => {
  it('Haar DWT is perfectly invertible and energy preserving', () => {
    const x = Float64Array.from(randomSignal(64))
    const d = haarDwt(x, 4)
    const y = haarIdwt(d.details, d.approximation)
    x.forEach((v, i) => expect(y[i]).toBeCloseTo(v, 10))
    const e = d.details.reduce((s, a) => s + energy(a), 0) + energy(d.approximation)
    expect(e).toBeCloseTo(energy(x), 9)
  })
  it('Morlet CWT responds most strongly at the tone frequency', () => {
    const fs = 1000
    const x = Array.from({ length: 1000 }, (_, n) => Math.sin((TAU * 50 * n) / fs))
    const freqs = [10, 25, 50, 100, 200]
    const rows = morletCwt(x, fs, freqs)
    const mid = rows.map((r) => r[500])
    expect(mid.indexOf(Math.max(...mid))).toBe(2)
  })
})

describe('filters and convolution', () => {
  it('FFT convolution matches direct convolution', () => {
    const a = randomSignal(30)
    const b = randomSignal(7)
    const d = convolve(a, b)
    const f = convolveFft(a, b)
    d.forEach((v, i) => expect(f[i]).toBeCloseTo(v, 9))
  })
  it('a low-pass filter removes a high tone and keeps a low tone', () => {
    const fs = 1000
    const N = 1024
    const low = Array.from({ length: N }, (_, n) => Math.sin((TAU * 125 * n) / fs))
    const x = low.map((v, n) => v + Math.sin((TAU * 375 * n) / fs))
    const y = filterSignal(x, fs, (f) => idealResponse('lowpass', f, 250, 0))
    let err = 0
    for (let n = 100; n < N - 100; n++) err = Math.max(err, Math.abs(y[n] - low[n]))
    expect(err).toBeLessThan(0.05)
  })
  it('cross-correlation finds a delay', () => {
    const tpl = randomSignal(40)
    const rx = new Array(200).fill(0)
    tpl.forEach((v, i) => (rx[i + 73] = v))
    const r = crossCorrelate(rx, tpl, 150)
    expect(r.indexOf(Math.max(...r))).toBe(73)
  })
})

describe('DCT (JPEG)', () => {
  it('round-trips and concentrates a flat block into the DC coefficient', () => {
    const flat = new Array(64).fill(100)
    const c = dct8x8(flat)
    expect(c[0]).toBeCloseTo(800)
    for (let i = 1; i < 64; i++) expect(c[i]).toBeCloseTo(0, 9)
    const block = randomSignal(64).map((v) => v * 128)
    const back = idct8x8(dct8x8(block))
    block.forEach((v, i) => expect(back[i]).toBeCloseTo(v, 9))
    expect(quantTable(50)[0]).toBe(16)
    expect(quantTable(100).every((v) => v === 1)).toBe(true)
  })
})
