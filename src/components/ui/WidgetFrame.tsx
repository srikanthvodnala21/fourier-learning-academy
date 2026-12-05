import type { ReactNode } from 'react'

/** Consistent card around every interactive visualization. */
export function WidgetFrame({
  title, subtitle, actions, children, controls, footer, className = '',
}: {
  title?: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  children: ReactNode
  controls?: ReactNode
  footer?: ReactNode
  className?: string
}) {
  return (
    <section className={`card overflow-hidden ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
          <div className="min-w-0">
            {title && <h4 className="font-display text-sm font-semibold text-ink">{title}</h4>}
            {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className="p-3 sm:p-4">{children}</div>
      {controls && <div className="grid gap-x-6 gap-y-4 border-t border-line px-4 py-4 sm:grid-cols-2 lg:grid-cols-3">{controls}</div>}
      {footer && <div className="border-t border-line px-4 py-3 text-sm text-muted">{footer}</div>}
    </section>
  )
}
