/** 2-D DCT-II on an 8×8 block (orthonormal), as used by JPEG. Input/outputs are row-major length 64. */
const N = 8
const C = (() => {
  const c = new Float64Array(N * N)
  for (let k = 0; k < N; k++) {
    const a = k === 0 ? Math.sqrt(1 / N) : Math.sqrt(2 / N)
    for (let n = 0; n < N; n++) c[k * N + n] = a * Math.cos(((2 * n + 1) * k * Math.PI) / (2 * N))
  }
  return c
})()

export function dct8x8(block: ArrayLike<number>): Float64Array {
  const tmp = new Float64Array(64)
  const out = new Float64Array(64)
  for (let y = 0; y < N; y++)
    for (let k = 0; k < N; k++) {
      let s = 0
      for (let x = 0; x < N; x++) s += C[k * N + x] * block[y * N + x]
      tmp[y * N + k] = s
    }
  for (let x = 0; x < N; x++)
    for (let k = 0; k < N; k++) {
      let s = 0
      for (let y = 0; y < N; y++) s += C[k * N + y] * tmp[y * N + x]
      out[k * N + x] = s
    }
  return out
}

export function idct8x8(coef: ArrayLike<number>): Float64Array {
  const tmp = new Float64Array(64)
  const out = new Float64Array(64)
  for (let x = 0; x < N; x++)
    for (let y = 0; y < N; y++) {
      let s = 0
      for (let k = 0; k < N; k++) s += C[k * N + y] * coef[k * N + x]
      tmp[y * N + x] = s
    }
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let s = 0
      for (let k = 0; k < N; k++) s += C[k * N + x] * tmp[y * N + k]
      out[y * N + x] = s
    }
  return out
}

/** Standard JPEG luminance quantisation table (quality 50). */
export const JPEG_LUMA_Q50 = [
  16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62,
  18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100,
  103, 99,
]

/** Scale the quality-50 table to a JPEG quality 1–100 using the IJG formula. */
export function quantTable(quality: number): number[] {
  const q = Math.max(1, Math.min(100, quality))
  const s = q < 50 ? 5000 / q : 200 - 2 * q
  return JPEG_LUMA_Q50.map((v) => Math.max(1, Math.floor((v * s + 50) / 100)))
}
