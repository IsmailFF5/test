import { useEffect } from 'react'
import type { BodyZoneId } from '../domain/types'
import { useVision, type VisionMode } from '../vision/useVision'
import { CameraIcon, LockIcon } from './pictograms'

/**
 * Optional camera layer. The patient can answer by touching their own body
 * or by holding up fingers; holding still for a moment selects the answer
 * (a ring fills up). Everything works without it — the camera is a bonus,
 * never a requirement.
 */

const HAND_LINKS = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
]
const POSE_LINKS = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [15, 19], [16, 20],
]

interface Props {
  mode: VisionMode
  on: boolean
  onToggle: () => void
  onZone?: (zone: BodyZoneId) => void
  onNumber?: (n: number) => void
  onHover?: (zone: BodyZoneId | null) => void
}

export function CameraPanel({ mode, on, onToggle, onZone, onNumber, onHover }: Props) {
  const v = useVision(mode, on, (value) => {
    if (typeof value === 'number') onNumber?.(value)
    else onZone?.(value)
  })

  // Tell the body map which zone is being held, so it can glow live.
  const hoverZone = on && mode === 'touch' && typeof v.dwell.value === 'string' ? v.dwell.value : null
  useEffect(() => {
    onHover?.(hoverZone)
  }, [hoverZone, onHover])

  const links = mode === 'touch' ? POSE_LINKS : HAND_LINKS
  const ring = 2 * Math.PI * 44

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={on}
        aria-label={on ? 'Turn camera off' : 'Answer with the camera'}
        className={`flex h-14 items-center gap-2 rounded-full px-5 font-bold shadow-sm ring-2 active:scale-95 ${
          on ? 'bg-teal text-white ring-teal' : 'bg-white text-teal ring-teal/30'
        }`}
      >
        <CameraIcon size={28} />
        <span aria-hidden>{on ? '●' : ''}</span>
      </button>

      {on && (
        <div className="relative w-56 overflow-hidden rounded-2xl bg-ink shadow-lg animate-fadeUp">
          <video ref={v.videoRef} playsInline muted className="block aspect-[4/3] w-full -scale-x-100 object-cover" />
          {/* Landmark overlay, mirrored like the video */}
          <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full -scale-x-100">
            {v.points.length > 0 &&
              links.map(([a, b]) =>
                v.points[a] && v.points[b] ? (
                  <line key={`${a}-${b}`} x1={v.points[a].x} y1={v.points[a].y} x2={v.points[b].x} y2={v.points[b].y} stroke="#5EEAD4" strokeWidth={0.008} strokeLinecap="round" />
                ) : null,
              )}
            {v.tip && <circle cx={v.tip.x} cy={v.tip.y} r={0.03} fill="#EF7B2D" />}
          </svg>

          {/* Hold-to-select ring with the current reading */}
          {v.dwell.value !== null && (
            <div className="absolute inset-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="h-24 w-24 -rotate-90">
                <circle cx={50} cy={50} r={44} fill="rgba(0,0,0,.35)" stroke="rgba(255,255,255,.3)" strokeWidth={8} />
                <circle cx={50} cy={50} r={44} fill="none" stroke="#F5B700" strokeWidth={8} strokeLinecap="round" strokeDasharray={ring} strokeDashoffset={ring * (1 - v.dwell.progress)} />
              </svg>
              {typeof v.dwell.value === 'number' && (
                <span className="absolute text-4xl font-bold text-white">{v.dwell.value}</span>
              )}
            </div>
          )}

          {v.status === 'loading' && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/70">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" role="status" aria-label="Loading camera" />
            </div>
          )}
          {v.status === 'error' && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/80 text-4xl" role="alert" aria-label="Camera unavailable">
              🚫
            </div>
          )}
          <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-bold text-white" title="Video never leaves this device">
            <LockIcon size={11} /> on-device
          </div>
        </div>
      )}
    </div>
  )
}
