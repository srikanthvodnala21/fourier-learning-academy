import { useEffect, useRef, useState } from 'react'

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Animation clock in seconds that only runs while `playing` is true and the element
 * referenced by `ref` is on screen (saves battery on long lesson pages).
 */
export function useAnimationClock(playing: boolean, ref?: React.RefObject<Element | null>, speed = 1) {
  const [t, setT] = useState(0)
  const visible = useRef(true)
  const tRef = useRef(0)

  useEffect(() => {
    const el = ref?.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { rootMargin: '100px' })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])

  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (visible.current) {
        tRef.current += dt * speed
        setT(tRef.current)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [playing, speed])

  const reset = () => {
    tRef.current = 0
    setT(0)
  }
  return { t, reset }
}
