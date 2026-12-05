import { describe, expect, it } from 'vitest'
import katex from 'katex'
import { ALL_LESSONS, MODULES } from './catalog'
import { MODULE_LOADERS } from './index'
import { ASSESSMENT } from './assessment'
import { WIDGET_IDS } from '../widgets/registry'
import { isPlainSymbol } from '../components/lesson/LessonView'
import type { AnyLessonBody, Question, WidgetRef } from './types'

const widgetIds = new Set<string>(WIDGET_IDS)

/** Render with the strictest settings: any parse error or unsupported character fails the test. */
function checkTeX(tex: string, where: string, problems: string[]) {
  try {
    katex.renderToString(tex, {
      throwOnError: true,
      strict: (code: string, msg: string) => {
        if (code === 'unicodeTextInMathMode') return 'ignore'
        problems.push(`${where}: strict ${code}: ${msg} in ${tex}`)
        return 'ignore'
      },
    })
  } catch (e) {
    problems.push(`${where}: ${(e as Error).message} in ${tex}`)
  }
}

/** Find $$…$$ and $…$ segments in course prose, exactly as RichText/Inline parse them. */
function checkProse(text: string, where: string, problems: string[]) {
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+)\$/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) checkTeX(m[1] ?? m[2], where, problems)
  const stripped = text.replace(re, '')
  if (stripped.includes('$')) problems.push(`${where}: unbalanced $ in ${text.slice(0, 80)}`)
}

function checkQuestion(q: Question, where: string, problems: string[]) {
  checkProse(q.prompt, where, problems)
  checkProse(q.explanation, where, problems)
  if (q.kind === 'mcq') {
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) problems.push(`${where}: answer index ${q.answer} out of range`)
    if (new Set(q.options).size !== q.options.length) problems.push(`${where}: duplicate options`)
    q.options.forEach((o) => checkProse(o, where, problems))
  } else if (!(q.tolerance >= 0) || !Number.isFinite(q.answer)) problems.push(`${where}: bad numeric answer/tolerance`)
}

function checkWidget(w: WidgetRef | undefined, where: string, problems: string[]) {
  if (w && !widgetIds.has(w.id)) problems.push(`${where}: unknown widget ${w.id}`)
}

async function loadAll(): Promise<Record<string, AnyLessonBody>> {
  const all: Record<string, AnyLessonBody> = {}
  for (const load of Object.values(MODULE_LOADERS)) Object.assign(all, (await load()).default)
  return all
}

describe('course content', () => {
  it('has a loader for every module and a body for every catalog lesson', async () => {
    expect(Object.keys(MODULE_LOADERS).sort()).toEqual(MODULES.map((m) => m.id).sort())
    const all = await loadAll()
    const missing = ALL_LESSONS.filter(({ lesson }) => !all[lesson.id]).map(({ lesson }) => lesson.id)
    expect(missing).toEqual([])
    const catalogIds = new Set(ALL_LESSONS.map(({ lesson }) => lesson.id))
    expect(Object.keys(all).filter((id) => !catalogIds.has(id))).toEqual([])
  })

  it('keeps each lesson body in the module the catalog puts it in', async () => {
    for (const m of MODULES) {
      const bodies = (await MODULE_LOADERS[m.id]()).default
      expect(Object.keys(bodies).sort()).toEqual(m.lessons.map((l) => l.id).sort())
    }
  })

  it('renders every formula, uses only real widgets and has valid quizzes', async () => {
    const all = await loadAll()
    const problems: string[] = []
    for (const [id, b] of Object.entries(all)) {
      const at = (part: string) => `${id}/${part}`
      if (b.kind === 'application') {
        checkProse(b.intro, at('intro'), problems)
        checkProse(b.demo.text, at('demo'), problems)
        b.demo.tasks.forEach((t) => checkProse(t, at('task'), problems))
        checkWidget(b.demo.widget, at('demo'), problems)
        for (const c of b.cases) {
          for (const t of [c.problem, c.whyFourier]) checkProse(t, at(c.name), problems)
          for (const s of c.how) {
            checkProse(s.text, at(c.name), problems)
            if (s.tex) checkTeX(s.tex, at(c.name), problems)
          }
          if (!c.industry.length) problems.push(`${id}: case without industry examples`)
        }
        b.formulas?.forEach((f) => checkTeX(f.tex, at('formula'), problems))
        if (b.cases.length < 1) problems.push(`${id}: no cases`)
      } else {
        for (const [k, t] of Object.entries({ what: b.what, why: b.why, analogy: b.analogy, visual: b.visual.text })) checkProse(t, at(k), problems)
        checkWidget(b.visual.widget, at('visual'), problems)
        checkWidget(b.experiment.widget, at('experiment'), problems)
        b.experiment.tasks.forEach((t) => checkProse(t, at('task'), problems))
        for (const s of [...b.derivation, ...b.example.steps]) {
          checkProse(s.text, at('step'), problems)
          if (s.tex) checkTeX(s.tex, at('step'), problems)
        }
        checkProse(b.example.problem, at('example'), problems)
        if (b.example.answer) checkProse(b.example.answer, at('answer'), problems)
        b.formulas.forEach((f) => checkTeX(f.tex, at('formula'), problems))
        b.symbols.forEach((s) => {
          if (!isPlainSymbol(s.symbol)) checkTeX(s.symbol, at('symbol'), problems)
          checkProse(s.meaning, at('symbol'), problems)
        })
        for (const t of [...b.mistakes, ...b.applications]) checkProse(t, at('list'), problems)
        for (const [name, min] of [['derivation', 3], ['formulas', 1], ['symbols', 2], ['mistakes', 2], ['applications', 3]] as const) {
          if (b[name].length < min) problems.push(`${id}: only ${b[name].length} ${name}`)
        }
        if (b.example.steps.length < 1) problems.push(`${id}: example has no steps`)
        if (b.experiment.tasks.length < 2) problems.push(`${id}: too few experiment tasks`)
      }
      b.summary.forEach((s) => checkProse(s, at('summary'), problems))
      if (b.quiz.length < 3) problems.push(`${id}: fewer than 3 quiz questions`)
      b.quiz.forEach((q, i) => checkQuestion(q, at(`quiz ${i + 1}`), problems))
    }
    expect(problems).toEqual([])
  })

  it('has a valid final assessment covering the course', () => {
    const problems: string[] = []
    ASSESSMENT.forEach((q, i) => checkQuestion(q, `assessment ${i + 1}`, problems))
    expect(problems).toEqual([])
    expect(ASSESSMENT.length).toBeGreaterThanOrEqual(25)
  })
})
