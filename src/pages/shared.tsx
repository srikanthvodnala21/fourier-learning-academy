import type { Level } from '../content/types'

export function LevelBadge({ level }: { level: Level }) {
  const cls = { beginner: 'bg-c5/15 text-c5', intermediate: 'bg-c3/15 text-c3', advanced: 'bg-c4/15 text-c4' }[level]
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${cls}`}>{level}</span>
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8">
      {eyebrow && <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent-2">{eyebrow}</div>}
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      {children && <div className="mt-3 max-w-3xl text-lg text-muted">{children}</div>}
    </header>
  )
}
