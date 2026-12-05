import { useEffect, useState, type ReactNode } from 'react'
import {
  AlertTriangle, BookOpen, Brain, Calculator, CircleHelp, Eye, Factory, FlaskConical, Lightbulb, ListChecks, Sigma, Sparkles, Target, Wand2, type LucideIcon,
} from 'lucide-react'
import type { ApplicationBody, LessonBody } from '../../content/types'
import { RichText, Inline } from '../ui/RichText'
import { TeX } from '../ui/TeX'
import { Stepper } from './Stepper'
import { Quiz } from './Quiz'
import { WidgetHost } from '../../widgets/WidgetHost'

export interface SectionDef {
  id: string
  title: string
  icon: LucideIcon
}

/** Symbols written as plain words (e.g. "main lobe", "FFT, IFFT") are shown as text rather than italic maths. */
export function isPlainSymbol(sym: string): boolean {
  return /[A-Za-z]{3,}/.test(sym) && !/[\\_^{}]/.test(sym)
}

export const LESSON_SECTIONS: SectionDef[] = [
  { id: 'what', title: 'What is it?', icon: CircleHelp },
  { id: 'why', title: 'Why do we need it?', icon: Target },
  { id: 'analogy', title: 'Real-world analogy', icon: Lightbulb },
  { id: 'visual', title: 'See it', icon: Eye },
  { id: 'derivation', title: 'The maths, step by step', icon: Wand2 },
  { id: 'formula', title: 'The formula', icon: Sigma },
  { id: 'symbols', title: 'Every symbol explained', icon: BookOpen },
  { id: 'example', title: 'Worked example', icon: Calculator },
  { id: 'experiment', title: 'Experiment', icon: FlaskConical },
  { id: 'mistakes', title: 'Common mistakes', icon: AlertTriangle },
  { id: 'applications', title: 'Where it is used', icon: Factory },
  { id: 'quiz', title: 'Knowledge check', icon: Brain },
  { id: 'summary', title: 'Summary', icon: ListChecks },
]

export const APP_SECTIONS: SectionDef[] = [
  { id: 'intro', title: 'Overview', icon: CircleHelp },
  { id: 'demo', title: 'Live demonstration', icon: FlaskConical },
  { id: 'cases', title: 'How it works', icon: Factory },
  { id: 'formula', title: 'Key formulas', icon: Sigma },
  { id: 'quiz', title: 'Knowledge check', icon: Brain },
  { id: 'summary', title: 'Summary', icon: ListChecks },
]

function Section({ def, index, children }: { def: SectionDef; index: number; children: ReactNode }) {
  const Icon = def.icon
  return (
    <section id={def.id} className="scroll-mt-20">
      <h2 className="mb-3 flex items-center gap-3 font-display text-xl font-semibold tracking-tight">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-accent/25 to-accent-2/20 text-accent-2">
          <Icon size={17} />
        </span>
        <span className="text-xs font-mono text-muted">{String(index + 1).padStart(2, '0')}</span>
        {def.title}
      </h2>
      {children}
    </section>
  )
}

/** Highlights the section currently on screen in the step navigator. */
export function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '-20% 0px -65% 0px' },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [ids])
  return active
}

export function StepNav({ sections }: { sections: SectionDef[] }) {
  const active = useScrollSpy(sections.map((s) => s.id))
  const idx = sections.findIndex((s) => s.id === active)
  return (
    <nav aria-label="Lesson steps" className="sticky top-20 hidden max-h-[calc(100vh-6rem)] w-52 shrink-0 overflow-y-auto xl:block scrollbar-thin">
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Lesson path</div>
      <div className="mb-3 h-1 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2 transition-all duration-500" style={{ width: `${((idx + 1) / sections.length) * 100}%` }} />
      </div>
      <ol className="space-y-0.5">
        {sections.map((s, i) => (
          <li key={s.id}>
            <a href={`#${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' }) }} className={`flex items-center gap-2 rounded-md px-2 py-1 text-xs transition ${s.id === active ? 'bg-accent/15 text-ink' : i < idx ? 'text-muted' : 'text-muted/70 hover:text-ink'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${i <= idx ? 'bg-accent-2' : 'bg-line'}`} />
              {s.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function Callout({ children, tone = 'accent' }: { children: ReactNode; tone?: 'accent' | 'warn' | 'good' }) {
  const cls = { accent: 'border-accent/40 bg-accent/5', warn: 'border-warn/40 bg-warn/5', good: 'border-good/40 bg-good/5' }[tone]
  return <div className={`rounded-2xl border p-4 ${cls}`}>{children}</div>
}

export function LessonView({ body, onQuizFinish }: { body: LessonBody; onQuizFinish: (f: number) => void }) {
  const s = LESSON_SECTIONS
  return (
    <div className="space-y-12">
      <Section def={s[0]} index={0}><RichText text={body.what} className="text-[15px] text-ink/90" /></Section>
      <Section def={s[1]} index={1}><RichText text={body.why} className="text-[15px] text-ink/90" /></Section>
      <Section def={s[2]} index={2}>
        <Callout><div className="flex gap-3"><Sparkles size={18} className="mt-1 shrink-0 text-accent" /><RichText text={body.analogy} className="text-[15px] [&_p]:my-1" /></div></Callout>
      </Section>
      <Section def={s[3]} index={3}>
        <RichText text={body.visual.text} className="mb-4 text-[15px] text-ink/90" />
        {body.visual.widget && <WidgetHost id={body.visual.widget.id} props={body.visual.widget.props} />}
      </Section>
      <Section def={s[4]} index={4}><Stepper steps={body.derivation} /></Section>
      <Section def={s[5]} index={5}>
        <div className="space-y-3">
          {body.formulas.map((f, i) => (
            <div key={i} className="card px-5 py-4">
              {f.label && <div className="mb-1 text-xs uppercase tracking-wider text-muted">{f.label}</div>}
              <TeX tex={f.tex} block className="text-lg" />
            </div>
          ))}
        </div>
      </Section>
      <Section def={s[6]} index={6}>
        <div className="overflow-hidden rounded-2xl border border-line">
          <table className="w-full text-sm">
            <tbody>
              {body.symbols.map((sym, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  <td className="w-28 bg-surface-2/40 px-4 py-2.5 text-center align-top text-base">{isPlainSymbol(sym.symbol) ? <span className="font-mono text-sm">{sym.symbol}</span> : <TeX tex={sym.symbol} />}</td>
                  <td className="px-4 py-2.5 text-ink/90"><Inline text={sym.meaning} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section def={s[7]} index={7}>
        <Callout tone="good">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-good">Problem</div>
          <RichText text={body.example.problem} className="[&_p]:my-1" />
        </Callout>
        <div className="mt-4"><Stepper steps={body.example.steps} label="step" autoplayMs={3000} /></div>
        {body.example.answer && <p className="mt-3 text-sm"><span className="font-semibold text-good">Answer: </span><Inline text={body.example.answer} /></p>}
      </Section>
      <Section def={s[8]} index={8}>
        <WidgetHost id={body.experiment.widget.id} props={body.experiment.widget.props} />
        <div className="mt-4 rounded-2xl border border-line p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Try this</div>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm text-ink/90">{body.experiment.tasks.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ol>
        </div>
      </Section>
      <Section def={s[9]} index={9}>
        <ul className="space-y-2">{body.mistakes.map((m, i) => <li key={i}><Callout tone="warn"><div className="flex gap-2 text-sm"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-warn" /><span><Inline text={m} /></span></div></Callout></li>)}</ul>
      </Section>
      <Section def={s[10]} index={10}>
        <ul className="grid gap-2 sm:grid-cols-2">{body.applications.map((a, i) => <li key={i} className="rounded-xl border border-line bg-surface-2/30 p-3 text-sm"><Inline text={a} /></li>)}</ul>
      </Section>
      <Section def={s[11]} index={11}><Quiz questions={body.quiz} onFinish={onQuizFinish} /></Section>
      <Section def={s[12]} index={12}>
        <Callout tone="good"><ul className="space-y-1.5 text-sm">{body.summary.map((x, i) => <li key={i} className="flex gap-2"><span className="text-good">✓</span><span><Inline text={x} /></span></li>)}</ul></Callout>
      </Section>
    </div>
  )
}

export function ApplicationView({ body, onQuizFinish }: { body: ApplicationBody; onQuizFinish: (f: number) => void }) {
  const s = APP_SECTIONS
  return (
    <div className="space-y-12">
      <Section def={s[0]} index={0}><RichText text={body.intro} className="text-[15px] text-ink/90" /></Section>
      <Section def={s[1]} index={1}>
        <RichText text={body.demo.text} className="mb-4 text-[15px] text-ink/90" />
        <WidgetHost id={body.demo.widget.id} props={body.demo.widget.props} />
        <div className="mt-4 rounded-2xl border border-line p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Try this</div>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm">{body.demo.tasks.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ol>
        </div>
      </Section>
      <Section def={s[2]} index={2}>
        <div className="space-y-6">
          {body.cases.map((c) => (
            <article key={c.name} className="card overflow-hidden">
              <h3 className="border-b border-line bg-surface-2/40 px-5 py-3 font-display text-lg font-semibold">{c.name}</h3>
              <div className="grid gap-5 p-5 md:grid-cols-2">
                <div>
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-c4">The real-world problem</div>
                  <RichText text={c.problem} className="text-sm [&_p]:my-1" />
                  <div className="mb-1 mt-4 text-xs font-semibold uppercase tracking-wider text-c5">Why Fourier analysis helps</div>
                  <RichText text={c.whyFourier} className="text-sm [&_p]:my-1" />
                </div>
                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-c1">How it works</div>
                  <ol className="space-y-2">
                    {c.how.map((h, i) => (
                      <li key={i} className="flex gap-2 text-sm">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[10px] font-semibold">{i + 1}</span>
                        <div className="min-w-0"><Inline text={h.text} />{h.tex && <TeX tex={h.tex} block />}</div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 border-t border-line px-5 py-3">
                <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted">Used in industry:</span>
                {c.industry.map((x) => <span key={x} className="rounded-full border border-line px-2.5 py-0.5 text-xs">{x}</span>)}
              </div>
            </article>
          ))}
        </div>
      </Section>
      <Section def={s[3]} index={3}>
        <div className="space-y-3">
          {(body.formulas ?? []).map((f, i) => (
            <div key={i} className="card px-5 py-4">
              {f.label && <div className="mb-1 text-xs uppercase tracking-wider text-muted">{f.label}</div>}
              <TeX tex={f.tex} block className="text-lg" />
            </div>
          ))}
        </div>
      </Section>
      <Section def={s[4]} index={4}><Quiz questions={body.quiz} onFinish={onQuizFinish} /></Section>
      <Section def={s[5]} index={5}>
        <Callout tone="good"><ul className="space-y-1.5 text-sm">{body.summary.map((x, i) => <li key={i} className="flex gap-2"><span className="text-good">✓</span><span><Inline text={x} /></span></li>)}</ul></Callout>
      </Section>
    </div>
  )
}

