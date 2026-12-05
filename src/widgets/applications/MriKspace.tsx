import { useEffect, useMemo, useRef, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { PlayPause, Segmented, Slider } from '../../components/ui/controls'
import { fft2d, fftshift2d } from '../../math/fft2d'
import { makeSample, paintGray, paintHeat } from '../../lib/images'
import { heat } from '../common'

const N = 128
type Mask = 'centre-out' | 'centre' | 'edges' | 'skip'

/**
 * An MRI scanner measures k-space (the 2-D Fourier transform of the body) one line at a time.
 * Fill it progressively, or with different sampling patterns, and reconstruct with an inverse FFT.
 */
export default function MriKspace() {
  const [mode, setMode] = useState<Mask>('centre-out')
  const [fraction, setFraction] = useState(0.15)
  const [playing, setPlaying] = useState(false)
  const cK = useRef<HTMLCanvasElement>(null)
  const cImg = useRef<HTMLCanvasElement>(null)
  const phantom = useMemo(() => makeSample('phantom', N), [])
  const K = useMemo(() => {
    const re = Float64Array.from(phantom.data)
    const im = new Float64Array(N * N)
    fft2d(re, im, N, N)
    return { re: fftshift2d(re, N, N), im: fftshift2d(im, N, N) } // centred k-space
  }, [phantom])
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setFraction((f) => (f >= 1 ? (setPlaying(false), 1) : Math.min(1, f + 0.01))), 60)
    return () => window.clearInterval(id)
  }, [playing])

  const rows = useMemo(() => {
    const keep = new Array(N).fill(false)
    const count = Math.max(1, Math.round(fraction * N))
    if (mode === 'centre-out' || mode === 'centre') {
      const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => Math.abs(a - N / 2) - Math.abs(b - N / 2))
      order.slice(0, mode === 'centre' ? Math.round(N * 0.12) : count).forEach((r) => (keep[r] = true))
    } else if (mode === 'edges') {
      for (let r = 0; r < N; r++) keep[r] = Math.abs(r - N / 2) > N * 0.08
    } else {
      for (let r = 0; r < N; r += 2) keep[r] = true
    }
    return keep
  }, [mode, fraction])

  useEffect(() => {
    const lm = new Float64Array(N * N)
    let mx = 0
    for (let i = 0; i < lm.length; i++) {
      lm[i] = Math.log1p(Math.hypot(K.re[i], K.im[i]))
      mx = Math.max(mx, lm[i])
    }
    paintHeat(cK.current, N, N, lm.map((v, i) => (rows[Math.floor(i / N)] ? v / mx : 0)), heat)
    // reconstruct: unshift (inverse of the centring), inverse FFT
    const re = new Float64Array(N * N)
    const im = new Float64Array(N * N)
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        if (!rows[y]) continue
        const sy = (y + N / 2) % N
        const sx = (x + N / 2) % N
        re[sy * N + sx] = K.re[y * N + x]
        im[sy * N + sx] = K.im[y * N + x]
      }
    fft2d(re, im, N, N, true)
    const mag = re.map((v, i) => Math.hypot(v, im[i]))
    paintGray(cImg.current, { w: N, h: N, data: mag }, 0, 1)
  }, [K, rows])

  const acquired = rows.filter(Boolean).length
  return (
    <WidgetFrame
      title="MRI: measuring k-space, then inverse FFT"
      actions={
        <>
          <Segmented size="sm" value={mode} onChange={(v) => { setMode(v); setPlaying(false) }} options={[{ value: 'centre-out', label: 'Scan centre → out' }, { value: 'centre', label: 'Centre only' }, { value: 'edges', label: 'Edges only' }, { value: 'skip', label: 'Every other line' }]} />
          {mode === 'centre-out' && <PlayPause playing={playing} onToggle={() => { if (!playing && fraction >= 1) setFraction(0.01); setPlaying(!playing) }} />}
        </>
      }
      controls={mode === 'centre-out' ? <Slider label="Lines of k-space acquired" value={fraction} min={0.01} max={1} step={0.01} onChange={(v) => { setPlaying(false); setFraction(v) }} format={(v) => `${Math.round(v * N)} of ${N}`} /> : undefined}
      footer={{
        'centre-out': 'The centre of k-space holds contrast and overall shape: after only a few lines you already see the head. The outer lines add sharp edges. Fewer lines = a faster scan but a blurrier image.',
        centre: 'Only low spatial frequencies: correct brightness, but blurry. This is how fast low-resolution “scout” scans work.',
        edges: 'Only high frequencies: the overall brightness is gone and only the edges survive.',
        skip: 'Skipping every other line halves the scan time but the field of view folds over: the ghost copies are aliasing, the same effect as undersampling a sound. Real scanners use parallel imaging and compressed sensing to undo this.',
      }[mode]}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <figure>
          <canvas ref={cK} className="aspect-square w-full rounded-lg border border-line [image-rendering:pixelated]" role="img" aria-label="k-space with acquired lines" />
          <figcaption className="mt-1 text-center text-xs text-muted">k-space (log magnitude): {acquired} / {N} lines acquired</figcaption>
        </figure>
        <figure>
          <canvas ref={cImg} className="aspect-square w-full rounded-lg border border-line [image-rendering:pixelated]" role="img" aria-label="Reconstructed image" />
          <figcaption className="mt-1 text-center text-xs text-muted">Image = |inverse 2-D FFT of k-space|</figcaption>
        </figure>
      </div>
    </WidgetFrame>
  )
}
