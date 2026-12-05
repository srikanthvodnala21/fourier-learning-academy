/** Minimal complex-number arithmetic. Kept as plain objects for readability. */
export interface Complex {
  re: number
  im: number
}

export const complex = (re: number, im = 0): Complex => ({ re, im })
export const add = (a: Complex, b: Complex): Complex => ({ re: a.re + b.re, im: a.im + b.im })
export const sub = (a: Complex, b: Complex): Complex => ({ re: a.re - b.re, im: a.im - b.im })
export const mul = (a: Complex, b: Complex): Complex => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
})
export const scale = (a: Complex, s: number): Complex => ({ re: a.re * s, im: a.im * s })
export const conj = (a: Complex): Complex => ({ re: a.re, im: -a.im })
export const abs = (a: Complex): number => Math.hypot(a.re, a.im)
export const arg = (a: Complex): number => Math.atan2(a.im, a.re)
export const div = (a: Complex, b: Complex): Complex => {
  const d = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}
/** e^{iθ} = cos θ + i sin θ (Euler's formula). */
export const expi = (theta: number): Complex => ({ re: Math.cos(theta), im: Math.sin(theta) })
export const fromPolar = (r: number, theta: number): Complex => ({ re: r * Math.cos(theta), im: r * Math.sin(theta) })

/** Format a complex number for display, e.g. "3.00 − 1.50i". */
export function formatComplex(z: Complex, digits = 2): string {
  const clean = (v: number) => (Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v)
  const re = clean(z.re)
  const im = clean(z.im)
  const sign = im < 0 ? '−' : '+'
  return `${re.toFixed(digits)} ${sign} ${Math.abs(im).toFixed(digits)}i`
}
