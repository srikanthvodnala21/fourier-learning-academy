import { sinc } from '../../math/signals'

export interface Param {
  key: string
  label: string
  min: number
  max: number
  step: number
  value: number
  unit?: string
}

export interface SignalDef {
  label: string
  tex: string
  params: Param[]
  fn: (p: Record<string, number>) => (t: number) => number
  /** Exact |X(f)| when known, drawn as a dashed check curve. */
  exact?: (p: Record<string, number>) => (f: number) => number
  exactTex?: string
}

const P = (key: string, label: string, min: number, max: number, step: number, value: number, unit?: string): Param => ({ key, label, min, max, step, value, unit })

export const SIGNALS: Record<string, SignalDef> = {
  gaussian: {
    label: 'Gaussian pulse',
    tex: 'x(t) = e^{-t^2/(2\\sigma^2)}',
    params: [P('sigma', 'Width σ', 0.1, 2, 0.01, 0.5, 's')],
    fn: (p) => (t) => Math.exp((-t * t) / (2 * p.sigma ** 2)),
    exact: (p) => (f) => p.sigma * Math.sqrt(2 * Math.PI) * Math.exp(-2 * (Math.PI * p.sigma * f) ** 2),
    exactTex: '|X(f)| = \\sigma\\sqrt{2\\pi}\\,e^{-2\\pi^2\\sigma^2 f^2}',
  },
  rect: {
    label: 'Rectangular pulse',
    tex: 'x(t) = \\operatorname{rect}(t/W)',
    params: [P('W', 'Width W', 0.2, 4, 0.05, 1, 's')],
    fn: (p) => (t) => (Math.abs(t) < p.W / 2 ? 1 : Math.abs(t) === p.W / 2 ? 0.5 : 0),
    exact: (p) => (f) => Math.abs(p.W * sinc(p.W * f)),
    exactTex: '|X(f)| = W\\,|\\operatorname{sinc}(Wf)|',
  },
  exponential: {
    label: 'Decaying exponential',
    tex: 'x(t) = e^{-at}\\ \\text{for } t \\ge 0',
    params: [P('a', 'Decay rate a', 0.5, 6, 0.1, 2, '1/s')],
    fn: (p) => (t) => (t > 0 ? Math.exp(-p.a * t) : t === 0 ? 0.5 : 0),
    exact: (p) => (f) => 1 / Math.hypot(p.a, 2 * Math.PI * f),
    exactTex: '|X(f)| = \\dfrac{1}{\\sqrt{a^2 + (2\\pi f)^2}}',
  },
  tones: {
    label: 'Two tones (4 s burst)',
    tex: 'x(t) = A_1\\cos(2\\pi f_1 t) + A_2\\cos(2\\pi f_2 t),\\ |t| < 2',
    params: [P('f1', 'Frequency f₁', 0.5, 6, 0.25, 1.5, 'Hz'), P('A1', 'Amplitude A₁', 0, 1, 0.05, 1), P('f2', 'Frequency f₂', 0.5, 6, 0.25, 4, 'Hz'), P('A2', 'Amplitude A₂', 0, 1, 0.05, 0.5)],
    fn: (p) => (t) => (Math.abs(t) < 2 ? p.A1 * Math.cos(2 * Math.PI * p.f1 * t) + p.A2 * Math.cos(2 * Math.PI * p.f2 * t) : 0),
  },
  damped: {
    label: 'Damped oscillation',
    tex: 'x(t) = e^{-a|t|}\\cos(2\\pi f_0 t)',
    params: [P('f0', 'Frequency f₀', 0.5, 6, 0.1, 3, 'Hz'), P('a', 'Damping a', 0.2, 4, 0.1, 1, '1/s')],
    fn: (p) => (t) => Math.exp(-p.a * Math.abs(t)) * Math.cos(2 * Math.PI * p.f0 * t),
  },
  chirp: {
    label: 'Chirp',
    tex: 'x(t) = \\cos\\!\\big(2\\pi(f_0 t + \\tfrac{k}{2}t^2)\\big)\\,w(t)',
    params: [P('f0', 'Start freq f₀', 0.5, 3, 0.1, 1, 'Hz'), P('k', 'Sweep rate k', 0.2, 2, 0.05, 0.8, 'Hz/s')],
    fn: (p) => (t) => {
      const u = t + 3
      return Math.abs(t) < 3 ? Math.cos(2 * Math.PI * (p.f0 * u + 0.5 * p.k * u * u)) * Math.sin((Math.PI * u) / 6) ** 2 : 0
    },
  },
  sinc: {
    label: 'Sinc pulse',
    tex: 'x(t) = \\operatorname{sinc}(Bt) = \\frac{\\sin(\\pi B t)}{\\pi B t}',
    params: [P('B', 'Bandwidth B', 0.5, 4, 0.1, 2, 'Hz')],
    fn: (p) => (t) => sinc(p.B * t),
    exact: (p) => (f) => (Math.abs(f) < p.B / 2 ? 1 / p.B : 0),
    exactTex: '|X(f)| = \\tfrac{1}{B}\\ \\text{for } |f| < B/2',
  },
}

export const defaults = (def: SignalDef) => Object.fromEntries(def.params.map((p) => [p.key, p.value])) as Record<string, number>
