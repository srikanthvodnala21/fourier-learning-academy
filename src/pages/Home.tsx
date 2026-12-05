import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, AudioLines, BookOpen, FlaskConical, Image as ImageIcon, PlayCircle, Sigma, Waves } from 'lucide-react'
import { MODULES, TOTAL_LESSONS, findLesson, lessonPath } from '../content/catalog'
import { useProgress } from '../store/progress'
import { HeroCanvas } from './HeroCanvas'
import { ProgressRing } from '../components/layout/ProgressRing'
import { LAB_TOOLS } from './labTools'
import { useEffect } from 'react'

const fade = { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-40px' }, transition: { duration: 0.5 } }

export function Home() {
  const state = useProgress()
  const last = state.lastLesson ? findLesson(state.lastLesson.lessonId) : undefined
  const done = Object.keys(state.completed).length
  useEffect(() => {
    document.title = 'Fourier Learning Academy: learn Fourier analysis interactively'
  }, [])
  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute -top-40 left-1/3 h-96 w-96 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 text-xs text-muted">
              <Sigma size={13} /> Free · interactive · from zero to FFT
            </div>
            <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              See every signal as a <span className="text-gradient">sum of simple waves</span>.
            </h1>
            <p className="mt-5 text-lg text-muted">
              An animation-first course that takes you from “what is a number?” to Fourier series, the Fourier transform, the DFT, the FFT and how they power audio, images, MRI, Wi-Fi and radar. You learn by changing things and watching what happens.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {last ? (
                <Link to={lessonPath(last.module.id, last.lesson.id)} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent to-accent-2 px-5 py-3 font-medium text-white shadow-xl shadow-accent/25">
                  <PlayCircle size={18} /> Continue: {last.lesson.title.length > 30 ? last.lesson.title.slice(0, 28) + '…' : last.lesson.title}
                </Link>
              ) : (
                <Link to={lessonPath('foundations', 'what-is-math')} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent to-accent-2 px-5 py-3 font-medium text-white shadow-xl shadow-accent/25">
                  <PlayCircle size={18} /> Start learning
                </Link>
              )}
              <Link to="/lab" className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface/70 px-5 py-3 font-medium hover:border-accent/60">
                <FlaskConical size={18} /> Open the laboratory
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm text-muted">
              <span><b className="text-ink">9</b> modules</span>
              <span><b className="text-ink">{TOTAL_LESSONS}</b> lessons</span>
              <span><b className="text-ink">55+</b> live visualizations</span>
              <span><b className="text-ink">0</b> logins needed</span>
            </div>
          </motion.div>
          <motion.figure initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }} className="card overflow-hidden">
            <div className="h-64 sm:h-80">
              <HeroCanvas />
            </div>
            <figcaption className="border-t border-line px-4 py-3 text-xs text-muted">
              Four spinning arrows, sized <span className="font-mono">4/(πn)</span> for n = 1, 3, 5, 7. Their tip traces the first terms of a square wave’s Fourier series.
            </figcaption>
          </motion.figure>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <motion.div {...fade} className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-2">The learning path</div>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">Nine modules, beginner to advanced</h2>
          </div>
          {done > 0 && (
            <Link to="/progress" className="flex items-center gap-3 rounded-2xl border border-line px-4 py-2 text-sm">
              <ProgressRing value={done / TOTAL_LESSONS} size={44} /> <span>{done} of {TOTAL_LESSONS} lessons complete</span>
            </Link>
          )}
        </motion.div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m, i) => {
            const c = m.lessons.filter((l) => state.completed[l.id]).length
            return (
              <motion.div key={m.id} {...fade} transition={{ duration: 0.45, delay: (i % 3) * 0.06 }}>
                <Link to={`/learn/${m.id}`} className="card group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-xl hover:shadow-accent/10">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold text-white" style={{ background: `var(--${m.color})` }}>{m.number}</span>
                    <span className="text-xs text-muted">{m.lessons.length} lessons</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold">{m.title}</h3>
                  <p className="mt-1 flex-1 text-sm text-muted">{m.tagline}</p>
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full transition-all" style={{ width: `${(c / m.lessons.length) * 100}%`, background: `var(--${m.color})` }} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted">
                    <span>{c}/{m.lessons.length} complete</span>
                    <ArrowRight size={14} className="transition group-hover:translate-x-1" />
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      <section className="border-y border-line bg-surface/40">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-16 md:grid-cols-3">
          {[
            { icon: Waves, title: 'Animations explain, not decorate', text: 'Every concept has a visualization you can play, pause and drag: unit circles that draw sine waves, arrows that draw shapes, signals that wind around circles.' },
            { icon: BookOpen, title: 'Thirteen steps per lesson', text: 'What it is, why it matters, an analogy, a picture, the maths revealed step by step, every symbol explained, a worked example, an experiment, common mistakes, applications, a quiz and a summary.' },
            { icon: Sigma, title: 'Mathematically correct', text: 'The visualizations run real FFTs, DFTs, convolutions and wavelet transforms in your browser. The maths library has its own test suite checked against exact closed-form results.' },
          ].map(({ icon: Icon, title, text }) => (
            <motion.div key={title} {...fade}>
              <Icon className="mb-3 text-accent-2" size={26} />
              <h3 className="font-display text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <motion.div {...fade} className="mb-8">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-2">Laboratory</div>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">Experiment freely</h2>
          <p className="mt-2 max-w-2xl text-muted">Six tools for open-ended play, including analysers for your own audio files and images. Everything runs locally; nothing is uploaded.</p>
        </motion.div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LAB_TOOLS.map((t) => (
            <motion.div key={t.id} {...fade}>
              <Link to={`/lab/${t.id}`} className="card flex h-full items-start gap-3 p-5 transition hover:border-accent/50">
                {t.id === 'audio' ? <AudioLines className="text-c2" /> : t.id === 'image' ? <ImageIcon className="text-c4" /> : <FlaskConical className="text-c1" />}
                <div>
                  <h3 className="font-semibold">{t.title}</h3>
                  <p className="mt-1 text-sm text-muted">{t.description}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
