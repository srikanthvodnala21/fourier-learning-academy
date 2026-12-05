import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { BookOpen, FlaskConical, Search, Sparkles } from 'lucide-react'
import { search } from './search'

const SUGGESTIONS = ['unit circle', 'nyquist', 'gibbs', 'butterfly', 'spectrogram', 'jpeg', 'euler']

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const results = useMemo(() => search(q), [q])
  useEffect(() => {
    if (open) {
      setQ('')
      setSel(0)
      setTimeout(() => input.current?.focus(), 20)
    }
  }, [open])
  useEffect(() => setSel(0), [q])
  const go = (path: string) => {
    navigate(path)
    onClose()
  }
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[12vh] backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search the course"
            className="card w-full max-w-xl overflow-hidden shadow-2xl"
            initial={{ y: -12, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -12, scale: 0.98 }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-line px-4">
              <Search size={18} className="text-muted" />
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') onClose()
                  if (e.key === 'ArrowDown') (e.preventDefault(), setSel((s) => Math.min(results.length - 1, s + 1)))
                  if (e.key === 'ArrowUp') (e.preventDefault(), setSel((s) => Math.max(0, s - 1)))
                  if (e.key === 'Enter' && results[sel]) go(results[sel].path)
                }}
                placeholder="Search concepts, lessons and lab tools…"
                className="h-14 flex-1 bg-transparent text-ink outline-none placeholder:text-muted"
                aria-label="Search query"
                role="combobox"
                aria-expanded={results.length > 0}
                aria-controls="search-results"
              />
              <kbd className="rounded border border-line px-1.5 text-xs text-muted">Esc</kbd>
            </div>
            <ul id="search-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-2 scrollbar-thin">
              {q && results.length === 0 && <li className="p-4 text-center text-sm text-muted">No matches for “{q}”.</li>}
              {!q && (
                <li className="p-3 text-sm text-muted">
                  <div className="mb-2 flex items-center gap-1.5"><Sparkles size={14} /> Try:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTIONS.map((s) => <button key={s} type="button" onClick={() => setQ(s)} className="rounded-full border border-line px-2.5 py-0.5 text-xs hover:text-ink">{s}</button>)}
                  </div>
                </li>
              )}
              {results.map((r, i) => (
                <li key={r.path} role="option" aria-selected={i === sel}>
                  <button type="button" onMouseEnter={() => setSel(i)} onClick={() => go(r.path)} className={`flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left ${i === sel ? 'bg-accent/15' : ''}`}>
                    {r.kind === 'lab' ? <FlaskConical size={16} className="mt-0.5 text-c2" /> : <BookOpen size={16} className="mt-0.5 text-c1" />}
                    <span>
                      <span className="block text-sm text-ink">{r.title}</span>
                      <span className="block text-xs text-muted">{r.subtitle}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
