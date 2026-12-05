import type { SeriesShape } from '../../math/fourierSeries'

export const SHAPE_LABEL: Record<SeriesShape, string> = {
  square: 'Square',
  triangle: 'Triangle',
  sawtooth: 'Sawtooth',
  halfwave: 'Half-wave rectified',
  pulse: 'Pulse (25% duty)',
  sine: 'Sine',
  cosine: 'Cosine',
}

export const SHAPE_COEFF_TEX: Partial<Record<SeriesShape, string>> = {
  square: 'b_n = \\dfrac{4}{\\pi n}\\ (n\\text{ odd}),\\quad a_n = 0',
  triangle: 'b_n = \\dfrac{8\\,(-1)^{(n-1)/2}}{\\pi^2 n^2}\\ (n\\text{ odd}),\\quad a_n = 0',
  sawtooth: 'b_n = \\dfrac{2\\,(-1)^{n+1}}{\\pi n},\\quad a_n = 0',
  halfwave: 'a_0 = \\tfrac{1}{\\pi},\\ b_1 = \\tfrac12,\\ a_n = \\dfrac{-2}{\\pi(n^2-1)}\\ (n\\text{ even})',
  pulse: 'a_n = \\dfrac{\\sin(2\\pi n d)}{\\pi n},\\ b_n = \\dfrac{1-\\cos(2\\pi n d)}{\\pi n},\\ d = 0.25',
}
