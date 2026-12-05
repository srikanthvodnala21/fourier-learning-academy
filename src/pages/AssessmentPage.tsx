import { useEffect, useState } from 'react'
import { Trophy } from 'lucide-react'
import { ASSESSMENT } from '../content/assessment'
import { Quiz } from '../components/lesson/Quiz'
import { progress, useProgress } from '../store/progress'
import { PageHeader } from './shared'

export function AssessmentPage() {
  const state = useProgress()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<number | null>(null)
  useEffect(() => {
    document.title = 'Final assessment · Fourier Learning Academy'
  }, [])
  const total = ASSESSMENT.length
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8">
      <PageHeader eyebrow="Final assessment" title="How well do you know Fourier?">
        {total} questions covering all nine modules, from radians to radar. Each answer is explained. Aim for 80%.
      </PageHeader>
      {state.assessment && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-line p-4 text-sm">
          <Trophy className="text-c3" size={20} /> Previous result: <b>{state.assessment.score}/{state.assessment.total}</b> on {new Date(state.assessment.at).toLocaleDateString()}
        </div>
      )}
      <Quiz
        key={attempt}
        questions={ASSESSMENT}
        onFinish={(f) => {
          const score = Math.round(f * total)
          progress.recordAssessment(score, total)
          setResult(f)
        }}
      />
      {result !== null && (
        <div className={`mt-8 rounded-2xl border p-6 text-center ${result >= 0.8 ? 'border-good/50 bg-good/5' : 'border-warn/50 bg-warn/5'}`}>
          <div className="font-display text-3xl font-bold">{Math.round(result * total)} / {total}</div>
          <p className="mt-2 text-muted">{result >= 0.8 ? 'Excellent. You have a solid command of Fourier analysis.' : 'Good effort. Revisit the modules behind the questions you missed, then try again.'}</p>
          <button type="button" onClick={() => { setAttempt((a) => a + 1); setResult(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="mt-4 rounded-xl border border-line px-4 py-2 text-sm">Take it again</button>
        </div>
      )}
    </div>
  )
}
