import { Component, Suspense, type ReactNode } from 'react'
import { WIDGETS, type WidgetId } from './registry'

class Boundary extends Component<{ children: ReactNode; name: string }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  componentDidCatch(error: Error) {
    console.error(`Widget “${this.props.name}” crashed:`, error)
  }
  render() {
    if (this.state.error)
      return (
        <div className="card p-6 text-center text-sm" data-widget-error role="alert">
          <p className="font-semibold text-bad">This visualization hit an error.</p>
          <p className="mt-1 text-muted">{this.state.error.message}</p>
          <button type="button" className="mt-3 rounded-lg border border-line px-3 py-1 text-ink" onClick={() => this.setState({ error: null })}>Try again</button>
        </div>
      )
    return this.props.children
  }
}

export function WidgetSkeleton() {
  return (
    <div className="card animate-pulse p-4" aria-busy="true" aria-label="Loading visualization">
      <div className="mb-3 h-4 w-1/3 rounded bg-surface-2" />
      <div className="h-56 rounded-lg bg-surface-2/70" />
    </div>
  )
}

/** Renders a widget by id with lazy loading, a skeleton while loading and an error boundary. */
export function WidgetHost({ id, props }: { id: WidgetId; props?: Record<string, unknown> }) {
  const W = WIDGETS[id]
  if (!W) return <div className="card p-4 text-sm text-bad">Unknown widget: {id}</div>
  return (
    <Boundary name={id}>
      <Suspense fallback={<WidgetSkeleton />}>
        <W {...(props ?? {})} />
      </Suspense>
    </Boundary>
  )
}
