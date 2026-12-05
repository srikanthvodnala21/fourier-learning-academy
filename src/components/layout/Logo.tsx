export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#lg)" opacity="0.15" />
      <path d="M8 32 C14 12, 20 12, 26 32 S38 52, 44 32 S52 18, 56 26" fill="none" stroke="url(#lg)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
