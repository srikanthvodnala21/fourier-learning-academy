/** Grayscale image as Float64Array in [0, 1], row-major. */
export interface Gray {
  w: number
  h: number
  data: Float64Array
}

export type SampleImage = 'scene' | 'stripes' | 'checker' | 'text' | 'phantom'
export const SAMPLE_IMAGES: { value: SampleImage; label: string }[] = [
  { value: 'scene', label: 'Scene' },
  { value: 'stripes', label: 'Stripes' },
  { value: 'checker', label: 'Checkerboard' },
  { value: 'text', label: 'Text' },
  { value: 'phantom', label: 'Head phantom' },
]

function fromCanvas(c: HTMLCanvasElement): Gray {
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  const { data } = ctx.getImageData(0, 0, c.width, c.height)
  const out = new Float64Array(c.width * c.height)
  for (let i = 0; i < out.length; i++) out[i] = (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255
  return { w: c.width, h: c.height, data: out }
}

/** Shepp–Logan-style head phantom made of ellipses (standard test image in medical imaging). */
function phantom(n: number): Gray {
  const E: [number, number, number, number, number, number][] = [
    // value, a, b, x0, y0, angle(deg)
    [1, 0.69, 0.92, 0, 0, 0],
    [-0.8, 0.6624, 0.874, 0, -0.0184, 0],
    [-0.2, 0.11, 0.31, 0.22, 0, -18],
    [-0.2, 0.16, 0.41, -0.22, 0, 18],
    [0.1, 0.21, 0.25, 0, 0.35, 0],
    [0.1, 0.046, 0.046, 0, 0.1, 0],
    [0.1, 0.046, 0.046, 0, -0.1, 0],
    [0.1, 0.046, 0.023, -0.08, -0.605, 0],
    [0.1, 0.023, 0.023, 0, -0.606, 0],
    [0.1, 0.023, 0.046, 0.06, -0.605, 0],
  ]
  const data = new Float64Array(n * n)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const X = (2 * x) / n - 1
      const Y = 1 - (2 * y) / n
      let v = 0
      for (const [val, a, b, x0, y0, deg] of E) {
        const t = (deg * Math.PI) / 180
        const u = (X - x0) * Math.cos(t) + (Y - y0) * Math.sin(t)
        const w = -(X - x0) * Math.sin(t) + (Y - y0) * Math.cos(t)
        if ((u / a) ** 2 + (w / b) ** 2 <= 1) v += val
      }
      data[y * n + x] = Math.max(0, Math.min(1, v * 0.9 + (v > 0 ? 0.05 : 0)))
    }
  return { w: n, h: n, data }
}

export function makeSample(kind: SampleImage, n = 256): Gray {
  if (kind === 'phantom') return phantom(n)
  const c = document.createElement('canvas')
  c.width = n
  c.height = n
  const ctx = c.getContext('2d')!
  if (kind === 'stripes') {
    const img = ctx.createImageData(n, n)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const v = 0.5 + 0.25 * Math.sin((2 * Math.PI * 8 * x) / n) + 0.25 * Math.sin((2 * Math.PI * (20 * x + 12 * y)) / n)
        const o = (y * n + x) * 4
        img.data[o] = img.data[o + 1] = img.data[o + 2] = v * 255
        img.data[o + 3] = 255
      }
    ctx.putImageData(img, 0, 0)
  } else if (kind === 'checker') {
    const s = n / 8
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#111' : '#eee'
      ctx.fillRect(x * s, y * s, s, s)
    }
  } else if (kind === 'text') {
    ctx.fillStyle = '#f4f4f4'
    ctx.fillRect(0, 0, n, n)
    ctx.fillStyle = '#111'
    ctx.font = `bold ${n * 0.2}px ui-sans-serif, system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('FOURIER', n / 2, n * 0.35)
    ctx.font = `${n * 0.09}px ui-serif, Georgia, serif`
    ctx.fillText('f(x) = Σ cₙ e^{inx}', n / 2, n * 0.62)
    ctx.font = `${n * 0.05}px ui-monospace, monospace`
    ctx.fillText('frequency · time · space', n / 2, n * 0.8)
  } else {
    // "scene": sky gradient, sun, hills, a house with a striped roof, grass texture
    const g = ctx.createLinearGradient(0, 0, 0, n)
    g.addColorStop(0, '#9cc8ff')
    g.addColorStop(0.6, '#e8f2ff')
    g.addColorStop(1, '#6a8f4e')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, n, n)
    ctx.fillStyle = '#fff3a0'
    ctx.beginPath()
    ctx.arc(n * 0.78, n * 0.2, n * 0.09, 0, 2 * Math.PI)
    ctx.fill()
    ctx.fillStyle = '#4d7a3a'
    ctx.beginPath()
    ctx.moveTo(0, n * 0.7)
    ctx.quadraticCurveTo(n * 0.3, n * 0.5, n * 0.6, n * 0.68)
    ctx.quadraticCurveTo(n * 0.85, n * 0.8, n, n * 0.62)
    ctx.lineTo(n, n)
    ctx.lineTo(0, n)
    ctx.fill()
    ctx.fillStyle = '#c94f3d'
    ctx.fillRect(n * 0.2, n * 0.5, n * 0.24, n * 0.2)
    ctx.fillStyle = '#5a2f22'
    ctx.beginPath()
    ctx.moveTo(n * 0.17, n * 0.5)
    ctx.lineTo(n * 0.32, n * 0.37)
    ctx.lineTo(n * 0.47, n * 0.5)
    ctx.fill()
    ctx.strokeStyle = '#f2d7a8'
    ctx.lineWidth = Math.max(1, n / 128)
    for (let i = 0; i < 9; i++) {
      ctx.beginPath()
      ctx.moveTo(n * (0.19 + i * 0.03), n * 0.5)
      ctx.lineTo(n * 0.32, n * 0.38)
      ctx.stroke()
    }
    ctx.fillStyle = '#ffe08a'
    ctx.fillRect(n * 0.25, n * 0.55, n * 0.05, n * 0.05)
    ctx.fillRect(n * 0.34, n * 0.55, n * 0.05, n * 0.05)
    ctx.fillStyle = '#2e2e2e'
    ctx.fillRect(n * 0.3, n * 0.6, n * 0.04, n * 0.1)
    for (let i = 0; i < 400; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1
      const y = (Math.sin(i * 78.233) * 12345.678) % 1
      ctx.fillStyle = i % 2 ? '#3e6a2e' : '#7fae5f'
      ctx.fillRect(Math.abs(x) * n, n * 0.75 + Math.abs(y) * n * 0.25, 2, 4)
    }
  }
  return fromCanvas(c)
}

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024

/** Load an uploaded image file, centre-crop to square and resize to n×n grayscale. Throws a readable Error. */
export async function loadImageFile(file: File, n = 256): Promise<Gray> {
  if (!file.type.startsWith('image/')) throw new Error(`“${file.name}” is not an image file. Please choose a PNG, JPEG, GIF or WebP image.`)
  if (file.size > MAX_UPLOAD_BYTES) throw new Error(`That image is ${(file.size / 1e6).toFixed(1)} MB. Please use one under 20 MB.`)
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new Image()
      im.onload = () => resolve(im)
      im.onerror = () => reject(new Error('The browser could not decode this image. It may be corrupted or in an unsupported format (for example HEIC).'))
      im.src = url
    })
    const s = Math.min(img.naturalWidth, img.naturalHeight)
    if (!s) throw new Error('The image has no pixels.')
    const c = document.createElement('canvas')
    c.width = n
    c.height = n
    const ctx = c.getContext('2d')!
    ctx.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, n, n)
    return fromCanvas(c)
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Paint a grayscale image (values mapped via lo..hi) onto a canvas element. */
export function paintGray(canvas: HTMLCanvasElement | null, g: { w: number; h: number; data: ArrayLike<number> }, lo = 0, hi = 1) {
  if (!canvas) return
  canvas.width = g.w
  canvas.height = g.h
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(g.w, g.h)
  const span = hi - lo || 1
  for (let i = 0; i < g.w * g.h; i++) {
    const v = Math.max(0, Math.min(255, ((g.data[i] - lo) / span) * 255))
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
}

/** Paint values 0..1 with the heat colour map. */
export function paintHeat(canvas: HTMLCanvasElement | null, w: number, h: number, data: ArrayLike<number>, color: (v: number) => [number, number, number]) {
  if (!canvas) return
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(w, h)
  for (let i = 0; i < w * h; i++) {
    const [r, g, b] = color(data[i])
    img.data[i * 4] = r
    img.data[i * 4 + 1] = g
    img.data[i * 4 + 2] = b
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
}
