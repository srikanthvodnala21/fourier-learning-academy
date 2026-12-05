import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <div className="font-display text-6xl font-bold text-gradient">404</div>
      <h1 className="mt-4 font-display text-2xl font-semibold">This page has no frequency content.</h1>
      <p className="mt-2 text-muted">The page you were looking for does not exist. It may have moved.</p>
      <Link to="/" className="mt-6 inline-block rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white">Back to the start</Link>
    </div>
  )
}
