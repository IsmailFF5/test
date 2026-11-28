import { useEffect, useState, type ReactNode } from 'react'
import { EyeIcon, PointerHand } from './pictograms'

/**
 * "Watch me" demonstration: before the patient acts, an animated hand shows
 * what to do on a miniature of the screen, then hands over. This replaces
 * written instructions for patients who cannot read.
 */

const seen = new Set<string>()

interface Props {
  id: string
  scene: ReactNode
  /** Where the hand taps, in % of the scene box. */
  target: { x: number; y: number }
}

export function WatchMe({ id, scene, target }: Props) {
  const [open, setOpen] = useState(() => !seen.has(id))
  const [run, setRun] = useState(0)

  useEffect(() => {
    if (!open) return
    seen.add(id)
    const t = setTimeout(() => setOpen(false), 3400)
    return () => clearTimeout(t)
  }, [open, id, run])

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setRun((r) => r + 1)
          setOpen(true)
        }}
        aria-label="Show me how"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-teal shadow-sm ring-2 ring-teal/30 active:scale-95"
      >
        <EyeIcon size={30} />
      </button>

      {open && (
        <div
          key={run}
          className="fixed inset-0 z-40 flex items-center justify-center bg-ink/60 p-6 animate-fadeUp"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-label="Demonstration"
        >
          <div className="relative w-full max-w-xs rounded-3xl bg-cream p-6 shadow-2xl">
            <div className="relative flex min-h-[220px] items-center justify-center">
              {scene}
              <div
                className="watch-hand pointer-events-none absolute"
                style={{ ['--tx' as string]: `${target.x}%`, ['--ty' as string]: `${target.y}%` }}
              >
                <span className="watch-ripple" />
                <PointerHand size={64} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
