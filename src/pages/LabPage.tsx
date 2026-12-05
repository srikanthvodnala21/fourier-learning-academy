import { useEffect } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { AudioLines, FlaskConical, Image as ImageIcon } from 'lucide-react'
import { LAB_TOOLS } from './labTools'
import { WidgetHost } from '../widgets/WidgetHost'
import { PageHeader } from './shared'
import { NotFound } from './NotFound'

export function LabPage() {
  const { tool } = useParams()
  const current = tool ? LAB_TOOLS.find((t) => t.id === tool) : undefined
  useEffect(() => {
    document.title = `${current ? current.title + ' · ' : ''}Laboratory · Fourier Learning Academy`
  }, [current])
  if (tool && !current) return <NotFound />
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
      <PageHeader eyebrow="Interactive laboratory" title={current ? current.title : 'Experiment freely'}>
        {current ? current.description : 'Pick a tool. Everything here is a working instrument: change any parameter and the maths is recomputed instantly in your browser.'}
      </PageHeader>
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Laboratory tools">
        {LAB_TOOLS.map((t) => (
          <NavLink key={t.id} to={`/lab/${t.id}`} role="tab" className={({ isActive }) => `rounded-xl border px-3 py-1.5 text-sm transition ${isActive ? 'border-accent bg-accent/15 text-ink' : 'border-line text-muted hover:text-ink'}`}>{t.title}</NavLink>
        ))}
      </div>
      {current ? (
        <div className="space-y-8">{current.widgets.map((w, i) => <WidgetHost key={`${current.id}-${i}`} id={w.id} props={w.props} />)}</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LAB_TOOLS.map((t) => (
            <Link key={t.id} to={`/lab/${t.id}`} className="card flex flex-col gap-2 p-5 transition hover:-translate-y-0.5 hover:border-accent/50">
              {t.id === 'audio' ? <AudioLines className="text-c2" /> : t.id === 'image' ? <ImageIcon className="text-c4" /> : <FlaskConical className="text-c1" />}
              <h2 className="font-display text-lg font-semibold">{t.title}</h2>
              <p className="text-sm text-muted">{t.description}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
