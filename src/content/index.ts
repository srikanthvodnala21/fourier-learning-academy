import { useEffect, useState } from 'react'
import type { AnyLessonBody } from './types'

type ModuleContent = Record<string, AnyLessonBody>

/** Each module's lesson bodies live in their own chunk and load on demand. */
const loaders: Record<string, () => Promise<{ default: ModuleContent }>> = {
  foundations: () => import('./module1-foundations'),
  signals: () => import('./module2-signals'),
  'fourier-intro': () => import('./module3-intro'),
  'fourier-series': () => import('./module4-series'),
  'fourier-transform': () => import('./module5-transform'),
  dft: () => import('./module6-dft'),
  fft: () => import('./module7-fft'),
  advanced: () => import('./module8-advanced'),
  applications: () => import('./module9-applications'),
}

const cache = new Map<string, ModuleContent>()

export async function loadModuleContent(moduleId: string): Promise<ModuleContent> {
  const hit = cache.get(moduleId)
  if (hit) return hit
  const load = loaders[moduleId]
  if (!load) throw new Error(`Unknown module “${moduleId}”`)
  const mod = (await load()).default
  cache.set(moduleId, mod)
  return mod
}

export function useModuleContent(moduleId: string | undefined) {
  const [state, setState] = useState<{ data?: ModuleContent; error?: string; loading: boolean }>(() =>
    moduleId && cache.has(moduleId) ? { data: cache.get(moduleId), loading: false } : { loading: true },
  )
  useEffect(() => {
    if (!moduleId) return
    let alive = true
    if (cache.has(moduleId)) setState({ data: cache.get(moduleId), loading: false })
    else {
      setState({ loading: true })
      loadModuleContent(moduleId)
        .then((data) => alive && setState({ data, loading: false }))
        .catch((e: unknown) => alive && setState({ error: e instanceof Error ? e.message : 'Failed to load', loading: false }))
    }
    return () => {
      alive = false
    }
  }, [moduleId])
  return state
}

export const MODULE_LOADERS = loaders
