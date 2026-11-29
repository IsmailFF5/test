import { useState, type Dispatch } from 'react'
import { BodyMap, BodyThumb } from '../components/BodyMap'
import { CameraSheet, HandButton } from '../components/CameraSheet'
import { Icon } from '../components/Icon'
import { SYMPTOM_ICONS } from '../components/symptomIcons'
import { CheckIcon, CrossIcon, MoonIcon, SunIcon } from '../components/lineIcons'
import { DemoHand } from '../components/DemoHand'
import { PatientBar, PickCard, StepShell } from '../components/ui'
import { useIdleCount } from '../lib/useIdle'
import {
  DURATION_DAYS,
  DURATIONS,
  durationFromFingers,
  PAIN,
  SYMPTOM_ORDER,
  SYMPTOMS,
} from '../domain/catalog'
import { canAdvance, type FlowAction, type FlowState } from '../domain/flow'
import { t } from '../domain/i18n'
import type { DurationId, Lang, PainLevel } from '../domain/types'
import { tap } from '../lib/haptics'
import type { ReadValue } from '../vision/useHandReader'

interface Props {
  state: FlowState
  dispatch: Dispatch<FlowAction>
  lang: Lang
}

const nav = ({ state, dispatch, lang }: Props) => ({
  step: state.step,
  lang,
  canNext: canAdvance(state),
  onNext: () => dispatch({ type: 'next' }),
  onBack: () => dispatch({ type: 'back' }),
})

const backZones = (zones: string[]) => zones.some((z) => z === 'upperBack' || z === 'lowerBack')

/* ---------- 1. Where does it hurt? ---------- */

export function WhereStep(p: Props) {
  const { state, dispatch, lang } = p
  return (
    <StepShell {...nav(p)} icon={<Icon name="hand-symptom" size={44} />} help={t('helpWhere', lang)} demo={['lowerBelly', 'chest']}>
      <BodyMap selected={state.consultation.zones} onToggle={(zone) => dispatch({ type: 'toggleZone', zone })} lang={lang} />
    </StepShell>
  )
}

/* ---------- 2. How much does it hurt? ---------- */

const LEVELS: PainLevel[] = [5, 4, 3, 2, 1]

/** Small pips that match the number of fingers to show for each level. */
const Pips = ({ n, className = '' }: { n: number; className?: string }) => (
  <span className={`flex gap-[3px] ${className}`} aria-hidden>
    {Array.from({ length: n }, (_, i) => (
      <span key={i} className="h-3.5 w-1.5 rounded-full bg-current" />
    ))}
  </span>
)

export function PainStep(p: Props) {
  const { state, dispatch, lang } = p
  const [cam, setCam] = useState(false)
  const c = state.consultation
  const pain = c.pain
  return (
    <StepShell
      {...nav(p)}
      icon={<Icon name="pain" size={42} />}
      help={t('helpPain', lang)}
      demo={['pain-1', 'pain-3', 'pain-5']}
      footerExtra={
        <div className="mb-3 flex justify-center">
          <HandButton lang={lang} onClick={() => setCam(true)} />
        </div>
      }
    >
      <div className="flex w-full max-w-sm items-center gap-4">
        {/* The patient's own pain zone glows stronger as the level rises. */}
        <div className="flex w-[40%] justify-center gap-1">
          {!backZones(c.zones) || c.zones.some((z) => z !== 'upperBack' && z !== 'lowerBack') ? (
            <BodyThumb zones={c.zones} height={250} intensity={pain ? pain / 5 : 0.15} />
          ) : null}
          {backZones(c.zones) && <BodyThumb zones={c.zones} height={250} side="back" intensity={pain ? pain / 5 : 0.15} />}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          {LEVELS.map((l) => {
            const on = pain === l
            return (
              <button
                key={l}
                type="button"
                data-demo={`pain-${l}`}
                aria-pressed={on}
                aria-label={`${l}/5 · ${PAIN[l][lang]}`}
                onClick={() => {
                  tap()
                  dispatch({ type: 'setPain', pain: l })
                }}
                className={`relative flex h-14 items-center gap-3 rounded-xl bg-white px-3 shadow-card transition active:scale-[.98] ${
                  on ? 'ring-[3px] ring-ink' : 'ring-1 ring-line'
                }`}
              >
                <span className={`h-6 rounded-full bg-pain-${l}`} style={{ width: `${20 + l * 14}%` }} />
                <Pips n={l} className="ml-auto text-ink-soft" />
              </button>
            )
          })}
        </div>
      </div>
      {cam && (
        <CameraSheet
          mode="fingers"
          lang={lang}
          onClose={() => setCam(false)}
          onResult={(v: ReadValue) => {
            if (typeof v === 'number') dispatch({ type: 'setPain', pain: Math.min(5, Math.max(1, v)) as PainLevel })
            setCam(false)
          }}
        />
      )}
    </StepShell>
  )
}

/* ---------- 3. Since when? ---------- */

/** Seven days, oldest on the left, today on the right. Tapping a day = "since that day". */
const STRIP: { days: number; id: DurationId }[] = [
  { days: 7, id: 'week' },
  { days: 6, id: 'd5' },
  { days: 5, id: 'd5' },
  { days: 4, id: 'd5' },
  { days: 3, id: 'd3' },
  { days: 2, id: 'd2' },
  { days: 1, id: 'today' },
]

export function DayCell({ filled, start, today, size = 'lg' }: { filled: boolean; start?: boolean; today?: boolean; size?: 'lg' | 'sm' }) {
  const lg = size === 'lg'
  return (
    <span
      className={`flex flex-col items-center justify-center rounded-lg ${lg ? 'h-20 gap-1' : 'h-8 w-5 gap-0'} ${
        filled ? (start ? 'bg-teal text-white' : 'bg-teal-light text-teal') : 'bg-white text-ink-soft/60'
      } ${today && lg ? 'ring-2 ring-ink' : ''}`}
    >
      <SunIcon size={lg ? 20 : 10} />
      <MoonIcon size={lg ? 16 : 8} />
    </span>
  )
}

export function DurationStep(p: Props) {
  const { state, dispatch, lang } = p
  const [cam, setCam] = useState(false)
  const duration = state.consultation.duration
  const filled = duration ? DURATION_DAYS[duration] : 0
  // For 4–6 days the strip fills from the day that was tapped.
  const [tapped, setTapped] = useState<number | null>(null)
  const fill = duration === 'd5' && tapped ? tapped : filled

  return (
    <StepShell
      {...nav(p)}
      icon={<Icon name="calendar" size={42} />}
      help={t('helpDuration', lang)}
      demo={['day-3']}
      footerExtra={
        <div className="mb-3 flex justify-center">
          <HandButton lang={lang} onClick={() => setCam(true)} />
        </div>
      }
    >
      <div className="flex w-full max-w-sm flex-col gap-4">
        <div className="grid grid-cols-7 gap-1.5 rounded-2xl bg-white p-2 shadow-card ring-1 ring-line">
          {STRIP.map(({ days, id }) => (
            <button
              key={days}
              type="button"
              data-demo={`day-${days}`}
              aria-label={DURATIONS[id][lang]}
              aria-pressed={duration === id && fill === days}
              onClick={() => {
                tap()
                setTapped(days)
                dispatch({ type: 'setDuration', duration: id })
              }}
              className="relative active:scale-95"
            >
              <DayCell filled={days <= fill} start={days === Math.min(fill, 7)} today={days === 1} />
            </button>
          ))}
        </div>
        <div className="flex justify-end pr-2 text-ink-soft" aria-hidden>
          <span className="h-0 w-0 border-x-8 border-b-[10px] border-x-transparent border-b-ink" />
        </div>

        <PickCard
          selected={duration === 'month'}
          label={DURATIONS.month[lang]}
          onClick={() => {
            setTapped(null)
            dispatch({ type: 'setDuration', duration: 'month' })
          }}
          className="h-20 !flex-row gap-3"
          showLabel={false}
        >
          <span className="grid grid-cols-6 gap-0.5" aria-hidden>
            {Array.from({ length: 18 }, (_, i) => (
              <span key={i} className={`h-3 w-3 rounded-[3px] ${duration === 'month' ? 'bg-teal' : 'bg-line'}`} />
            ))}
          </span>
          <Icon name="calendar" size={40} />
          <span className="text-sm text-ink-soft">{DURATIONS.month[lang]}</span>
        </PickCard>
      </div>
      {cam && (
        <CameraSheet
          mode="fingers"
          lang={lang}
          onClose={() => setCam(false)}
          onResult={(v) => {
            if (typeof v === 'number') {
              setTapped(Math.min(v, 6))
              dispatch({ type: 'setDuration', duration: durationFromFingers(v) })
            }
            setCam(false)
          }}
        />
      )}
    </StepShell>
  )
}

/* ---------- 4. Anything else? ---------- */

export function SymptomsStep(p: Props) {
  const { state, dispatch, lang } = p
  const symptoms = state.consultation.symptoms
  return (
    <StepShell {...nav(p)} icon={<Icon name="fever" size={42} />} help={t('helpSymptoms', lang)} demo={['sym-cough', 'sym-fever']} answered={symptoms.length > 0}>
      <div className="grid w-full max-w-sm grid-cols-3 gap-2.5">
        {SYMPTOM_ORDER.map((s) => (
          <PickCard
            key={s}
            selected={symptoms.includes(s)}
            label={SYMPTOMS[s][lang]}
            demoId={`sym-${s}`}
            onClick={() => dispatch({ type: 'toggleSymptom', symptom: s })}
            className="h-[118px]"
          >
            <Icon name={SYMPTOM_ICONS[s]} size={60} />
          </PickCard>
        ))}
      </div>
    </StepShell>
  )
}

/* ---------- 5. Is this right? ---------- */

export function ConfirmStep({ state, dispatch, lang }: Props) {
  const [cam, setCam] = useState(false)
  const idle = useIdleCount(6000, 'confirm')
  const c = state.consultation
  const yes = () => {
    tap()
    dispatch({ type: 'confirm', at: Date.now() })
  }
  const no = () => {
    tap()
    dispatch({ type: 'goTo', step: 'where' })
  }
  const showFront = !backZones(c.zones) || c.zones.some((z) => z !== 'upperBack' && z !== 'lowerBack')
  return (
    <section className="flex min-h-[100dvh] flex-col bg-paper px-4 pb-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <DemoHand targets={['confirm-yes']} playKey={idle} />
      <PatientBar step="confirm" lang={lang} />
      <div className="mt-4 rounded-2xl bg-white p-3 text-[13px] leading-snug text-ink-soft shadow-card ring-1 ring-line">{t('helpConfirm', lang)}</div>

      <main className="flex flex-1 flex-col items-center justify-center gap-4 py-4">
        <div className="flex w-full max-w-sm items-center gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line animate-fadeIn">
          <div className="flex gap-1">
            {showFront && <BodyThumb zones={c.zones} height={170} intensity={(c.pain ?? 3) / 5} />}
            {backZones(c.zones) && <BodyThumb zones={c.zones} height={170} side="back" intensity={(c.pain ?? 3) / 5} />}
          </div>
          <div className="flex flex-1 flex-col gap-4">
            {c.pain && (
              <div className="flex items-center gap-2" aria-label={`${c.pain}/5`}>
                <span className={`h-5 rounded-full bg-pain-${c.pain}`} style={{ width: `${20 + c.pain * 14}%` }} />
                <Pips n={c.pain} className="text-ink-soft" />
              </div>
            )}
            {c.duration && (
              <div className="flex gap-0.5" aria-label={DURATIONS[c.duration][lang]}>
                {c.duration === 'month' ? (
                  <Icon name="calendar" size={34} />
                ) : (
                  Array.from({ length: 7 }, (_, i) => <DayCell key={i} size="sm" filled={7 - i <= DURATION_DAYS[c.duration!]} />)
                )}
              </div>
            )}
          </div>
        </div>
        {c.symptoms.length > 0 && (
          <div className="flex max-w-sm flex-wrap justify-center gap-2">
            {c.symptoms.map((s) => (
              <span key={s} className="rounded-xl bg-white p-1.5 shadow-card ring-1 ring-line" aria-label={SYMPTOMS[s][lang]}>
                <Icon name={SYMPTOM_ICONS[s]} size={44} />
              </span>
            ))}
          </div>
        )}
      </main>

      <div className="mb-3 flex justify-center">
        <HandButton lang={lang} thumbs onClick={() => setCam(true)} />
      </div>
      <footer className="flex gap-3 pb-[env(safe-area-inset-bottom)]">
        <button type="button" onClick={no} aria-label={t('no', lang)} className="flex h-20 flex-1 items-center justify-center rounded-2xl bg-white text-alert shadow-card ring-2 ring-alert/40 active:scale-95">
          <CrossIcon size={44} />
        </button>
        <button type="button" data-demo="confirm-yes" onClick={yes} aria-label={t('yes', lang)} className="flex h-20 flex-[1.5] items-center justify-center rounded-2xl bg-teal text-white shadow-card active:scale-95">
          <CheckIcon size={50} />
        </button>
      </footer>
      {cam && (
        <CameraSheet
          mode="thumbs"
          lang={lang}
          onClose={() => setCam(false)}
          onResult={(v) => {
            setCam(false)
            if (v === 'up') yes()
            else if (v === 'down') no()
          }}
        />
      )}
    </section>
  )
}
