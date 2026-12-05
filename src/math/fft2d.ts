import { fftInPlace } from './fft'

/** 2-D FFT of a w×h complex image stored row-major. Both sizes must be powers of two. */
export function fft2d(re: Float64Array, im: Float64Array, w: number, h: number, inverse = false): void {
  const rowRe = new Float64Array(w)
  const rowIm = new Float64Array(w)
  for (let y = 0; y < h; y++) {
    const o = y * w
    rowRe.set(re.subarray(o, o + w))
    rowIm.set(im.subarray(o, o + w))
    fftInPlace(rowRe, rowIm, inverse)
    re.set(rowRe, o)
    im.set(rowIm, o)
  }
  const colRe = new Float64Array(h)
  const colIm = new Float64Array(h)
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      colRe[y] = re[y * w + x]
      colIm[y] = im[y * w + x]
    }
    fftInPlace(colRe, colIm, inverse)
    for (let y = 0; y < h; y++) {
      re[y * w + x] = colRe[y]
      im[y * w + x] = colIm[y]
    }
  }
  if (inverse) {
    const n = w * h
    for (let i = 0; i < n; i++) {
      re[i] /= n
      im[i] /= n
    }
  }
}

/** Swap quadrants so that zero frequency sits in the centre (like numpy.fft.fftshift). */
export function fftshift2d(a: Float64Array, w: number, h: number): Float64Array {
  const out = new Float64Array(a.length)
  const hw = w >> 1
  const hh = h >> 1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      out[((y + hh) % h) * w + ((x + hw) % w)] = a[y * w + x]
    }
  }
  return out
}

/** Signed frequency index of position i in an unshifted FFT of length n. */
export const signedIndex = (i: number, n: number) => (i < n / 2 ? i : i - n)
