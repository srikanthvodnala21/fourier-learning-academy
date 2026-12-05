import { useEffect, useMemo, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Toggle } from '../../components/ui/controls'
import { TeX } from '../../components/ui/TeX'
import { fft2d, fftshift2d } from '../../math/fft2d'
import { loadImageFile, makeSample, paintGray, paintHeat, SAMPLE_IMAGES, type Gray, type SampleImage } from '../../lib/images'
import { heat, fmt } from '../common'

type Filt = 'none' | 'lowpass' | 'highpass' | 'bandpass'
const SIZE = 256

/**
 * 2-D Fourier analysis of an image: log-magnitude spectrum (DC centred), circular frequency filters,
 * reconstruction by inverse FFT, and the spatial-frequency pattern under the cursor.
 */
export default function ImageAnalyzer({ sample = 'scene', filter: initialFilter = 'lowpass', allowUpload = true }: { sample?: SampleImage; filter?: Filt; allowUpload?: boolean }) {
  const [src, setSrc] = useState<SampleImage | 'upload'>(sample)
  const [uploaded, setUploaded] = useState<Gray | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [filt, setFilt] = useState<Filt>(initialFilter)
  const [r1, setR1] = useState(20)
  const [r2, setR2] = useState(60)
  const [soft, setSoft] = useState(false)
  const [probe, setProbe] = useState<{ u: number; v: number } | null>({ u: 6, v: 3 })
  const fileRef = useRef<HTMLInputElement>(null)
  const cOrig = useRef<HTMLCanvasElement>(null)
  const cSpec = useRef<HTMLCanvasElement>(null)
  const cOut = useRef<HTMLCanvasElement>(null)
  const cProbe = useRef<HTMLCanvasElement>(null)

  const img = useMemo<Gray>(() => (src === 'upload' && uploaded ? uploaded : makeSample(src === 'upload' ? 'scene' : src, SIZE)), [src, uploaded])
  const F = useMemo(() => {
    const re = Float64Array.from(img.data)
    const im = new Float64Array(re.length)
    fft2d(re, im, SIZE, SIZE)
    return { re, im }
  }, [img])
  const mask = useMemo(() => {
    const m = new Float64Array(SIZE * SIZE)
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const fy = y < SIZE / 2 ? y : y - SIZE
        const fx = x < SIZE / 2 ? x : x - SIZE
        const r = Math.hypot(fx, fy)
        let v = 1
        if (filt === 'lowpass') v = soft ? Math.exp(-(r * r) / (2 * r1 * r1)) : r <= r1 ? 1 : 0
        else if (filt === 'highpass') v = soft ? 1 - Math.exp(-(r * r) / (2 * r1 * r1)) : r >= r1 ? 1 : 0
        else if (filt === 'bandpass') v = soft ? Math.exp(-(r * r) / (2 * r2 * r2)) * (1 - Math.exp(-(r * r) / (2 * r1 * r1))) : r >= r1 && r <= r2 ? 1 : 0
        m[y * SIZE + x] = v
      }
    return m
  }, [filt, r1, r2, soft])
  const out = useMemo(() => {
    const re = F.re.map((v, i) => v * mask[i])
    const im = F.im.map((v, i) => v * mask[i])
    if (filt === 'highpass' || filt === 'bandpass') {
      // the filter removed the average brightness (DC); put back mid-grey so edges show on a grey background
      re[0] = SIZE * SIZE * 0.5
      im[0] = 0
    }
    fft2d(re, im, SIZE, SIZE, true)
    let kept = 0
    let total = 0
    for (let i = 0; i < mask.length; i++) {
      const e = F.re[i] ** 2 + F.im[i] ** 2
      total += e
      kept += e * mask[i] ** 2
    }
    return { data: re, energy: kept / total }
  }, [F, mask, filt])

  useEffect(() => paintGray(cOrig.current, img), [img])
  useEffect(() => paintGray(cOut.current, { w: SIZE, h: SIZE, data: out.data }), [out])
  useEffect(() => {
    const logm = new Float64Array(SIZE * SIZE)
    let mx = 0
    for (let i = 0; i < logm.length; i++) {
      logm[i] = Math.log1p(Math.hypot(F.re[i], F.im[i]))
      mx = Math.max(mx, logm[i])
    }
    const shifted = fftshift2d(logm, SIZE, SIZE)
    const mShift = fftshift2d(mask, SIZE, SIZE)
    paintHeat(cSpec.current, SIZE, SIZE, shifted.map((v, i) => (v / mx) * (0.25 + 0.75 * mShift[i])), heat)
  }, [F, mask])
  useEffect(() => {
    if (!probe) return
    const n = 64
    const data = new Float64Array(n * n)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) data[y * n + x] = 0.5 + 0.5 * Math.cos((2 * Math.PI * (probe.u * x + probe.v * y)) / n)
    paintGray(cProbe.current, { w: n, h: n, data })
  }, [probe])

  const onFile = async (f: File | undefined) => {
    if (!f) return
    setError(null)
    setBusy(true)
    try {
      const g = await loadImageFile(f, SIZE)
      setUploaded(g)
      setSrc('upload')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load that file.')
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const specPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const u = Math.round(((e.clientX - r.left) / r.width) * SIZE - SIZE / 2)
    const v = Math.round(((e.clientY - r.top) / r.height) * SIZE - SIZE / 2)
    setProbe({ u, v })
  }

  return (
    <WidgetFrame
      title="Image frequency analyzer"
      subtitle="Centre of the spectrum = low spatial frequencies (smooth areas); edges of the spectrum = high frequencies (fine detail, edges)"
      actions={
        <>
          <Segmented size="sm" value={src} onChange={setSrc} options={[...SAMPLE_IMAGES, ...(uploaded ? [{ value: 'upload' as const, label: 'Your image' }] : [])]} />
          {allowUpload && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface-2/70 px-3 py-1.5 text-sm font-medium hover:border-accent/60">
              <Upload size={15} /> {busy ? 'Loading…' : 'Upload image'}
              <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
          )}
        </>
      }
      controls={
        <>
          <Segmented value={filt} onChange={setFilt} options={[{ value: 'none', label: 'No filter' }, { value: 'lowpass', label: 'Low-pass (blur)' }, { value: 'highpass', label: 'High-pass (edges)' }, { value: 'bandpass', label: 'Band-pass' }]} />
          {filt !== 'none' && <Slider label={filt === 'bandpass' ? 'Inner radius' : 'Cut-off radius'} value={r1} min={1} max={120} step={1} onChange={(v) => { setR1(v); if (v >= r2) setR2(Math.min(128, v + 4)) }} unit="cycles/image" />}
          {filt === 'bandpass' && <Slider label="Outer radius" value={r2} min={r1 + 1} max={128} step={1} onChange={setR2} unit="cycles/image" />}
          {filt !== 'none' && <Toggle label="Smooth (Gaussian) edge, which avoids ringing" checked={soft} onChange={setSoft} />}
        </>
      }
      footer={
        <div className="space-y-1">
          {error && <p className="text-bad" role="alert">{error}</p>}
          <p>Energy kept by the filter: <span className="font-mono text-ink">{fmt(out.energy * 100, 2)}%</span>. Most of an image’s energy sits in the few lowest frequencies, which is why compression works.</p>
          <p className="text-xs">Your image never leaves your device: it is processed in the browser at 256 × 256 grayscale.</p>
        </div>
      }
    >
      <TeX block tex="F(u,v) = \sum_{x=0}^{N-1}\sum_{y=0}^{N-1} f(x,y)\,e^{-i2\pi (ux + vy)/N}" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <figure>
          <canvas ref={cOrig} className="aspect-square w-full rounded-lg border border-line [image-rendering:pixelated]" role="img" aria-label="Original image" />
          <figcaption className="mt-1 text-center text-xs text-muted">Original (grayscale)</figcaption>
        </figure>
        <figure>
          <canvas ref={cSpec} onPointerDown={specPointer} onPointerMove={(e) => e.buttons && specPointer(e)} className="aspect-square w-full cursor-crosshair rounded-lg border border-line" role="img" aria-label="Log magnitude of the 2-D Fourier spectrum. Click to see one frequency's pattern" style={{ touchAction: 'none' }} />
          <figcaption className="mt-1 text-center text-xs text-muted">2-D spectrum (log magnitude, dimmed = removed). Click it!</figcaption>
        </figure>
        <figure>
          <canvas ref={cOut} className="aspect-square w-full rounded-lg border border-line" role="img" aria-label="Image reconstructed after filtering" />
          <figcaption className="mt-1 text-center text-xs text-muted">Reconstructed by inverse FFT</figcaption>
        </figure>
        <figure>
          <canvas ref={cProbe} className="aspect-square w-full rounded-lg border border-line [image-rendering:pixelated]" role="img" aria-label="The spatial frequency pattern at the clicked point" />
          <figcaption className="mt-1 text-center text-xs text-muted">{probe ? `Pattern at (u, v) = (${probe.u}, ${probe.v}): ${fmt(Math.hypot(probe.u, probe.v), 1)} cycles across` : 'Click the spectrum'}</figcaption>
        </figure>
      </div>
    </WidgetFrame>
  )
}
