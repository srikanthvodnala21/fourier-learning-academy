import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { Check, RotateCcw, X } from 'lucide-react'
import type { Question } from '../../content/types'
import { Inline, RichText } from '../ui/RichText'
import { Button } from '../ui/controls'

type Answer = { value: string; correct: boolean } | undefined

function isCorrect(q: Question, value: string): boolean {
  if (q.kind === 'mcq') return Number(value) === q.answer
  const v = parseFloat(value.replace(',', '.'))
  return isFinite(v) && Math.abs(v - q.answer) <= q.tolerance
}

/**
 * Knowledge check. Each question is checked on its own, and the explanation is shown whether you are right
 * or wrong. When all are answered, `onFinish` receives the fraction correct.
 */
export function Quiz({ questions, onFinish, title }: { questions: Question[]; onFinish?: (fraction: number) => void; title?: string }) {
  const [answers, setAnswers] = useState<Answer[]>(() => questions.map(() => undefined))
  const [drafts, setDrafts] = useState<string[]>(() => questions.map(() => ''))
  const [attempt, setAttempt] = useState(0)
  const answered = answers.filter(Boolean).length
  const correct = answers.filter((a) => a?.correct).length
  const finished = answered === questions.length

  const submit = (i: number, value: string) => {
    if (answers[i]) return
    const ok = isCorrect(questions[i], value)
    const next = answers.map((a, j) => (j === i ? { value, correct: ok } : a))
    setAnswers(next)
    if (next.every(Boolean)) onFinish?.(next.filter((a) => a?.correct).length / questions.length)
  }
  const reset = () => {
    setAnswers(questions.map(() => undefined))
    setDrafts(questions.map(() => ''))
    setAttempt((a) => a + 1)
  }
  const verdict = useMemo(() => {
    const f = correct / questions.length
    if (f === 1) return 'Perfect! You have mastered this.'
    if (f >= 2 / 3) return 'Well done. Lesson marked as complete.'
    return 'Review the lesson and try again. You need 2 out of 3 to complete it.'
  }, [correct, questions.length])

  return (
    <div className="space-y-4" key={attempt}>
      {title && <h3 className="font-display text-lg font-semibold">{title}</h3>}
      {questions.map((q, i) => {
        const a = answers[i]
        return (
          <div key={i} className={`rounded-2xl border p-4 transition ${a ? (a.correct ? 'border-good/50 bg-good/5' : 'border-bad/50 bg-bad/5') : 'border-line bg-surface-2/30'}`}>
            <div className="mb-3 flex gap-2 text-sm font-medium text-ink">
              <span className="text-muted">{i + 1}.</span>
              <div className="min-w-0 flex-1"><RichText text={q.prompt} className="[&_p]:my-0" /></div>
            </div>
            {q.kind === 'mcq' ? (
              <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={`Question ${i + 1} options`}>
                {q.options.map((opt, j) => {
                  const chosen = a && Number(a.value) === j
                  const right = a && j === q.answer
                  return (
                    <button
                      key={j}
                      type="button"
                      role="radio"
                      aria-checked={!!chosen}
                      disabled={!!a}
                      onClick={() => submit(i, String(j))}
                      className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-left text-sm transition ${
                        right ? 'border-good bg-good/10 text-ink' : chosen ? 'border-bad bg-bad/10 text-ink' : 'border-line hover:border-accent/60 hover:bg-surface-2 disabled:hover:border-line'
                      }`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line text-[10px] text-muted">
                        {right ? <Check size={12} className="text-good" /> : chosen ? <X size={12} className="text-bad" /> : String.fromCharCode(65 + j)}
                      </span>
                      <span className="min-w-0"><Inline text={opt} /></span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <form
                className="flex flex-wrap items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (drafts[i].trim()) submit(i, drafts[i])
                }}
              >
                <input
                  inputMode="decimal"
                  value={a ? a.value : drafts[i]}
                  disabled={!!a}
                  onChange={(e) => setDrafts((d) => d.map((v, j) => (j === i ? e.target.value : v)))}
                  className="w-40 rounded-xl border border-line bg-surface-2/60 px-3 py-1.5 font-mono text-sm text-ink outline-none focus:border-accent"
                  placeholder="your answer"
                  aria-label={`Answer to question ${i + 1}`}
                />
                {q.unit && <span className="text-sm text-muted">{q.unit}</span>}
                {!a && <Button type="submit" variant="primary">Check</Button>}
                {a && !a.correct && <span className="text-sm text-muted">Correct answer: <span className="font-mono text-ink">{q.answer}</span>{q.unit ? ` ${q.unit}` : ''}</span>}
              </form>
            )}
            {a && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 overflow-hidden text-sm">
                <div className={`mb-1 font-semibold ${a.correct ? 'text-good' : 'text-bad'}`}>{a.correct ? 'Correct!' : 'Not quite.'}</div>
                <RichText text={q.explanation} className="text-muted [&_p]:my-1" />
              </motion.div>
            )}
          </div>
        )
      })}
      <div className="flex flex-wrap items-center gap-3">
        <div className="text-sm text-muted">Score: <span className="font-mono text-ink">{correct} / {questions.length}</span> ({answered} answered)</div>
        {finished && <span className={`text-sm ${correct / questions.length >= 2 / 3 ? 'text-good' : 'text-warn'}`}>{verdict}</span>}
        {answered > 0 && <Button variant="ghost" onClick={reset}><RotateCcw size={14} /> Try again</Button>}
      </div>
    </div>
  )
}
