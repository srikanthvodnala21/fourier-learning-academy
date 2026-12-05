import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Circle } from 'lucide-react'
import { findLesson, findModule, lessonPath, neighbours } from '../content/catalog'
import { useModuleContent } from '../content'
import { progress, useProgress } from '../store/progress'
import { ApplicationView, LessonView, StepNav, LESSON_SECTIONS, APP_SECTIONS } from '../components/lesson/LessonView'
import { WidgetSkeleton } from '../widgets/WidgetHost'
import { NotFound } from './NotFound'
import { LevelBadge } from './shared'

export function LessonPage() {
  const { moduleId, lessonId } = useParams()
  const ref = lessonId ? findLesson(lessonId) : undefined
  const module = moduleId ? findModule(moduleId) : undefined
  const content = useModuleContent(ref && module && ref.module.id === module.id ? module.id : undefined)
  const state = useProgress()
  useEffect(() => {
    if (ref && module) {
      progress.visit(module.id, ref.lesson.id)
      document.title = `${ref.lesson.title} · Fourier Learning Academy`
    }
  }, [ref, module])

  if (!ref || !module || ref.module.id !== module.id) return <NotFound />
  const { lesson } = ref
  const body = content.data?.[lesson.id]
  const { prev, next } = neighbours(lesson.id)
  const done = !!state.completed[lesson.id]
  const isApp = body?.kind === 'application'

  return (
    <div className="mx-auto flex max-w-6xl gap-10 px-4 py-8 sm:px-8">
      <article className="min-w-0 flex-1">
        <nav className="mb-4 text-sm text-muted" aria-label="Breadcrumb">
          <Link to={`/learn/${module.id}`} className="hover:text-ink">Module {module.number}: {module.title}</Link>
          <span className="mx-2">/</span>
          <span>Lesson {ref.index + 1} of {module.lessons.length}</span>
        </nav>
        <header className="mb-10">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{lesson.title}</h1>
          <p className="mt-3 text-lg text-muted">{lesson.blurb}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <LevelBadge level={lesson.level} />
            <span className="inline-flex items-center gap-1 text-muted"><Clock size={14} /> {lesson.minutes} min</span>
            {done && <span className="inline-flex items-center gap-1 text-good"><CheckCircle2 size={14} /> Completed</span>}
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {lesson.topics.map((t) => <span key={t} className="rounded-full border border-line bg-surface-2/40 px-2.5 py-0.5 text-xs text-muted">{t}</span>)}
          </div>
          {lesson.prerequisites && lesson.prerequisites.length > 0 && (
            <div className="mt-4 text-sm text-muted">
              Before this lesson:{' '}
              {lesson.prerequisites.map((p, i) => {
                const r = findLesson(p)
                return r ? (
                  <span key={p}>
                    {i > 0 && ', '}
                    <Link to={lessonPath(r.module.id, r.lesson.id)} className="text-accent-2 hover:underline">{r.lesson.title}</Link>
                    {state.completed[p] ? ' ✓' : ''}
                  </span>
                ) : null
              })}
            </div>
          )}
        </header>

        {content.error && <p className="text-bad">Could not load this lesson: {content.error}</p>}
        {!body && !content.error && <div className="space-y-4"><WidgetSkeleton /><WidgetSkeleton /></div>}
        {body && (isApp ? (
          <ApplicationView body={body} onQuizFinish={(f) => progress.recordQuiz(lesson.id, f)} />
        ) : (
          <LessonView body={body} onQuizFinish={(f) => progress.recordQuiz(lesson.id, f)} />
        ))}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          <button type="button" onClick={() => progress.markComplete(lesson.id, !done)} className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium ${done ? 'border-good/50 text-good' : 'border-line hover:border-accent/60'}`}>
            {done ? <CheckCircle2 size={16} /> : <Circle size={16} />} {done ? 'Completed (click to undo)' : 'Mark lesson as complete'}
          </button>
          <div className="flex gap-2">
            {prev && <Link to={lessonPath(prev.module.id, prev.lesson.id)} className="inline-flex items-center gap-1.5 rounded-xl border border-line px-4 py-2 text-sm hover:border-accent/60"><ArrowLeft size={15} /> Previous</Link>}
            {next && <Link to={lessonPath(next.module.id, next.lesson.id)} className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-accent to-accent-2 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-accent/20">Next: {next.lesson.title.length > 34 ? next.lesson.title.slice(0, 32) + '…' : next.lesson.title} <ArrowRight size={15} /></Link>}
          </div>
        </div>
      </article>
      {body && <StepNav sections={isApp ? APP_SECTIONS : LESSON_SECTIONS} />}
    </div>
  )
}
