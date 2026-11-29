import { useEffect, useState } from 'react'

/** True after `ms` without any touch: used to show the guidance hint again. */
export function useIdle(ms: number, resetKey: unknown) {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    let timer = setTimeout(() => setIdle(true), ms)
    const reset = () => {
      setIdle(false)
      clearTimeout(timer)
      timer = setTimeout(() => setIdle(true), ms)
    }
    window.addEventListener('pointerdown', reset)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pointerdown', reset)
    }
  }, [ms, resetKey])
  return idle
}
