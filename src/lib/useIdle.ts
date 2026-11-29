import { useEffect, useState } from 'react'

/**
 * Counts idle periods: increments every `ms` without a touch, and resets
 * to 0 when `resetKey` changes (e.g. a new step). Used to replay the
 * demonstration hand when the patient seems unsure.
 */
export function useIdleCount(ms: number, resetKey: unknown) {
  const [state, setState] = useState({ key: resetKey, count: 0 })
  const count = state.key === resetKey ? state.count : 0
  useEffect(() => {
    let timer = window.setInterval(() => setState((s) => ({ key: resetKey, count: (s.key === resetKey ? s.count : 0) + 1 })), ms)
    const reset = () => {
      clearInterval(timer)
      timer = window.setInterval(() => setState((s) => ({ key: resetKey, count: (s.key === resetKey ? s.count : 0) + 1 })), ms)
    }
    window.addEventListener('pointerdown', reset)
    return () => {
      clearInterval(timer)
      window.removeEventListener('pointerdown', reset)
    }
  }, [ms, resetKey])
  return count
}
