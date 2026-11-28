import { useState, type KeyboardEvent } from 'react'
import { ZONES } from '../domain/catalog'
import type { BodySide, BodyZoneId, Lang } from '../domain/types'
import { CheckIcon, TurnIcon } from './pictograms'

/**
 * Tappable body. Front view: the figure faces the patient like a mirror
 * image of a person in front of them, so the patient's right is on the
 * viewer's left. Tapping the head opens a zoomed face for eyes, ears,
 * mouth and throat — precision without words.
 */

const SEL = '#EF7B2D'
const IDLE = '#DCEDEA'
const LINE = '#0F5E59'

const HEAD_PARTS: BodyZoneId[] = ['eyes', 'ears', 'teeth', 'throat']

const ARM = 'M56 92 q-16 4 -20 22 l-16 106 q-2 11 9 12 q10 1 12 -10 l17 -96z'
const LEG = 'M62 248 h36 l-5 138 q-1 9 -13 9 q-12 0 -13 -9z'
const mirror = 'translate(200 0) scale(-1 1)'

interface ZoneProps {
  id: BodyZoneId
  selected: boolean
  onToggle: (id: BodyZoneId) => void
  lang: Lang
  d?: string
  transform?: string
  children?: React.ReactNode
  highlight?: boolean
}

function Zone({ id, selected, onToggle, lang, d, transform, children, highlight }: ZoneProps) {
  const on = selected || highlight
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onToggle(id)
    }
  }
  return (
    <g
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={ZONES[id].label[lang]}
      onClick={() => onToggle(id)}
      onKeyDown={onKey}
      className={`zone cursor-pointer ${on ? 'zone-on' : ''}`}
      transform={transform}
    >
      {d ? <path d={d} fill={on ? SEL : IDLE} stroke={LINE} strokeWidth={3} strokeLinejoin="round" /> : children}
    </g>
  )
}

interface Props {
  selected: BodyZoneId[]
  onToggle: (id: BodyZoneId) => void
  lang: Lang
  /** Zone currently being held by the camera (shows a growing ring). */
  hover?: BodyZoneId | null
}

export function BodyMap({ selected, onToggle, lang, hover }: Props) {
  const [side, setSide] = useState<BodySide>('front')
  const [zoom, setZoom] = useState(false)
  const is = (id: BodyZoneId) => selected.includes(id)
  const z = (id: BodyZoneId) => ({ id, selected: is(id), onToggle, lang, highlight: hover === id })
  const headActive = is('head') || HEAD_PARTS.some(is) || HEAD_PARTS.includes(hover as BodyZoneId)

  // The head never toggles directly from the body: it opens the zoom view.
  const openHead = () => setZoom(true)

  return (
    <div className="relative flex w-full flex-col items-center">
      <svg viewBox="0 0 200 400" className="h-[52vh] max-h-[460px] w-auto touch-manipulation" aria-label="body map">
        {/* Head opens the zoom */}
        <g
          role="button"
          tabIndex={0}
          aria-label={ZONES.head.label[lang]}
          onClick={openHead}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && openHead()}
          className={`zone cursor-pointer ${headActive ? 'zone-on' : ''}`}
        >
          <circle cx={100} cy={44} r={30} fill={headActive ? SEL : IDLE} stroke={LINE} strokeWidth={3} />
          {side === 'front' && (
            <g fill={LINE} opacity={0.55}>
              <circle cx={90} cy={40} r={3} />
              <circle cx={110} cy={40} r={3} />
              <path d="M92 56 q8 5 16 0" stroke={LINE} strokeWidth={2.5} fill="none" />
            </g>
          )}
        </g>

        {side === 'front' ? (
          <>
            <Zone {...z('throat')} d="M88 72 h24 v18 h-24z" />
            <Zone {...z('chest')} d="M58 98 q0 -10 12 -10 h60 q12 0 12 10 v62 h-84z" />
            <Zone {...z('upperBelly')} d="M58 160 h84 v40 h-84z" />
            <Zone {...z('lowerBelly')} d="M58 200 h84 v30 q0 18 -18 18 h-48 q-18 0 -18 -18z" />
            {/* Front view: patient's right arm/leg appear on the viewer's left. */}
            <Zone {...z('rightArm')} d={ARM} />
            <Zone {...z('leftArm')} d={ARM} transform={mirror} />
            <Zone {...z('rightLeg')} d={LEG} />
            <Zone {...z('leftLeg')} d={LEG} transform={mirror} />
          </>
        ) : (
          <>
            <path d="M88 72 h24 v18 h-24z" fill={IDLE} stroke={LINE} strokeWidth={3} />
            <Zone {...z('upperBack')} d="M58 98 q0 -10 12 -10 h60 q12 0 12 10 v76 h-84z" />
            <Zone {...z('lowerBack')} d="M58 174 h84 v56 q0 18 -18 18 h-48 q-18 0 -18 -18z" />
            {/* Back view: patient's left is on the viewer's left. */}
            <Zone {...z('leftArm')} d={ARM} />
            <Zone {...z('rightArm')} d={ARM} transform={mirror} />
            <Zone {...z('leftLeg')} d={LEG} />
            <Zone {...z('rightLeg')} d={LEG} transform={mirror} />
          </>
        )}
      </svg>

      <button
        type="button"
        onClick={() => setSide((s) => (s === 'front' ? 'back' : 'front'))}
        aria-label={side === 'front' ? 'Show back' : 'Show front'}
        className="absolute bottom-2 right-0 flex h-16 w-16 items-center justify-center rounded-full bg-white text-teal shadow-md ring-2 ring-teal/20 active:scale-95"
      >
        <TurnIcon size={40} />
        <span className="absolute -top-1 -right-1 rounded-full bg-teal px-1.5 text-xs font-bold text-white" aria-hidden>
          {side === 'front' ? '↻' : '↺'}
        </span>
      </button>

      {zoom && <HeadZoom selected={selected} onToggle={onToggle} lang={lang} onClose={() => setZoom(false)} />}
    </div>
  )
}

/** Small read-only body used in summaries and demos. */
export function BodyThumb({ zones, size = 120, side = 'front' }: { zones: BodyZoneId[]; size?: number; side?: BodySide }) {
  const f = (id: BodyZoneId) => (zones.includes(id) ? SEL : IDLE)
  const head = zones.includes('head') || HEAD_PARTS.some((p) => zones.includes(p))
  return (
    <svg viewBox="0 0 200 400" height={size} width={size / 2} aria-hidden>
      <circle cx={100} cy={44} r={30} fill={head ? SEL : IDLE} stroke={LINE} strokeWidth={4} />
      {side === 'front' ? (
        <>
          <path d="M58 98 q0 -10 12 -10 h60 q12 0 12 10 v62 h-84z" fill={f('chest')} stroke={LINE} strokeWidth={4} />
          <path d="M58 160 h84 v40 h-84z" fill={f('upperBelly')} stroke={LINE} strokeWidth={4} />
          <path d="M58 200 h84 v30 q0 18 -18 18 h-48 q-18 0 -18 -18z" fill={f('lowerBelly')} stroke={LINE} strokeWidth={4} />
          <path d={ARM} fill={f('rightArm')} stroke={LINE} strokeWidth={4} />
          <path d={ARM} transform={mirror} fill={f('leftArm')} stroke={LINE} strokeWidth={4} />
          <path d={LEG} fill={f('rightLeg')} stroke={LINE} strokeWidth={4} />
          <path d={LEG} transform={mirror} fill={f('leftLeg')} stroke={LINE} strokeWidth={4} />
        </>
      ) : (
        <>
          <path d="M58 98 q0 -10 12 -10 h60 q12 0 12 10 v76 h-84z" fill={f('upperBack')} stroke={LINE} strokeWidth={4} />
          <path d="M58 174 h84 v56 q0 18 -18 18 h-48 q-18 0 -18 -18z" fill={f('lowerBack')} stroke={LINE} strokeWidth={4} />
          <path d={ARM} fill={f('leftArm')} stroke={LINE} strokeWidth={4} />
          <path d={ARM} transform={mirror} fill={f('rightArm')} stroke={LINE} strokeWidth={4} />
          <path d={LEG} fill={f('leftLeg')} stroke={LINE} strokeWidth={4} />
          <path d={LEG} transform={mirror} fill={f('rightLeg')} stroke={LINE} strokeWidth={4} />
        </>
      )}
    </svg>
  )
}

function HeadZoom({ selected, onToggle, lang, onClose }: Props & { onClose: () => void }) {
  const z = (id: BodyZoneId) => ({ id, selected: selected.includes(id), onToggle, lang })
  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-6 bg-cream/95 p-6 animate-fadeUp" role="dialog" aria-label={ZONES.head.label[lang]}>
      <svg viewBox="0 0 240 280" className="h-auto max-h-[60vh] w-full max-w-[340px] touch-manipulation">
        {/* Whole head / headache */}
        <Zone {...z('head')}>
          <path d="M120 10 c60 0 88 44 88 100 c0 64 -38 110 -88 110 c-50 0 -88 -46 -88 -110 c0 -56 28 -100 88 -100z" fill={selected.includes('head') ? SEL : IDLE} stroke={LINE} strokeWidth={4} />
        </Zone>
        <Zone {...z('ears')}>
          <g>
            {[20, 220].map((cx) => (
              <ellipse key={cx} cx={cx} cy={118} rx={18} ry={30} fill={selected.includes('ears') ? SEL : '#F3E3D3'} stroke={LINE} strokeWidth={4} />
            ))}
          </g>
        </Zone>
        <Zone {...z('eyes')}>
          <g>
            <rect x={60} y={84} width={120} height={44} rx={22} fill={selected.includes('eyes') ? SEL : 'transparent'} opacity={0.9} />
            {[90, 150].map((cx) => (
              <g key={cx}>
                <ellipse cx={cx} cy={106} rx={20} ry={13} fill="#fff" stroke={LINE} strokeWidth={4} />
                <circle cx={cx} cy={106} r={7} fill="#1B1F1E" />
              </g>
            ))}
          </g>
        </Zone>
        <Zone {...z('teeth')}>
          <g>
            <rect x={84} y={160} width={72} height={36} rx={18} fill={selected.includes('teeth') ? SEL : '#B5435A'} stroke={LINE} strokeWidth={4} />
            <path d="M92 164 h56 v10 h-56z" fill="#fff" />
            <path d="M104 164 v10 M116 164 v10 M128 164 v10 M140 164 v10" stroke="#ccc" strokeWidth={1.5} />
          </g>
        </Zone>
        <Zone {...z('throat')} d="M92 222 h56 v52 h-56z" />
      </svg>
      <button
        type="button"
        onClick={onClose}
        aria-label="Done"
        className="flex h-20 w-20 items-center justify-center rounded-full bg-teal text-white shadow-lg active:scale-95"
      >
        <CheckIcon size={44} />
      </button>
    </div>
  )
}
