import type { ReactNode } from 'react'
import { COLORS } from '../domain/catalog'
import type { DoseTime, MedicineColor, MedicineForm } from '../domain/types'

/**
 * Interface icons drawn in the same line style as the Health Icons set
 * (2px strokes on a 24px grid, currentColor), so the app reads as one system.
 */

function Line({ size = 24, children, className = '' }: { size?: number; children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`shrink-0 ${className}`}
    >
      {children}
    </svg>
  )
}

type P = { size?: number; className?: string }

export const CheckIcon = (p: P) => <Line {...p}><path d="M4.5 12.5l5 5L19.5 7" /></Line>
export const CrossIcon = (p: P) => <Line {...p}><path d="M6 6l12 12M18 6L6 18" /></Line>
export const ArrowRight = (p: P) => <Line {...p}><path d="M4 12h15M13 6l6 6-6 6" /></Line>
export const ArrowLeft = (p: P) => <Line {...p}><path d="M20 12H5M11 6l-6 6 6 6" /></Line>
export const PlusIcon = (p: P) => <Line {...p}><path d="M12 5v14M5 12h14" /></Line>
export const MinusIcon = (p: P) => <Line {...p}><path d="M5 12h14" /></Line>
export const TrashIcon = (p: P) => <Line {...p}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></Line>
export const LockIcon = (p: P) => <Line {...p}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Line>
export const FlipIcon = (p: P) => <Line {...p}><path d="M20 9a8 8 0 0 0-14.5-3M4 15a8 8 0 0 0 14.5 3" /><path d="M5 3v4h4M19 21v-4h-4" /></Line>
export const TurnIcon = (p: P) => <Line {...p}><ellipse cx="12" cy="12" rx="9" ry="4" /><path d="M17 6.5l3 1.8-2.6 2.2" /></Line>
export const CameraIcon = (p: P) => <Line {...p}><path d="M3 8h4l2-3h6l2 3h4v12H3z" /><circle cx="12" cy="13.5" r="3.5" /></Line>
export const PrintIcon = (p: P) => <Line {...p}><path d="M7 9V3h10v6M7 17H4v-8h16v8h-3" /><rect x="7" y="14" width="10" height="7" /></Line>
export const CopyIcon = (p: P) => <Line {...p}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V4H4v12h4" /></Line>

/** An open hand with spread fingers, used for "answer with the hand". */
export const HandIcon = (p: P) => (
  <Line {...p}>
    <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V13M17 13v-3.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8L3.2 16a1.6 1.6 0 0 1 2.4-2.1L8 16" />
  </Line>
)

export const ThumbIcon = ({ down = false, ...p }: P & { down?: boolean }) => (
  <Line {...p} className={`${p.className ?? ''} ${down ? 'rotate-180' : ''}`}>
    <path d="M7 11v10H3V11zM7 11l4-8a2.5 2.5 0 0 1 3 2.6L13.4 9H19a2 2 0 0 1 2 2.3l-1.3 8A2 2 0 0 1 17.7 21H7" />
  </Line>
)

/* ---------- Time of day ---------- */

export const SunriseIcon = (p: P) => (
  <Line {...p}>
    <path d="M7 17a5 5 0 0 1 10 0M2 17h20M12 4v3M4.9 9.9l2 2M19.1 9.9l-2 2M5 21h14" />
  </Line>
)
export const SunIcon = (p: P) => (
  <Line {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Line>
)
export const MoonIcon = (p: P) => (
  <Line {...p}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </Line>
)

export function DoseTimeIcon({ time, ...p }: P & { time: DoseTime }) {
  if (time === 'morning') return <SunriseIcon {...p} />
  if (time === 'noon') return <SunIcon {...p} />
  return <MoonIcon {...p} />
}

/** A glass of water. */
export const GlassIcon = (p: P) => (
  <Line {...p}>
    <path d="M6 3h12l-1.6 17a1 1 0 0 1-1 .9H8.6a1 1 0 0 1-1-.9z" />
    <path d="M6.8 11.5c2-.9 3.4.9 5.2 0s3.2-.9 5.2 0" />
  </Line>
)

/* ---------- Medicines in the real medicine's colour ---------- */

export function MedicineShape({ form, color, size = 40 }: { form: MedicineForm; color: MedicineColor; size?: number }) {
  const fill = COLORS[color].hex
  const stroke = '#1C2422'
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className="shrink-0">
      {form === 'tablet' && (
        <>
          <circle cx="24" cy="24" r="15" fill={fill} stroke={stroke} strokeWidth={2.5} />
          <path d="M14 24h20" stroke={stroke} strokeWidth={2} strokeLinecap="round" opacity={0.5} />
        </>
      )}
      {form === 'capsule' && (
        <g transform="rotate(-40 24 24)">
          <rect x="7" y="16" width="34" height="16" rx="8" fill="#fff" stroke={stroke} strokeWidth={2.5} />
          <path d="M24 16h9a8 8 0 0 1 0 16h-9z" fill={fill} stroke={stroke} strokeWidth={2.5} />
        </g>
      )}
      {form === 'syrup' && (
        <>
          <rect x="18" y="5" width="12" height="6" rx="1.5" fill="#fff" stroke={stroke} strokeWidth={2.5} />
          <path d="M16 11h16l2 6v22a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V17z" fill="#fff" stroke={stroke} strokeWidth={2.5} />
          <path d="M15.5 25h17v14a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" fill={fill} />
        </>
      )}
      {form === 'drops' && (
        <>
          <path d="M24 6c6 9 10 14 10 20a10 10 0 0 1-20 0c0-6 4-11 10-20z" fill={fill} stroke={stroke} strokeWidth={2.5} strokeLinejoin="round" />
        </>
      )}
    </svg>
  )
}

/**
 * A hand with `n` fingers raised (0–5), drawn in the same line style.
 * People who cannot read count on their fingers: this is the most natural
 * way to show a number of days.
 */
export function FingerHand({ n, size = 48, className = '' }: { n: number; size?: number; className?: string }) {
  // Index, middle, ring, little finger (left to right), raised in that order.
  const fingers = [
    { x: 6.2, top: 2.2 },
    { x: 10.4, top: 1 },
    { x: 14.6, top: 1.8 },
    { x: 18.6, top: 4 },
  ]
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {fingers.map((f, i) => {
        const up = i < Math.min(n, 4)
        const top = up ? f.top : 11
        return <rect key={i} x={f.x - 1.25} y={top} width={2.5} height={14 - top} rx={1.25} fill="white" />
      })}
      {/* palm */}
      <path d="M4.2 12.6h16.6v2.8a6.6 6.6 0 0 1-6.6 6.6h-3.4a6.6 6.6 0 0 1-6.6-6.6z" fill="white" />
      {/* thumb: out to the side for 5, tucked otherwise */}
      {n >= 5 ? <path d="M4.4 15 1.6 10.2a1.4 1.4 0 0 1 2.4-1.4l2.4 3.8" fill="white" /> : <path d="M5 15.2c1.6-.8 3.4-.8 5 0" />}
    </svg>
  )
}
