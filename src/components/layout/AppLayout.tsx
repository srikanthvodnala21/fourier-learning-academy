import { useEffect, useState } from 'react'
import { Link, useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, Moon, Search, Sun, X } from 'lucide-react'
import { Logo } from './Logo'
import { Sidebar } from './Sidebar'
import { SearchDialog } from './SearchDialog'
import { ProgressRing } from './ProgressRing'
import { setTheme, useTheme } from '../../hooks/useTheme'
import { useProgress } from '../../store/progress'
import { TOTAL_LESSONS } from '../../content/catalog'

export function AppLayout() {
  const theme = useTheme()
  const progress = useProgress()
  const [menu, setMenu] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()
  const done = Object.keys(progress.completed).length

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      } else if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0 })
    setMenu(false)
  }, [location.pathname])

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-white">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-line bg-bg/75 backdrop-blur-xl">
        <div className="flex h-14 items-center gap-3 px-3 sm:px-5">
          <button type="button" className="rounded-lg p-2 text-muted hover:bg-surface-2 lg:hidden" onClick={() => setMenu(true)} aria-label="Open course menu"><Menu size={20} /></button>
          <Link to="/" className="flex items-center gap-2 font-display font-semibold tracking-tight">
            <Logo />
            <span className="hidden sm:inline">Fourier <span className="text-gradient">Learning Academy</span></span>
          </Link>
          <div className="flex-1" />
          <button type="button" onClick={() => setSearchOpen(true)} className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/60 px-3 py-1.5 text-sm text-muted transition hover:text-ink sm:w-64" aria-label="Search (Ctrl+K)">
            <Search size={15} />
            <span className="hidden flex-1 text-left sm:inline">Search…</span>
            <kbd className="hidden rounded border border-line px-1 text-[10px] sm:inline">⌘K</kbd>
          </button>
          <Link to="/progress" className="hidden items-center gap-2 rounded-xl px-2 py-1 text-sm text-muted hover:text-ink sm:flex" title="Your progress">
            <ProgressRing value={done / TOTAL_LESSONS} size={28} stroke={3.5} />
            <span className="tabular-nums">{done}/{TOTAL_LESSONS}</span>
          </Link>
          <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-ink" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <div className="flex">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-72 shrink-0 border-r border-line lg:block">
          <Sidebar />
        </aside>

        <AnimatePresence>
          {menu && (
            <>
              <motion.div className="fixed inset-0 z-40 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)} />
              <motion.aside className="fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] border-r border-line bg-elev lg:hidden" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', stiffness: 380, damping: 36 }}>
                <div className="flex h-14 items-center justify-between border-b border-line px-4">
                  <span className="font-display font-semibold">Course</span>
                  <button type="button" onClick={() => setMenu(false)} className="rounded-lg p-2 text-muted hover:bg-surface-2" aria-label="Close menu"><X size={18} /></button>
                </div>
                <div className="h-[calc(100%-3.5rem)]"><Sidebar onNavigate={() => setMenu(false)} /></div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <main id="main" className="min-w-0 flex-1">
          <AnimatePresence mode="wait">
            <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
              <FrozenOutlet />
            </motion.div>
          </AnimatePresence>
          <footer className="border-t border-line px-6 py-8 text-center text-xs text-muted">
            Fourier Learning Academy · a free, open-source interactive course · progress is stored only in this browser
          </footer>
        </main>
      </div>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}

/** Keeps the outlet that was current when this page mounted, so the exit animation shows the old page. */
function FrozenOutlet() {
  const outlet = useOutlet()
  const [frozen] = useState(outlet)
  return <>{frozen}</>
}
