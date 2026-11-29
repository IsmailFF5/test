import { useEffect, useRef, useState } from 'react'

/**
 * Shows the patient what to do, on the real screen. A hand moves to each
 * target (elements marked data-demo="…"), taps it, and the target reacts
 * visually (class .demo-on) without changing any answer. It plays when a
 * step opens and again whenever the patient stays idle. Any touch stops it.
 *
 * This replaces written instructions: the question is asked by showing.
 */

const MOVE = 650
const PRESS = 900

interface Props {
  /** data-demo values to tap, in order. */
  targets: string[]
  /** Changes to this key replay the demo (e.g. the idle counter). */
  playKey: number
}

export function DemoHand({ targets, playKey }: Props) {
  const key = targets.join('|')
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [pressing, setPressing] = useState(false)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
    const clear = () => {
      timers.current.forEach(clearTimeout)
      timers.current = []
      document.querySelectorAll('.demo-on').forEach((el) => el.classList.remove('demo-on'))
    }
    const stop = () => {
      clear()
      setPos(null)
      setPressing(false)
    }

    const find = (id: string) => document.querySelector<Element>(`[data-demo="${id}"]`)
    const center = (el: Element) => {
      const r = el.getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    }

    // Start below the screen centre, then visit each target.
    let t = 500
    later(t, () => setPos({ x: window.innerWidth * 0.6, y: window.innerHeight * 0.95 }))
    t += 80
    for (const id of key.split('|')) {
      later(t, () => {
        const el = find(id)
        if (el) setPos(center(el))
      })
      t += MOVE
      later(t, () => {
        setPressing(true)
        find(id)?.classList.add('demo-on')
        navigator.vibrate?.(15)
      })
      t += 220
      later(t, () => setPressing(false))
      t += PRESS
      later(t, () => find(id)?.classList.remove('demo-on'))
    }
    later(t + 150, () => setPos(null))

    window.addEventListener('pointerdown', stop, { once: true })
    return () => {
      window.removeEventListener('pointerdown', stop)
      stop()
    }
  }, [key, playKey])

  if (!pos) return null
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed z-40"
      style={{ left: pos.x, top: pos.y, transition: `left ${MOVE}ms ease-in-out, top ${MOVE}ms ease-in-out` }}
    >
      <span className={`demo-ripple ${pressing ? 'demo-ripple-on' : ''}`} />
      <svg
        viewBox="0 0 24 24"
        width={56}
        height={56}
        className="drop-shadow-lg transition-transform duration-150"
        style={{ transform: `translate(-34%, -8%) scale(${pressing ? 0.85 : 1})` }}
      >
        <path
          d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10l5.5.8a2 2 0 0 1 1.7 2.3l-.9 5.4A3 3 0 0 1 15.3 21H11a3 3 0 0 1-2.4-1.2L5 15a1.5 1.5 0 0 1 2.3-2z"
          fill="#fff"
          stroke="#1C2422"
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
