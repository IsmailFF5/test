import { useEffect, useState } from 'react'
import { t } from '../domain/i18n'
import type { Lang } from '../domain/types'
import type { Point } from '../vision/geometry'
import { useHandReader, type ReadMode, type ReadValue } from '../vision/useHandReader'
import { CrossIcon, HandIcon, LockIcon, ThumbIcon } from './lineIcons'

/**
 * Full-screen camera for answering with the hand. The top shows what to do
 * (a hand counting 1–5, or thumbs up / down), the centre shows what the
 * phone understood, and a ring fills while the patient holds still.
 */

const HAND_LINKS = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
]

export function Skeleton({ points }: { points: Point[] }) {
  if (!points.length) return null
  return (
    <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full -scale-x-100">
      {HAND_LINKS.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={points[a].x} y1={points[a].y} x2={points[b].x} y2={points[b].y} stroke="#7FE0CF" strokeWidth={0.008} strokeLinecap="round" />
      ))}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={0.008} fill="#fff" />
      ))}
    </svg>
  )
}

/** Demonstration of the expected gesture, cycling 1 → 5 fingers. */
function FingerDemo() {
  const [n, setN] = useState(1)
  useEffect(() => {
    const id = setInterval(() => setN((x) => (x % 5) + 1), 900)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="flex items-center gap-3" aria-hidden>
      <HandIcon size={40} />
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={`h-8 w-2.5 rounded-full transition-colors ${i <= n ? 'bg-white' : 'bg-white/25'}`} />
        ))}
      </div>
      <span className="w-6 text-3xl font-bold tabular-nums">{n}</span>
    </div>
  )
}

interface Props {
  mode: ReadMode
  lang: Lang
  onResult: (v: ReadValue) => void
  onClose: () => void
}

export function CameraSheet({ mode, lang, onResult, onClose }: Props) {
  const [done, setDone] = useState<ReadValue | null>(null)
  const r = useHandReader(mode, (v) => {
    setDone(v)
    setTimeout(() => onResult(v), 450)
  })
  const ring = 2 * Math.PI * 46
  const shown = done ?? r.dwell.value

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-ink text-white animate-fadeIn" role="dialog" aria-label={t('useHand', lang)}>
      <header className="flex items-center justify-between px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        {mode === 'fingers' ? (
          <FingerDemo />
        ) : (
          <div className="flex items-center gap-4" aria-hidden>
            <span className="text-pain-1"><ThumbIcon size={40} /></span>
            <span className="text-pain-5"><ThumbIcon size={40} down /></span>
          </div>
        )}
        <button type="button" onClick={onClose} aria-label={t('camClose', lang)} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 active:scale-95">
          <CrossIcon size={26} />
        </button>
      </header>

      <div className="relative mx-3 flex-1 overflow-hidden rounded-3xl bg-black">
        <video ref={r.videoRef} playsInline muted className="absolute inset-0 h-full w-full -scale-x-100 object-cover" />
        <Skeleton points={r.points} />

        {shown !== null && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative flex h-48 w-48 items-center justify-center">
              <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
                <circle cx={50} cy={50} r={46} fill="rgba(0,0,0,.45)" stroke="rgba(255,255,255,.25)" strokeWidth={5} />
                <circle className="ring-progress" cx={50} cy={50} r={46} fill="none" stroke={done !== null ? '#6BAF8D' : '#fff'} strokeWidth={5} strokeLinecap="round" strokeDasharray={ring} strokeDashoffset={done !== null ? 0 : ring * (1 - r.dwell.progress)} />
              </svg>
              {typeof shown === 'number' ? (
                <span className="text-8xl font-bold tabular-nums">{shown}</span>
              ) : (
                <span className={shown === 'up' ? 'text-pain-1' : 'text-pain-5'}>
                  <ThumbIcon size={96} down={shown === 'down'} />
                </span>
              )}
            </div>
          </div>
        )}

        {r.status === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink/80">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/25 border-t-white" />
            <p className="text-sm text-white/80">{t('camLoading', lang)}</p>
          </div>
        )}
        {r.status === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/90 p-6 text-center" role="alert">
            <p>{t('camError', lang)}</p>
          </div>
        )}
      </div>

      <footer className="flex flex-col items-center gap-2 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <p className="h-6 text-lg font-bold" aria-live="polite">
          {r.status === 'ready' && r.guidance === 'showHand' && t('camShowHand', lang)}
          {r.status === 'ready' && r.guidance === 'closer' && t('camCloser', lang)}
          {r.status === 'ready' && r.guidance === 'hold' && t('camHold', lang)}
        </p>
        <p className="flex items-center gap-1.5 text-xs text-white/60">
          <LockIcon size={13} /> {t('camPrivate', lang)}
        </p>
      </footer>
    </div>
  )
}

/** Button that opens the camera, with an explicit hand pictogram and label. */
export function HandButton({ lang, onClick, thumbs = false }: { lang: Lang; onClick: () => void; thumbs?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-14 items-center gap-3 rounded-2xl bg-white px-4 text-teal shadow-card ring-1 ring-line active:scale-95"
    >
      {thumbs ? (
        <span className="flex gap-1">
          <ThumbIcon size={26} />
          <ThumbIcon size={26} down />
        </span>
      ) : (
        <HandIcon size={28} />
      )}
      <span className="text-sm font-bold">{t('useHand', lang)}</span>
    </button>
  )
}
