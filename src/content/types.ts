import type { WidgetId } from '../widgets/registry'

export type Level = 'beginner' | 'intermediate' | 'advanced'

export interface WidgetRef {
  id: WidgetId
  props?: Record<string, unknown>
}

export interface McqQuestion {
  kind: 'mcq'
  prompt: string
  options: string[]
  answer: number
  explanation: string
}

export interface NumericQuestion {
  kind: 'numeric'
  prompt: string
  answer: number
  tolerance: number
  unit?: string
  explanation: string
}

export type Question = McqQuestion | NumericQuestion

/** One line of a step-by-step explanation; `tex` is displayed as a formula. */
export interface Step {
  text: string
  tex?: string
}

/** Full body of a standard lesson. Each field is one step of the 13-step teaching structure. */
export interface LessonBody {
  kind?: 'lesson'
  what: string
  why: string
  analogy: string
  visual: { text: string; widget?: WidgetRef }
  derivation: Step[]
  formulas: { tex: string; label?: string }[]
  symbols: { symbol: string; meaning: string }[]
  example: { problem: string; steps: Step[]; answer?: string }
  experiment: { widget: WidgetRef; tasks: string[] }
  mistakes: string[]
  applications: string[]
  quiz: Question[]
  summary: string[]
}

export interface ApplicationCase {
  name: string
  problem: string
  whyFourier: string
  how: Step[]
  industry: string[]
}

/** Body of a real-world application lesson (Module 9). */
export interface ApplicationBody {
  kind: 'application'
  intro: string
  cases: ApplicationCase[]
  demo: { text: string; widget: WidgetRef; tasks: string[] }
  formulas?: { tex: string; label?: string }[]
  quiz: Question[]
  summary: string[]
}

export type AnyLessonBody = LessonBody | ApplicationBody

export interface LessonMeta {
  id: string
  title: string
  level: Level
  minutes: number
  /** The curriculum topics this lesson covers. */
  topics: string[]
  blurb: string
  prerequisites?: string[]
}

export interface ModuleMeta {
  id: string
  number: number
  title: string
  tagline: string
  description: string
  /** CSS colour token used for accents, e.g. 'c1'. */
  color: 'c1' | 'c2' | 'c3' | 'c4' | 'c5' | 'c6'
  lessons: LessonMeta[]
}
