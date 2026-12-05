import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ChevronRight, CircleCheck, FlaskConical, GraduationCap, House, Trophy } from 'lucide-react'
import { MODULES, lessonPath } from '../../content/catalog'
import { useProgress } from '../../store/progress'

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const progress = useProgress()
  const activeModule = pathname.split('/')[2]
  const [open, setOpen] = useState<Record<string, boolean>>(() => (activeModule ? { [activeModule]: true } : { foundations: true }))
  useEffect(() => {
    if (activeModule) setOpen((o) => ({ ...o, [activeModule]: true }))
  }, [activeModule])

  const link = 'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition'
  const linkClass = ({ isActive }: { isActive: boolean }) => `${link} ${isActive ? 'bg-accent/15 text-ink' : 'text-muted hover:bg-surface-2 hover:text-ink'}`

  return (
    <nav aria-label="Course navigation" className="flex h-full flex-col gap-1 overflow-y-auto p-3 scrollbar-thin">
      <NavLink to="/" end className={linkClass} onClick={onNavigate}><House size={16} /> Home</NavLink>
      <NavLink to="/lab" className={linkClass} onClick={onNavigate}><FlaskConical size={16} /> Laboratory</NavLink>
      <NavLink to="/progress" className={linkClass} onClick={onNavigate}><GraduationCap size={16} /> My progress</NavLink>
      <NavLink to="/assessment" className={linkClass} onClick={onNavigate}><Trophy size={16} /> Final assessment</NavLink>
      <div className="mb-1 mt-4 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">Course</div>
      {MODULES.map((m) => {
        const done = m.lessons.filter((l) => progress.completed[l.id]).length
        const isOpen = !!open[m.id]
        return (
          <div key={m.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen((o) => ({ ...o, [m.id]: !o[m.id] }))}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-surface-2 ${activeModule === m.id ? 'text-ink' : 'text-muted'}`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold text-white" style={{ background: `var(--${m.color})` }}>{m.number}</span>
              <span className="min-w-0 flex-1 truncate font-medium">{m.title}</span>
              <span className="text-[10px] tabular-nums text-muted">{done}/{m.lessons.length}</span>
              <ChevronRight size={14} className={`shrink-0 transition ${isOpen ? 'rotate-90' : ''}`} />
            </button>
            {isOpen && (
              <div className="mb-1 ml-5 border-l border-line pl-2">
                <NavLink to={`/learn/${m.id}`} end className={({ isActive }) => `block rounded-md px-2 py-1 text-xs ${isActive ? 'text-ink' : 'text-muted hover:text-ink'}`} onClick={onNavigate}>Module overview & quiz</NavLink>
                {m.lessons.map((l) => (
                  <NavLink
                    key={l.id}
                    to={lessonPath(m.id, l.id)}
                    onClick={onNavigate}
                    className={({ isActive }) => `flex items-start gap-1.5 rounded-md px-2 py-1 text-xs leading-snug ${isActive ? 'bg-accent/15 text-ink' : 'text-muted hover:text-ink'}`}
                  >
                    {progress.completed[l.id] ? <CircleCheck size={13} className="mt-0.5 shrink-0 text-good" /> : <span className="mt-1 h-2 w-2 shrink-0 rounded-full border border-line" style={{ margin: '4px 3px 0' }} />}
                    <span>{l.title}</span>
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </nav>
  )
}
