import type { ReactNode } from 'react'
import { PAIN_COLORS } from './colors'
import type { DoseTime, DurationId, PainLevel, ReplyId, SymptomId } from '../domain/types'

/**
 * Hand-drawn SVG pictograms. Every symptom and instruction is shown as a
 * picture with a small looping animation that *acts out* its meaning
 * (a figure coughing, a thermometer rising), so nothing needs to be read.
 * Animations are CSS classes defined in index.css and switch off under
 * prefers-reduced-motion.
 */

const SKIN = '#E7B48F'
const SKIN_DARK = '#C98E66'
const INK = '#1B1F1E'

interface SvgProps {
  size?: number
  children: ReactNode
  label?: string
}

export function Svg({ size = 96, children, label }: SvgProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className="overflow-visible"
    >
      {children}
    </svg>
  )
}

/** A simple round face used across symptoms. */
function Face({ mood = 'neutral', cx = 50, cy = 52, r = 30, skin = SKIN }: {
  mood?: 'neutral' | 'sick' | 'sleepy' | 'dizzy' | 'happy'
  cx?: number
  cy?: number
  r?: number
  skin?: string
}) {
  const ey = cy - r * 0.15
  const ex = r * 0.35
  const eyes =
    mood === 'sleepy' ? (
      <g stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none">
        <path d={`M${cx - ex - 6} ${ey} q6 5 12 0`} />
        <path d={`M${cx + ex - 6} ${ey} q6 5 12 0`} />
      </g>
    ) : mood === 'dizzy' ? (
      <g stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round">
        <path d={`M${cx - ex} ${ey} m-5 0 a5 5 0 1 1 5 5 a3 3 0 1 1 -1 -3`} />
        <path d={`M${cx + ex} ${ey} m-5 0 a5 5 0 1 1 5 5 a3 3 0 1 1 -1 -3`} />
      </g>
    ) : (
      <g fill={INK}>
        <circle cx={cx - ex} cy={ey} r={3.5} />
        <circle cx={cx + ex} cy={ey} r={3.5} />
      </g>
    )
  const my = cy + r * 0.42
  const mouth =
    mood === 'happy' ? (
      <path d={`M${cx - 10} ${my - 3} q10 9 20 0`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
    ) : mood === 'sick' || mood === 'dizzy' ? (
      <path d={`M${cx - 9} ${my + 2} q4.5 -5 9 0 q4.5 5 9 0`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
    ) : mood === 'sleepy' ? (
      <ellipse cx={cx} cy={my} rx={4} ry={5} fill={INK} />
    ) : (
      <path d={`M${cx - 8} ${my} h16`} stroke={INK} strokeWidth={3} strokeLinecap="round" />
    )
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={skin} stroke={SKIN_DARK} strokeWidth={2} />
      {eyes}
      {mouth}
    </g>
  )
}

/* ---------- Symptoms ---------- */

const symptomArt: Record<SymptomId, () => ReactNode> = {
  fever: () => (
    <>
      <Face mood="sick" cx={40} skin="#F0A07A" />
      <g className="anim-sweat">
        <path d="M18 40 q-4 7 0 9 q4 -2 0 -9z" fill="#5BA4E6" />
      </g>
      <rect x={74} y={14} width={12} height={58} rx={6} fill="#fff" stroke={INK} strokeWidth={2.5} />
      <circle cx={80} cy={78} r={10} fill="#D7263D" stroke={INK} strokeWidth={2.5} />
      <rect className="anim-thermo" x={77} y={30} width={6} height={44} rx={3} fill="#D7263D" />
    </>
  ),
  cough: () => (
    <>
      <g className="anim-cough">
        <Face mood="sick" cx={38} />
        <path d="M30 70 q8 6 16 0" fill={SKIN} stroke={SKIN_DARK} strokeWidth={2} />
      </g>
      <g className="anim-puff" fill="#9FB4C7">
        <circle cx={76} cy={58} r={6} />
        <circle cx={86} cy={50} r={4.5} />
        <circle cx={88} cy={64} r={4} />
      </g>
    </>
  ),
  nausea: () => (
    <>
      <Face mood="sick" skin="#B8D99A" />
      <g className="anim-spin-slow" style={{ transformOrigin: '50px 90px' }}>
        <path d="M42 90 a8 8 0 1 1 16 0 a5 5 0 1 1 -10 0" stroke="#4E8A2E" strokeWidth={3} fill="none" />
      </g>
    </>
  ),
  dizziness: () => (
    <>
      <Face mood="dizzy" cy={58} />
      <g className="anim-orbit" style={{ transformOrigin: '50px 22px' }} fill="#F5B700">
        <path d="M50 8 l3 7 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1z" />
        <circle cx={28} cy={24} r={4} />
        <circle cx={72} cy={24} r={4} />
      </g>
    </>
  ),
  fatigue: () => (
    <>
      <Face mood="sleepy" cx={42} cy={58} />
      <g className="anim-zzz" fill={INK} fontWeight={700} fontFamily="sans-serif">
        <text x={70} y={34} fontSize={16}>z</text>
        <text x={80} y={22} fontSize={12}>z</text>
        <text x={88} y={12} fontSize={9}>z</text>
      </g>
    </>
  ),
  diarrhea: () => (
    <>
      {/* Toilet */}
      <rect x={30} y={18} width={22} height={30} rx={4} fill="#fff" stroke={INK} strokeWidth={2.5} />
      <path d="M22 50 h56 q0 22 -22 24 v12 h-14 v-12 q-20 -2 -20 -24z" fill="#fff" stroke={INK} strokeWidth={2.5} />
      <g className="anim-drops" fill="#8C5A2B">
        <path d="M82 30 q-4 7 0 9 q4 -2 0 -9z" />
        <path d="M88 44 q-3 5 0 7 q3 -2 0 -7z" />
      </g>
    </>
  ),
  breathless: () => (
    <>
      <Face mood="sick" cx={36} />
      <g className="anim-breath" stroke="#5BA4E6" strokeWidth={4} strokeLinecap="round" fill="none">
        <path d="M70 40 q8 -4 16 0" />
        <path d="M70 52 q10 -4 22 0" />
        <path d="M70 64 q8 -4 16 0" />
      </g>
    </>
  ),
  rash: () => (
    <>
      <path d="M8 60 q30 -22 84 -12 v22 q-54 -8 -84 12z" fill={SKIN} stroke={SKIN_DARK} strokeWidth={2} />
      <g fill="#D7263D">
        <circle cx={34} cy={60} r={3} />
        <circle cx={48} cy={56} r={2.5} />
        <circle cx={58} cy={62} r={3} />
        <circle cx={70} cy={57} r={2.5} />
        <circle cx={42} cy={66} r={2} />
      </g>
      <g className="anim-scratch" style={{ transformOrigin: '60px 30px' }}>
        <path d="M48 20 q6 -10 14 -2 l8 22 q2 6 -4 7 q-6 0 -8 -6z" fill={SKIN} stroke={SKIN_DARK} strokeWidth={2} />
      </g>
    </>
  ),
}

export function SymptomPictogram({ id, size }: { id: SymptomId; size?: number }) {
  return <Svg size={size}>{symptomArt[id]()}</Svg>
}

/* ---------- Pain faces 1–5 ---------- */


export function PainFace({ level, size = 72 }: { level: PainLevel; size?: number }) {
  const color = PAIN_COLORS[level]
  // Mouth curve goes from smile (1) to deep frown (5); brows tilt with pain.
  const curve = [10, 4, 0, -6, -10][level - 1]
  const brow = [0, 0, 2, 5, 8][level - 1]
  return (
    <Svg size={size}>
      <circle cx={50} cy={50} r={44} fill={color} stroke={INK} strokeWidth={3} />
      <g stroke={INK} strokeWidth={3.5} strokeLinecap="round" fill="none">
        <path d={`M28 ${32 + brow} L42 ${32}`} />
        <path d={`M72 ${32 + brow} L58 ${32}`} />
        <path d={`M30 ${68 - curve / 2} q20 ${curve * 1.6} 40 0`} />
      </g>
      <g fill={INK}>
        {level >= 4 ? (
          <>
            <path d="M30 44 l10 4 -10 4" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
            <path d="M70 44 l-10 4 10 4" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx={36} cy={47} r={4.5} />
            <circle cx={64} cy={47} r={4.5} />
          </>
        )}
      </g>
      {level === 5 && (
        <g className="anim-tear" fill="#5BA4E6">
          <path d="M30 56 q-4 8 0 10 q4 -2 0 -10z" />
          <path d="M70 56 q-4 8 0 10 q4 -2 0 -10z" />
        </g>
      )}
    </Svg>
  )
}

/* ---------- Time: sun & moon ---------- */

export function Sun({ size = 32, rising = false }: { size?: number; rising?: boolean }) {
  return (
    <Svg size={size}>
      <g className="anim-rays" style={{ transformOrigin: '50px 50px' }} stroke="#F5B700" strokeWidth={7} strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4
          return <line key={i} x1={50 + Math.cos(a) * 34} y1={50 + Math.sin(a) * 34} x2={50 + Math.cos(a) * 46} y2={50 + Math.sin(a) * 46} />
        })}
      </g>
      <circle cx={50} cy={50} r={24} fill="#F5B700" />
      {rising && <rect x={0} y={62} width={100} height={40} fill="#F8F5EE" />}
      {rising && <line x1={4} y1={62} x2={96} y2={62} stroke={INK} strokeWidth={5} strokeLinecap="round" />}
    </Svg>
  )
}

export function Moon({ size = 32 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M62 10 a40 40 0 1 0 28 62 a32 32 0 1 1 -28 -62z" fill="#2E3A87" />
      <circle cx={80} cy={22} r={3} fill="#F5B700" />
      <circle cx={88} cy={38} r={2} fill="#F5B700" />
    </Svg>
  )
}

export function DurationPictogram({ id }: { id: DurationId }) {
  const row = (n: number, el: ReactNode) => (
    <div className="flex flex-wrap items-center justify-center gap-1">{Array.from({ length: n }, (_, i) => <span key={i}>{el}</span>)}</div>
  )
  switch (id) {
    case 'today':
      return <Sun size={56} rising />
    case 'd1':
      return row(1, <Sun size={44} />)
    case 'd2':
      return row(2, <Sun size={40} />)
    case 'd3':
      return row(3, <Sun size={34} />)
    case 'week':
      return row(1, <Moon size={48} />)
    case 'month':
      return row(4, <Moon size={30} />)
  }
}

export function DoseTimeIcon({ time, size = 40 }: { time: DoseTime; size?: number }) {
  if (time === 'morning') return <Sun size={size} rising />
  if (time === 'noon') return <Sun size={size} />
  return <Moon size={size} />
}

/* ---------- Doctor replies ---------- */

const replyArt: Record<ReplyId, () => ReactNode> = {
  medicine: () => (
    <g className="anim-bob">
      <g transform="rotate(-35 50 50)">
        <rect x={18} y={36} width={64} height={28} rx={14} fill="#fff" stroke={INK} strokeWidth={3} />
        <path d="M50 36 h18 a14 14 0 0 1 0 28 h-18z" fill="#D7263D" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  ),
  eat: () => (
    <>
      <path d="M14 52 h72 q-4 30 -36 30 q-32 0 -36 -30z" fill="#fff" stroke={INK} strokeWidth={3} />
      <g className="anim-steam" stroke="#9FB4C7" strokeWidth={4} strokeLinecap="round" fill="none">
        <path d="M36 40 q-6 -8 0 -16" />
        <path d="M50 40 q-6 -8 0 -16" />
        <path d="M64 40 q-6 -8 0 -16" />
      </g>
      <ellipse cx={50} cy={52} rx={30} ry={6} fill="#E3A857" />
    </>
  ),
  water: () => (
    <>
      <path d="M28 14 h44 l-6 74 h-32z" fill="#fff" stroke={INK} strokeWidth={3} />
      <path className="anim-fill" d="M31 44 h38 l-3.5 41 h-31z" fill="#5BA4E6" />
    </>
  ),
  rest: () => (
    <>
      <rect x={8} y={56} width={84} height={16} rx={4} fill="#0F5E59" />
      <rect x={8} y={40} width={10} height={44} rx={3} fill="#0A4440" />
      <rect x={20} y={46} width={22} height={12} rx={6} fill="#fff" stroke={INK} strokeWidth={2} />
      <path d="M40 50 h46 q4 0 4 6 h-50z" fill="#DCEDEA" stroke={INK} strokeWidth={2} />
      <g className="anim-zzz" fill={INK} fontWeight={700} fontFamily="sans-serif">
        <text x={54} y={36} fontSize={16}>z</text>
        <text x={66} y={24} fontSize={12}>z</text>
      </g>
    </>
  ),
  comeBack: () => (
    <>
      <rect x={14} y={20} width={72} height={66} rx={8} fill="#fff" stroke={INK} strokeWidth={3} />
      <rect x={14} y={20} width={72} height={18} rx={8} fill="#D7263D" />
      <line x1={32} y1={14} x2={32} y2={28} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <line x1={68} y1={14} x2={68} y2={28} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <path d="M36 60 a14 14 0 1 1 6 12" stroke="#0F5E59" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M30 56 l6 6 6 -6" stroke="#0F5E59" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  hospital: () => (
    <>
      <rect x={16} y={30} width={68} height={56} fill="#fff" stroke={INK} strokeWidth={3} />
      <rect x={40} y={64} width={20} height={22} fill="#DCEDEA" stroke={INK} strokeWidth={2} />
      <g className="anim-blink">
        <rect x={44} y={10} width={12} height={34} fill="#D7263D" />
        <rect x={33} y={21} width={34} height={12} fill="#D7263D" />
      </g>
    </>
  ),
}

export function ReplyPictogram({ id, size }: { id: ReplyId; size?: number }) {
  return <Svg size={size}>{replyArt[id]()}</Svg>
}

/* ---------- Interface icons ---------- */

export function CheckIcon({ size = 40 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M20 52 l20 20 40 -44" stroke="currentColor" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

export function CrossIcon({ size = 40 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M24 24 l52 52 M76 24 l-52 52" stroke="currentColor" strokeWidth={12} strokeLinecap="round" />
    </Svg>
  )
}

export function ArrowIcon({ size = 40, back = false }: { size?: number; back?: boolean }) {
  return (
    <Svg size={size}>
      <g transform={back ? 'rotate(180 50 50)' : undefined}>
        <path d="M18 50 h58 M54 26 l24 24 -24 24" stroke="currentColor" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Svg>
  )
}

export function CameraIcon({ size = 32 }: { size?: number }) {
  return (
    <Svg size={size}>
      <rect x={8} y={28} width={84} height={58} rx={12} fill="none" stroke="currentColor" strokeWidth={8} />
      <path d="M34 28 l8 -12 h16 l8 12" fill="none" stroke="currentColor" strokeWidth={8} strokeLinejoin="round" />
      <circle cx={50} cy={57} r={15} fill="none" stroke="currentColor" strokeWidth={8} />
    </Svg>
  )
}

export function EyeIcon({ size = 32 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M6 50 q44 -44 88 0 q-44 44 -88 0z" fill="none" stroke="currentColor" strokeWidth={8} strokeLinejoin="round" />
      <circle cx={50} cy={50} r={13} fill="currentColor" />
    </Svg>
  )
}

export function LockIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg size={size}>
      <rect x={18} y={44} width={64} height={48} rx={8} fill="currentColor" />
      <path d="M32 44 v-12 a18 18 0 0 1 36 0 v12" fill="none" stroke="currentColor" strokeWidth={10} />
    </Svg>
  )
}

export function FlipIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M78 40 a30 30 0 0 0 -56 -6 M22 60 a30 30 0 0 0 56 6" fill="none" stroke="currentColor" strokeWidth={9} strokeLinecap="round" />
      <path d="M20 18 v18 h18 M80 82 v-18 h-18" fill="none" stroke="currentColor" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

export function TurnIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg size={size}>
      <ellipse cx={50} cy={50} rx={40} ry={16} fill="none" stroke="currentColor" strokeWidth={8} />
      <path d="M78 26 l12 12 -16 6" fill="none" stroke="currentColor" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

/** A hand passing the phone, used on the hand-off screens. */
export function HandoffPictogram({ toDoctor }: { toDoctor: boolean }) {
  return (
    <Svg size={150}>
      {/* Patient (left) and doctor (right) */}
      <Face mood="neutral" cx={18} cy={40} r={14} />
      <Face mood="neutral" cx={82} cy={40} r={14} skin="#D9A27C" />
      <path d="M68 30 q14 -14 28 0" stroke="#0F5E59" strokeWidth={4} fill="none" />
      <path d="M6 96 q12 -40 24 0z" fill="#5B7DB1" />
      <path d="M70 96 q12 -40 24 0z" fill="#fff" stroke={INK} strokeWidth={2} />
      <g className={toDoctor ? 'anim-pass-right' : 'anim-pass-left'}>
        <rect x={42} y={40} width={16} height={28} rx={3} fill={INK} />
        <rect x={44.5} y={43} width={11} height={21} rx={1.5} fill="#DCEDEA" />
      </g>
    </Svg>
  )
}

/** Pointing hand used by the "watch me" demonstrations. */
export function PointerHand({ size = 64 }: { size?: number }) {
  return (
    <Svg size={size}>
      <path
        d="M38 8 q8 -4 12 4 v34 l4 -2 q8 -2 10 6 l4 -2 q8 -2 10 6 l3 -1 q8 -2 9 7 v18 q0 22 -24 26 h-14 q-14 0 -22 -14 l-14 -24 q-4 -8 4 -10 q6 -2 10 6 l4 6 v-56 q0 -4 4 -6z"
        fill="#fff"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
    </Svg>
  )
}
