import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, RotateCcw, Trophy } from 'lucide-react'
import { MODULES, TOTAL_LESSONS, lessonPath } from '../content/catalog'
import { progress, useProgress } from '../store/progress'
import { ProgressRing } from '../components/layout/ProgressRing'
import { PageHeader } from './shared'

export function ProgressPage() {
  const state = useProgress()
  const [confirm, setConfirm] = useState(false)
  useEffect(() => {
    document.title = 'My progress · Fourier Learning Academy'
  }, [])
  const done = Object.keys(state.completed).length
  const quizzes = Object.entries(state.quizBest).filter(([k]) => !k.startsWith('module:'))
  const avg = quizzes.length ? quizzes.reduce((s, [, v]) => s + v, 0) / quizzes.length : 0
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
      <PageHeader eyebrow="Your learning" title="My progress">Progress is saved automatically in this browser. No account needed.</PageHeader>
      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5"><ProgressRing value={done / TOTAL_LESSONS} size={72} stroke={7} /><div><div className="text-2xl font-bold">{done}/{TOTAL_LESSONS}</div><div className="text-sm text-muted">lessons complete</div></div></div>
        <div className="card p-5"><div className="text-2xl font-bold">{quizzes.length ? `${Math.round(avg * 100)}%` : '–'}</div><div className="text-sm text-muted">average best quiz score over {quizzes.length} lesson quiz{quizzes.length === 1 ? '' : 'zes'}</div></div>
        <div className="card p-5">
          <div className="flex items-center gap-2 text-2xl font-bold"><Trophy size={20} className="text-c3" /> {state.assessment ? `${state.assessment.score}/${state.assessment.total}` : '–'}</div>
          <div className="text-sm text-muted">final assessment {state.assessment ? `(${new Date(state.assessment.at).toLocaleDateString()})` : <Link to="/assessment" className="text-accent-2 hover:underline">take it</Link>}</div>
        </div>
      </div>
      <div className="space-y-4">
        {MODULES.map((m) => {
          const c = m.lessons.filter((l) => state.completed[l.id]).length
          const mq = state.quizBest[`module:${m.id}`]
          return (
            <div key={m.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link to={`/learn/${m.id}`} className="font-display font-semibold hover:text-accent-2">Module {m.number}: {m.title}</Link>
                <span className="text-sm text-muted">{c}/{m.lessons.length}{mq !== undefined ? ` · module quiz best ${Math.round(mq * 100)}%` : ''}</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full transition-all" style={{ width: `${(c / m.lessons.length) * 100}%`, background: `var(--${m.color})` }} /></div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {m.lessons.map((l) => (
                  <Link key={l.id} to={lessonPath(m.id, l.id)} title={l.title} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${state.completed[l.id] ? 'border-good/40 text-good' : 'border-line text-muted hover:text-ink'}`}>
                    {state.completed[l.id] && <CheckCircle2 size={11} />}{l.title.length > 28 ? l.title.slice(0, 26) + '…' : l.title}
                    {state.quizBest[l.id] !== undefined && <span className="opacity-70"> · {Math.round(state.quizBest[l.id] * 100)}%</span>}
                  </Link>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-10 rounded-2xl border border-bad/30 p-5">
        <h2 className="font-semibold">Reset progress</h2>
        <p className="mt-1 text-sm text-muted">Clears completed lessons, quiz scores and the assessment result from this browser.</p>
        {confirm ? (
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => { progress.reset(); setConfirm(false) }} className="rounded-xl bg-bad px-4 py-2 text-sm font-medium text-white">Yes, erase everything</button>
            <button type="button" onClick={() => setConfirm(false)} className="rounded-xl border border-line px-4 py-2 text-sm">Cancel</button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirm(true)} className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-line px-4 py-2 text-sm"><RotateCcw size={14} /> Reset my progress</button>
        )}
      </div>
    </div>
  )
}
