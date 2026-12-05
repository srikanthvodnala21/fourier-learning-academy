import { lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import { createHashRouter, RouterProvider } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { WidgetSkeleton } from './widgets/WidgetHost'

/**
 * A code-split page. Until its chunk arrives it renders through React.lazy + Suspense; once the chunk is
 * loaded (by a visit or by the idle prefetch below) it renders synchronously, so navigation never waits
 * on a Suspense fallback.
 */
function splitPage<M>(load: () => Promise<M>, pick: (m: M) => ComponentType) {
  let Loaded: ComponentType | null = null
  const preload = () => load().then((m) => (Loaded = pick(m)))
  const Lazy = lazy(() => preload().then((C) => ({ default: C })))
  function SplitPage() {
    return Loaded ? <Loaded /> : <Lazy />
  }
  return { Page: SplitPage, preload }
}

const ModulePage = splitPage(() => import('./pages/ModulePage'), (m) => m.ModulePage)
const LessonPage = splitPage(() => import('./pages/LessonPage'), (m) => m.LessonPage)
const LabPage = splitPage(() => import('./pages/LabPage'), (m) => m.LabPage)
const ProgressPage = splitPage(() => import('./pages/ProgressPage'), (m) => m.ProgressPage)
const AssessmentPage = splitPage(() => import('./pages/AssessmentPage'), (m) => m.AssessmentPage)

/** Once the first page has rendered and the browser is idle, fetch the other pages so later navigation is instant. */
function prefetchPages() {
  const run = () => [LessonPage, ModulePage, LabPage, ProgressPage, AssessmentPage].forEach((p) => void p.preload().catch(() => {}))
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 4000 })
  else setTimeout(run, 2000)
}
prefetchPages()

function Page({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl space-y-4 px-6 py-10"><WidgetSkeleton /><WidgetSkeleton /></div>}>
      {children}
    </Suspense>
  )
}

// Hash routing so every route works on GitHub Pages without server-side rewrites.
const router = createHashRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/learn/:moduleId', element: <Page><ModulePage.Page /></Page> },
      { path: '/learn/:moduleId/:lessonId', element: <Page><LessonPage.Page /></Page> },
      { path: '/lab', element: <Page><LabPage.Page /></Page> },
      { path: '/lab/:tool', element: <Page><LabPage.Page /></Page> },
      { path: '/progress', element: <Page><ProgressPage.Page /></Page> },
      { path: '/assessment', element: <Page><AssessmentPage.Page /></Page> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
