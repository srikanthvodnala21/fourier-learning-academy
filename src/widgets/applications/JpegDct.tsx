import { useEffect, useMemo, useRef, useState } from 'react'
import { WidgetFrame } from '../../components/ui/WidgetFrame'
import { Segmented, Slider, Readout } from '../../components/ui/controls'
import { TeX } from '../../components/ui/TeX'
import { dct8x8, idct8x8, quantTable } from '../../math/dct'
import { makeSample, paintGray, SAMPLE_IMAGES, type SampleImage } from '../../lib/images'
import { fmt } from '../common'

const SIZE = 128

/**
 * The heart of JPEG: split into 8×8 blocks, DCT each block, divide by a quantisation table and round
 * (most high-frequency coefficients become 0), then invert. Click the image to inspect one block.
 */
export default function JpegDct() {
  const [src, setSrc] = useState<SampleImage>('scene')
  const [quality, setQuality] = useState(30)
  const [block, setBlock] = useState({ bx: 5, by: 8 })
  const cOrig = useRef<HTMLCanvasElement>(null)
  const cOut = useRef<HTMLCanvasElement>(null)
  const img = useMemo(() => makeSample(src, SIZE), [src])
  const Q = useMemo(() => quantTable(quality), [quality])
  const result = useMemo(() => {
    const out = new Float64Array(SIZE * SIZE)
    let nonzero = 0
    const blk = new Float64Array(64)
    const blocks: { coef: Float64Array; q: Int32Array }[] = []
    for (let by = 0; by < SIZE / 8; by++)
      for (let bx = 0; bx < SIZE / 8; bx++) {
        for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) blk[y * 8 + x] = img.data[(by * 8 + y) * SIZE + bx * 8 + x] * 255 - 128
        const coef = dct8x8(blk)
        const q = new Int32Array(64)
        const deq = new Float64Array(64)
        for (let i = 0; i < 64; i++) {
          q[i] = Math.round(coef[i] / Q[i])
          if (q[i] !== 0) nonzero++
          deq[i] = q[i] * Q[i]
        }
        const rec = idct8x8(deq)
        for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) out[(by * 8 + y) * SIZE + bx * 8 + x] = Math.max(0, Math.min(1, (rec[y * 8 + x] + 128) / 255))
        blocks.push({ coef, q })
      }
    let se = 0
    for (let i = 0; i < out.length; i++) se += (out[i] - img.data[i]) ** 2
    const psnr = 10 * Math.log10(1 / (se / out.length))
    return { out, nonzero, total: (SIZE * SIZE), blocks, psnr }
  }, [img, Q])
  useEffect(() => paintGray(cOrig.current, img), [img])
  useEffect(() => paintGray(cOut.current, { w: SIZE, h: SIZE, data: result.out }), [result])
  const sel = result.blocks[block.by * (SIZE / 8) + block.bx]
  const pick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setBlock({ bx: Math.min(15, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 16))), by: Math.min(15, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * 16))) })
  }
  const cell = (v: number, max: number, zero: boolean) => ({ background: zero ? 'var(--surface-2)' : `color-mix(in srgb, ${v >= 0 ? 'var(--c1)' : 'var(--c4)'} ${Math.min(100, 15 + (Math.abs(v) / max) * 85)}%, transparent)` })
  const maxCoef = Math.max(...Array.from(sel.coef).slice(1).map(Math.abs), 1)
  return (
    <WidgetFrame
      title="JPEG in miniature: 8×8 DCT + quantisation"
      actions={<Segmented size="sm" value={src} onChange={setSrc} options={SAMPLE_IMAGES} />}
      controls={<Slider label="JPEG quality" value={quality} min={1} max={100} step={1} onChange={setQuality} hint="Lower = bigger quantisation steps = more zeros" />}
      footer={
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Non-zero coefficients" value={`${result.nonzero} / ${result.total}`} />
          <Readout label="Zeros (cheap to store)" value={`${fmt(100 - (100 * result.nonzero) / result.total, 1)}%`} color="var(--c5)" />
          <Readout label="Rough compression" value={`≈ ${fmt(result.total / Math.max(1, result.nonzero), 1)} : 1`} color="var(--c3)" />
          <Readout label="Quality (PSNR)" value={`${fmt(result.psnr, 1)} dB`} />
        </div>
      }
    >
      <TeX block tex="\hat F(u,v) = \operatorname{round}\!\left(\frac{F(u,v)}{Q(u,v)}\right), \qquad F = \text{DCT of an } 8\times 8 \text{ block}" />
      <div className="grid gap-4 md:grid-cols-[1fr_1fr_1.2fr]">
        <figure>
          <canvas ref={cOrig} onPointerDown={pick} className="aspect-square w-full cursor-crosshair rounded-lg border border-line [image-rendering:pixelated]" role="img" aria-label="Original image, click to choose a block" />
          <figcaption className="mt-1 text-center text-xs text-muted">Original (click a block)</figcaption>
        </figure>
        <figure>
          <div className="relative">
            <canvas ref={cOut} onPointerDown={pick} className="block aspect-square w-full cursor-crosshair rounded-lg border border-line [image-rendering:pixelated]" role="img" aria-label="Compressed image" />
            <div className="pointer-events-none absolute border-2 border-accent" style={{ left: `${(block.bx / 16) * 100}%`, top: `${(block.by / 16) * 100}%`, width: '6.25%', height: '6.25%' }} />
          </div>
          <figcaption className="mt-1 text-center text-xs text-muted">After quantisation (quality {quality})</figcaption>
        </figure>
        <div className="space-y-3">
          <div>
            <div className="mb-1 text-xs uppercase tracking-wider text-muted">DCT coefficients of the block (top-left = DC, low frequencies)</div>
            <div className="grid grid-cols-8 gap-0.5">
              {Array.from(sel.coef).map((v, i) => <div key={i} title={`${fmt(v, 1)}`} className="aspect-square rounded-sm" style={cell(i === 0 ? maxCoef : v, maxCoef, false)} />)}
            </div>
          </div>
          <div>
            <div className="mb-1 text-xs uppercase tracking-wider text-muted">After dividing by Q and rounding (grey = 0)</div>
            <div className="grid grid-cols-8 gap-0.5 font-mono text-[9px]">
              {Array.from(sel.q).map((v, i) => <div key={i} className="flex aspect-square items-center justify-center rounded-sm" style={cell(v, Math.max(1, ...Array.from(sel.q).slice(1).map(Math.abs)), v === 0)}>{v !== 0 ? v : ''}</div>)}
            </div>
          </div>
          <p className="text-xs text-muted">Only {Array.from(sel.q).filter((v) => v !== 0).length} of 64 numbers survive in this block. JPEG then stores them in zig-zag order with run-length and Huffman coding.</p>
        </div>
      </div>
    </WidgetFrame>
  )
}
