import { useEffect, useState } from 'react'
import { loadAppState, saveAppState } from '../lib/storage'
import type { AppState } from '../types/models'

export function usePersistentAppState() {
  const [state, setState] = useState<AppState>(() => loadAppState(window.localStorage))

  useEffect(() => {
    saveAppState(window.localStorage, state)
  }, [state])

  return [state, setState] as const
}
