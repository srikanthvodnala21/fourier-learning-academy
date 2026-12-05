import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Brain, CheckCircle2, ChevronDown, Clock } from 'lucide-react'
import { findModule, lessonPath } from '../content/catalog'
import { useModuleContent } from '../content'
import { useProgress, progress } from '../store/progress'
import { ProgressRing } from '../components/layout/ProgressRing'
import { Quiz } from '../components/lesson/Quiz'
import { Inline } from '../components/ui/RichText'
import type { Question } from '../content/types'
import { LevelBadge, PageHeader } from './shared'
import { NotFound } from './NotFound'

/** Deterministic shuffle so the module quiz is stable within a session but varies between attempts. */
function pick<T>(arr: T[], n: number, seed: number): T[] {
  const a = [...arr]
  let s = seed
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = Math.floor((s / 233280) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, n)
}

export function ModulePage() {
  const { moduleId } = useParams()
  const module = moduleId ? findModule(moduleId) : undefined
  const content = useModuleContent(module?.id)
  const state = useProgress()
  const [review, setReview] = useState(false)
  const [quizSeed, setQuizSeed] = useState<number | null>(null)
  useEffect(() => {
    if (module) document.title = `Module ${module.number}: ${module.title} · Fourier Learning Academy`
  }, [module])
  const questions = useMemo<Question[]>(() => {
    if (!content.data || !module || quizSeed === null) return []
    const all = module.lessons.flatMap((l) => content.data?.[l.id]?.quiz ?? [])
    return pick(all, Math.min(10, all.length), quizSeed)
  }, [content.data, module, quizSeed])
  if (!module) return <NotFound />
  const done = module.lessons.filter((l) => state.completed[l.id]).length
  const firstOpen = module.lessons.find((l) => !state.completed[l.id]) ?? module.lessons[0]

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <PageHeader eyebrow={`Module ${module.number}`} title={module.title}>{module.description}</PageHeader>
        <div className="flex items-center gap-3 rounded-2xl border border-line p-4">
          <ProgressRing value={done / module.lessons.length} size={64} stroke={6} />
          <div className="text-sm">
            <div className="font-semibold">{done} / {module.lessons.length} lessons</div>
            <Link to={lessonPath(module.id, firstOpen.id)} className="mt-1 inline-flex items-center gap-1 text-accent-2 hover:underline">{done ? 'Continue' : 'Start'} <ArrowRight size={14} /></Link>
          </div>
        </div>
      </div>

      <ol className="space-y-3">
        {module.lessons.map((l, i) => {
          const isDone = !!state.completed[l.id]
          const best = state.quizBest[l.id]
          return (
            <li key={l.id}>
              <Link to={lessonPath(module.id, l.id)} className="card group flex items-start gap-4 p-4 transition hover:border-accent/50">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${isDone ? 'bg-good/15 text-good' : 'bg-surface-2 text-muted'}`}>{isDone ? <CheckCircle2 size={18} /> : i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold group-hover:text-accent-2">{l.title}</h3>
                  <p className="mt-0.5 text-sm text-muted">{l.blurb}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <LevelBadge level={l.level} />
                    <span className="inline-flex items-center gap-1"><Clock size={12} /> {l.minutes} min</span>
                    {best !== undefined && <span>best quiz score {Math.round(best * 100)}%</span>}
                  </div>
                </div>
                <ArrowRight size={16} className="mt-2 shrink-0 text-muted transition group-hover:translate-x-1" />
              </Link>
            </li>
          )
        })}
      </ol>

      <section className="mt-12">
        <button type="button" onClick={() => setReview(!review)} aria-expanded={review} className="flex w-full items-center justify-between rounded-2xl border border-line px-5 py-4 text-left">
          <span>
            <span className="block font-display text-lg font-semibold">Review: key ideas of this module</span>
            <span className="text-sm text-muted">The summary points from every lesson, in one place.</span>
          </span>
          <ChevronDown className={`transition ${review ? 'rotate-180' : ''}`} />
        </button>
        {review && content.data && (
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {module.lessons.map((l) => (
              <div key={l.id} className="rounded-2xl border border-line p-4">
                <Link to={lessonPath(module.id, l.id)} className="font-semibold hover:text-accent-2">{l.title}</Link>
                <ul className="mt-2 space-y-1 text-sm text-muted">{(content.data?.[l.id]?.summary ?? []).map((s, i) => <li key={i}>• <Inline text={s} /></li>)}</ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-line p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold"><Brain size={18} className="text-accent-2" /> Module quiz</h2>
            <p className="text-sm text-muted">Ten questions drawn at random from this module’s lessons.</p>
          </div>
          <button type="button" onClick={() => setQuizSeed(Date.now() % 100000)} className="rounded-xl bg-gradient-to-r from-accent to-accent-2 px-4 py-2 text-sm font-medium text-white">{quizSeed === null ? 'Start the module quiz' : 'New set of questions'}</button>
        </div>
        {questions.length > 0 && (
          <div className="mt-5">
            <Quiz key={quizSeed} questions={questions} onFinish={(f) => progress.recordQuiz(`module:${module.id}`, f)} />
          </div>
        )}
      </section>
    </div>
  )
}
