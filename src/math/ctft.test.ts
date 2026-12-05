import { describe, expect, it } from 'vitest'
import { ctft, energies } from './ctft'

describe('continuous Fourier transform (numerical)', () => {
  it('maps the Gaussian e^{−πt²} to itself', () => {
    const s = ctft((t) => Math.exp(-Math.PI * t * t), 16, 1024)
    for (let j = 0; j < s.f.length; j += 37) {
      expect(s.re[j]).toBeCloseTo(Math.exp(-Math.PI * s.f[j] ** 2), 6)
      expect(s.im[j]).toBeCloseTo(0, 6)
    }
  })
  it('maps a unit rectangle of width 1 to sinc(f)', () => {
    const s = ctft((t) => (Math.abs(t) < 0.5 ? 1 : Math.abs(t) === 0.5 ? 0.5 : 0), 16, 4096)
    const sinc = (f: number) => (f === 0 ? 1 : Math.sin(Math.PI * f) / (Math.PI * f))
    for (let j = 1500; j < 2600; j += 50) expect(s.re[j]).toBeCloseTo(sinc(s.f[j]), 2)
  })
  it('turns a delay into a linear phase', () => {
    const t0 = 1.5
    const s = ctft((t) => Math.exp(-Math.PI * (t - t0) ** 2), 16, 1024)
    const j = s.f.findIndex((f) => Math.abs(f - 0.25) < 1e-9)
    expect(s.phase[j]).toBeCloseTo(-2 * Math.PI * 0.25 * t0 + 2 * Math.PI * Math.round((2 * Math.PI * 0.25 * t0) / (2 * Math.PI)), 6)
  })
  it("satisfies Parseval's theorem", () => {
    const e = energies(ctft((t) => Math.exp(-Math.abs(t)) * Math.cos(5 * t), 32, 4096))
    expect(e.freq).toBeCloseTo(e.time, 6)
  })
})
