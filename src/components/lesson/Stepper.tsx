import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import type { Step } from '../../content/types'
import { TeX } from '../ui/TeX'
import { Inline } from '../ui/RichText'
import { Button } from '../ui/controls'
import { prefersReducedMotion } from '../../hooks/useAnimation'

/**
 * Animated step-by-step reveal used for derivations and worked examples. Each step slides in with its
 * formula; earlier steps stay visible so the learner can follow the chain of reasoning.
 */
export function Stepper({ steps, autoplayMs = 2600, label = 'step' }: { steps: Step[]; autoplayMs?: number; label?: string }) {
  const [shown, setShown] = useState(1)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setShown((s) => (s >= steps.length ? (setPlaying(false), s) : s + 1)), prefersReducedMotion() ? 600 : autoplayMs)
    return () => window.clearInterval(id)
  }, [playing, steps.length, autoplayMs])
  return (
    <div>
      <ol className="space-y-2">
        <AnimatePresence initial={false}>
          {steps.slice(0, shown).map((s, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -16, filter: 'blur(4px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className={`flex gap-3 rounded-xl border p-3 ${i === shown - 1 ? 'border-accent/60 bg-accent/5' : 'border-line'}`}
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-muted">{i + 1}</span>
              <div className="min-w-0 flex-1 text-sm leading-relaxed">
                <Inline text={s.text} />
                {s.tex && <TeX tex={s.tex} block className="mt-1 text-ink" />}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => setShown((s) => Math.min(steps.length, s + 1))} disabled={shown >= steps.length}>
          Next {label} <ChevronRight size={15} />
        </Button>
        <Button onClick={() => { if (shown >= steps.length) setShown(1); setPlaying(!playing) }}>{playing ? <Pause size={14} /> : <Play size={14} />} {playing ? 'Pause' : 'Play all'}</Button>
        <Button variant="ghost" onClick={() => { setShown(1); setPlaying(false) }}><RotateCcw size={14} /> Restart</Button>
        {shown < steps.length && <Button variant="ghost" onClick={() => setShown(steps.length)}>Show all</Button>}
        <span className="text-xs text-muted">{shown} / {steps.length}</span>
      </div>
    </div>
  )
}
