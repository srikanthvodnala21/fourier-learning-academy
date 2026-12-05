import { useSyncExternalStore } from 'react'

export interface ProgressState {
  version: 1
  completed: Record<string, number> // lessonId → timestamp
  quizBest: Record<string, number> // lessonId → best fraction 0..1
  assessment?: { score: number; total: number; at: number }
  lastLesson?: { moduleId: string; lessonId: string; at: number }
}

const KEY = 'fla-progress-v1'
const empty = (): ProgressState => ({ version: 1, completed: {}, quizBest: {} })

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty()
    const parsed = JSON.parse(raw) as Partial<ProgressState>
    if (parsed.version !== 1 || typeof parsed.completed !== 'object') return empty()
    return { ...empty(), ...parsed } as ProgressState
  } catch {
    return empty()
  }
}

let state: ProgressState = typeof localStorage === 'undefined' ? empty() : load()
const listeners = new Set<() => void>()

function commit(next: ProgressState) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage full or disabled: progress just won't persist */
  }
  listeners.forEach((l) => l())
}

if (typeof window !== 'undefined') {
  // Keep several open tabs in sync.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = load()
      listeners.forEach((l) => l())
    }
  })
}

export const progress = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  markComplete(lessonId: string, done = true) {
    const completed = { ...state.completed }
    if (done) completed[lessonId] = completed[lessonId] ?? Date.now()
    else delete completed[lessonId]
    commit({ ...state, completed })
  },
  recordQuiz(lessonId: string, fraction: number) {
    const best = Math.max(state.quizBest[lessonId] ?? 0, fraction)
    const completed = { ...state.completed }
    if (fraction >= 2 / 3) completed[lessonId] = completed[lessonId] ?? Date.now()
    commit({ ...state, quizBest: { ...state.quizBest, [lessonId]: best }, completed })
  },
  recordAssessment(score: number, total: number) {
    commit({ ...state, assessment: { score, total, at: Date.now() } })
  },
  visit(moduleId: string, lessonId: string) {
    commit({ ...state, lastLesson: { moduleId, lessonId, at: Date.now() } })
  },
  reset() {
    commit(empty())
  },
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(progress.subscribe, progress.get, progress.get)
}
