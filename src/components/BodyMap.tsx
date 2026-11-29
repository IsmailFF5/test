import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { HEAD_PARTS, ZONES } from '../domain/catalog'
import { t } from '../domain/i18n'
import type { BodySide, BodyZoneId, Lang } from '../domain/types'
import { tap } from '../lib/haptics'
import { Icon, type IconName } from './Icon'
import { CheckIcon } from './lineIcons'

/**
 * Adult body outline with tappable zones. Front view faces the patient
 * (their right arm is on the viewer's left, like a person standing in
 * front of them). Tapping the head opens a panel to pick eyes, ears,
 * teeth/mouth, throat or the whole head.
 */

const IDLE = '#E7ECEA'
const LINE = '#8FA19D'
const ON = '#C8423B'

// Adult proportions on a 200 × 440 grid (head ≈ 1/7.5 of height).
const SHAPES = {
  head: 'M100 10c13 0 22 10 22 25 0 13-6 24-12 28-3 2-7 3-10 3s-7-1-10-3c-6-4-12-15-12-28 0-15 9-25 22-25z',
  neck: 'M91 62 L109 62 L111 82 Q100 88 89 82 Z',
  chest: 'M62 96 Q62 84 76 82 L90 80 Q100 86 110 80 L124 82 Q138 84 138 96 L135 156 L65 156 Z',
  upperBelly: 'M65 156 L135 156 L133 198 L67 198 Z',
  lowerBelly: 'M67 198 L133 198 Q139 222 137 244 Q100 254 63 244 Q61 222 67 198 Z',
  upperBack: 'M62 96 Q62 84 76 82 L90 80 Q100 86 110 80 L124 82 Q138 84 138 96 L134 176 L66 176 Z',
  lowerBack: 'M66 176 L134 176 Q139 214 137 244 Q100 254 63 244 Q61 214 66 176 Z',
  arm: 'M60 90 Q50 92 48 106 L40 180 L34 248 Q33 260 41 261 Q48 261 49 251 L56 184 L64 124 Z',
  leg: 'M63 244 Q82 253 98 251 L95 334 L91 422 Q90 432 81 432 Q72 432 72 422 L71 334 Q63 292 63 244 Z',
}
const MIRROR = 'translate(200 0) scale(-1 1)'

/** Face on the front view, hair on the back view: tells the sides apart without words. */
function HeadFeatures({ side, color = '#8FA19D' }: { side: BodySide; color?: string }) {
  return side === 'front' ? (
    <g fill={color} pointerEvents="none" aria-hidden>
      <ellipse cx={92} cy={34} rx={2.6} ry={3} />
      <ellipse cx={108} cy={34} rx={2.6} ry={3} />
      <path d="M94 49 q6 4 12 0" stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" />
    </g>
  ) : (
    <path d="M79 30 C79 14 90 10 100 10 C110 10 121 14 121 30 C116 22 108 19 100 19 C92 19 84 22 79 30Z" fill={color} opacity={0.6} pointerEvents="none" aria-hidden />
  )
}

/** Two small figures to switch between front and back. */
function SideSwitch({ side, setSide, lang }: { side: BodySide; setSide: (s: BodySide) => void; lang: Lang }) {
  return (
    <div className="absolute bottom-0 right-0 flex flex-col gap-2" role="radiogroup" aria-label={`${t('front', lang)} / ${t('backSide', lang)}`}>
      {(['front', 'back'] as BodySide[]).map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={side === s}
          aria-label={t(s === 'front' ? 'front' : 'backSide', lang)}
          onClick={() => {
            tap()
            setSide(s)
          }}
          className={`flex h-[72px] w-14 items-center justify-center rounded-xl bg-white shadow-card transition active:scale-95 ${
            side === s ? 'ring-[3px] ring-teal' : 'ring-1 ring-line opacity-70'
          }`}
        >
          <svg viewBox="60 4 80 170" width={36} height={64} aria-hidden>
            <path d={SHAPES.head} fill={IDLE} stroke={LINE} strokeWidth={3} />
            <path d={s === 'front' ? SHAPES.chest : SHAPES.upperBack} fill={IDLE} stroke={LINE} strokeWidth={3} />
            <HeadFeatures side={s} color="#1C2422" />
          </svg>
        </button>
      ))}
    </div>
  )
}

function Zone({
  id,
  d,
  on,
  onTap,
  lang,
  transform,
}: {
  id: BodyZoneId
  d: string
  on: boolean
  onTap: () => void
  lang: Lang
  transform?: string
}) {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onTap()
    }
  }
  return (
    <path
      d={d}
      transform={transform}
      role="button"
      tabIndex={0}
      data-demo={id}
      aria-pressed={on}
      aria-label={ZONES[id].label[lang]}
      onClick={onTap}
      onKeyDown={onKey}
      className={`zone cursor-pointer ${on ? 'zone-on' : ''}`}
      fill={on ? ON : IDLE}
      stroke={on ? '#8E2A25' : LINE}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  )
}

/** Shapes for one side of the body; `zone` renders each tappable part. */
function Figure({ side, zone }: { side: BodySide; zone: (id: BodyZoneId, d: string, transform?: string) => ReactNode }) {
  // Front: patient's right on the viewer's left. Back: patient's left on the viewer's left.
  const [nearArm, farArm, nearLeg, farLeg]: BodyZoneId[] =
    side === 'front' ? ['rightArm', 'leftArm', 'rightLeg', 'leftLeg'] : ['leftArm', 'rightArm', 'leftLeg', 'rightLeg']
  return (
    <>
      {zone('head', SHAPES.head)}
      {zone('throat', SHAPES.neck)}
      {side === 'front' ? (
        <>
          {zone('chest', SHAPES.chest)}
          {zone('upperBelly', SHAPES.upperBelly)}
          {zone('lowerBelly', SHAPES.lowerBelly)}
        </>
      ) : (
        <>
          {zone('upperBack', SHAPES.upperBack)}
          {zone('lowerBack', SHAPES.lowerBack)}
        </>
      )}
      {zone(nearArm, SHAPES.arm)}
      {zone(farArm, SHAPES.arm, MIRROR)}
      {zone(nearLeg, SHAPES.leg)}
      {zone(farLeg, SHAPES.leg, MIRROR)}
    </>
  )
}

interface Props {
  selected: BodyZoneId[]
  onToggle: (id: BodyZoneId) => void
  lang: Lang
}

export function BodyMap({ selected, onToggle, lang }: Props) {
  const [side, setSide] = useState<BodySide>('front')
  const [headOpen, setHeadOpen] = useState(false)
  const headOn = HEAD_PARTS.some((p) => selected.includes(p))

  return (
    <div className="relative flex w-full flex-col items-center">
      <svg viewBox="0 0 200 440" className="h-[50vh] max-h-[440px] w-auto touch-manipulation" aria-label={t(side === 'front' ? 'front' : 'backSide', lang)}>
        <Figure
          side={side}
          zone={(id, d, transform) => {
            if (id === 'head' || id === 'throat') {
              // Head and neck open the detail panel (eyes, ears, teeth, throat, head).
              return (
                <Zone key={id} id={id} d={d} transform={transform} on={id === 'head' ? headOn : selected.includes('throat')} lang={lang} onTap={() => { tap(); setHeadOpen(true) }} />
              )
            }
            return (
              <Zone key={id + side} id={id} d={d} transform={transform} on={selected.includes(id)} lang={lang} onTap={() => { tap(); onToggle(id) }} />
            )
          }}
        />
        <HeadFeatures side={side} color={headOn ? '#fff' : '#8FA19D'} />
      </svg>

      <SideSwitch side={side} setSide={setSide} lang={lang} />

      {headOpen && <HeadPanel selected={selected} onToggle={onToggle} lang={lang} onClose={() => setHeadOpen(false)} />}
    </div>
  )
}

const HEAD_TILES: { id: BodyZoneId; icon: IconName }[] = [
  { id: 'head', icon: 'headache' },
  { id: 'eyes', icon: 'eye' },
  { id: 'ears', icon: 'ear' },
  { id: 'teeth', icon: 'tooth' },
  { id: 'throat', icon: 'throat' },
]

function HeadPanel({ selected, onToggle, lang, onClose }: Props & { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-end bg-ink/40 animate-fadeIn" role="dialog" aria-label={t('helpHead', lang)} onClick={onClose}>
      <div className="rounded-t-3xl bg-paper px-5 pb-6 pt-5" onClick={(e) => e.stopPropagation()}>
        <p className="mb-4 text-center text-sm text-ink-soft">{t('helpHead', lang)}</p>
        <div className="grid grid-cols-3 gap-3">
          {HEAD_TILES.map(({ id, icon }) => {
            const on = selected.includes(id)
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                aria-label={ZONES[id].label[lang]}
                onClick={() => {
                  tap()
                  onToggle(id)
                }}
                className={`relative flex h-28 flex-col items-center justify-center gap-1 rounded-2xl bg-white shadow-card transition active:scale-95 ${
                  on ? 'text-alert ring-[3px] ring-alert' : 'text-ink ring-1 ring-line'
                }`}
              >
                <Icon name={icon} size={60} />
                <span className="text-xs text-ink-soft">{ZONES[id].label[lang]}</span>
                {on && <Badge />}
              </button>
            )
          })}
          <button
            type="button"
            onClick={onClose}
            aria-label="OK"
            className="flex h-28 items-center justify-center rounded-2xl bg-teal text-white shadow-card active:scale-95"
          >
            <CheckIcon size={44} />
          </button>
        </div>
      </div>
    </div>
  )
}

export function Badge() {
  return (
    <span className="absolute -right-1.5 -top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-teal text-white shadow" aria-hidden>
      <CheckIcon size={16} />
    </span>
  )
}

/** Small read-only body for summaries; `intensity` (0–1) scales the highlight. */
export function BodyThumb({
  zones,
  height = 120,
  side = 'front',
  intensity = 1,
}: {
  zones: BodyZoneId[]
  height?: number
  side?: BodySide
  intensity?: number
}) {
  const headOn = HEAD_PARTS.some((p) => zones.includes(p) && p !== 'throat')
  return (
    <svg viewBox="0 0 200 440" height={height} width={(height * 200) / 440} aria-hidden className="overflow-visible">
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={4 + intensity * 14} />
        </filter>
      </defs>
      <Figure
        side={side}
        zone={(id, d, transform) => {
          const on = id === 'head' ? headOn : zones.includes(id)
          return (
            <g key={id} transform={transform}>
              {on && intensity > 0 && <path d={d} fill={ON} opacity={0.25 + intensity * 0.6} filter="url(#glow)" />}
              <path d={d} fill={on ? ON : IDLE} fillOpacity={on ? 0.45 + intensity * 0.55 : 1} stroke={on ? '#8E2A25' : LINE} strokeWidth={2} />
            </g>
          )
        }}
      />
      <HeadFeatures side={side} color={headOn ? '#fff' : '#8FA19D'} />
    </svg>
  )
}
