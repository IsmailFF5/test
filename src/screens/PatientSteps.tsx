import { useCallback, useState, type Dispatch } from 'react'
import { BodyMap, BodyThumb } from '../components/BodyMap'
import { CameraPanel } from '../components/CameraPanel'
import {
  CheckIcon,
  CrossIcon,
  DurationPictogram,
  PainFace,
  PointerHand,
  Sun,
  SymptomPictogram,
} from '../components/pictograms'
import { PAIN_COLORS } from '../components/colors'
import { PickCard, Progress, Question, StepShell } from '../components/ui'
import { tap } from '../lib/haptics'
import { WatchMe } from '../components/WatchMe'
import { DURATION_ORDER, DURATIONS, PAIN, SYMPTOM_ORDER, SYMPTOMS } from '../domain/catalog'
import { canAdvance, type FlowAction, type FlowState } from '../domain/flow'
import type { BodyZoneId, DurationId, Lang, PainLevel } from '../domain/types'

interface Props {
  state: FlowState
  dispatch: Dispatch<FlowAction>
  lang: Lang
}

const nav = (state: FlowState, dispatch: Dispatch<FlowAction>) => ({
  step: state.step,
  canNext: canAdvance(state),
  onNext: () => dispatch({ type: 'next' }),
  onBack: () => dispatch({ type: 'back' }),
})

/* ---------- 1. Where does it hurt? ---------- */

export function WhereStep({ state, dispatch, lang }: Props) {
  const [cam, setCam] = useState(false)
  const [hover, setHover] = useState<BodyZoneId | null>(null)
  const zones = state.consultation.zones
  const onZone = useCallback(
    (zone: BodyZoneId) => {
      if (!zones.includes(zone)) dispatch({ type: 'toggleZone', zone })
    },
    [zones, dispatch],
  )
  return (
    <StepShell
      {...nav(state, dispatch)}
      question={
        <Question>
          <div className="relative">
            <BodyThumb zones={['lowerBelly']} size={64} />
            <span className="absolute -right-4 top-6 animate-[bob_1.6s_ease-in-out_infinite]">
              <PointerHand size={30} />
            </span>
          </div>
        </Question>
      }
      helper={
        <WatchMe
          id="where"
          target={{ x: 50, y: 55 }}
          scene={<BodyThumb zones={['lowerBelly']} size={200} />}
        />
      }
    >
      <div className="relative flex w-full max-w-sm items-start justify-center">
        <BodyMap
          selected={zones}
          onToggle={(zone) => {
            tap()
            dispatch({ type: 'toggleZone', zone })
          }}
          lang={lang}
          hover={hover}
        />
      </div>
      <div className="mt-2">
        <CameraPanel mode="touch" on={cam} onToggle={() => setCam((c) => !c)} onZone={onZone} onHover={setHover} />
      </div>
    </StepShell>
  )
}

/* ---------- 2. How much does it hurt? ---------- */

const LEVELS: PainLevel[] = [1, 2, 3, 4, 5]

export function PainStep({ state, dispatch, lang }: Props) {
  const [cam, setCam] = useState(false)
  const pain = state.consultation.pain
  return (
    <StepShell
      {...nav(state, dispatch)}
      question={
        <Question>
          <PainFace level={3} size={56} />
        </Question>
      }
      helper={
        <WatchMe
          id="pain"
          target={{ x: 68, y: 50 }}
          scene={
            <div className="flex gap-1.5">
              {LEVELS.map((l) => (
                <PainFace key={l} level={l} size={44} />
              ))}
            </div>
          }
        />
      }
    >
      <div className="flex w-full max-w-md items-end justify-between gap-1.5">
        {LEVELS.map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={pain === l}
            aria-label={`${l}/5 · ${PAIN[l][lang]}`}
            onClick={() => {
              tap()
              dispatch({ type: 'setPain', pain: l })
            }}
            className={`flex flex-1 flex-col items-center gap-2 rounded-3xl p-1.5 transition active:scale-95 ${
              pain === l ? 'bg-white shadow-lg ring-4 ring-teal animate-pop' : pain ? 'opacity-45' : ''
            }`}
          >
            <PainFace level={l} size={pain === l ? 68 : 58} />
            {/* Bars grow with intensity: magnitude is visible without numbers */}
            <span className="w-4/5 rounded-full" style={{ height: 14 + l * 16, background: PAIN_COLORS[l] }} />
            {/* Fingers, matching the camera gesture */}
            <span className="flex gap-0.5" aria-hidden>
              {Array.from({ length: l }, (_, i) => (
                <span key={i} className="h-3 w-1.5 rounded-full bg-ink/60" />
              ))}
            </span>
          </button>
        ))}
      </div>
      <div className="mt-6">
        <CameraPanel
          mode="fingers"
          on={cam}
          onToggle={() => setCam((c) => !c)}
          onNumber={(n) => dispatch({ type: 'setPain', pain: Math.min(5, Math.max(1, n)) as PainLevel })}
        />
      </div>
    </StepShell>
  )
}

/* ---------- 3. Since when? ---------- */

const fingersToDuration = (n: number): DurationId => (n <= 1 ? 'd1' : n === 2 ? 'd2' : 'd3')

export function DurationStep({ state, dispatch, lang }: Props) {
  const [cam, setCam] = useState(false)
  const duration = state.consultation.duration
  return (
    <StepShell
      {...nav(state, dispatch)}
      question={
        <Question>
          <Sun size={40} />
          <Sun size={40} />
        </Question>
      }
      helper={
        <WatchMe
          id="duration"
          target={{ x: 50, y: 50 }}
          scene={
            <div className="rounded-3xl bg-white p-4 shadow ring-1 ring-teal/15">
              <DurationPictogram id="d3" />
            </div>
          }
        />
      }
    >
      <div className="grid w-full max-w-sm grid-cols-2 gap-4">
        {DURATION_ORDER.map((d) => (
          <PickCard
            key={d}
            selected={duration === d}
            label={DURATIONS[d][lang]}
            onClick={() => dispatch({ type: 'setDuration', duration: d })}
            className={`h-28 ${d === 'week' || d === 'month' ? 'bg-night/5' : ''}`}
          >
            <DurationPictogram id={d} />
          </PickCard>
        ))}
      </div>
      <div className="mt-5">
        <CameraPanel
          mode="fingers"
          on={cam}
          onToggle={() => setCam((c) => !c)}
          onNumber={(n) => dispatch({ type: 'setDuration', duration: fingersToDuration(n) })}
        />
      </div>
    </StepShell>
  )
}

/* ---------- 4. Anything else? ---------- */

export function SymptomsStep({ state, dispatch, lang }: Props) {
  const symptoms = state.consultation.symptoms
  return (
    <StepShell
      {...nav(state, dispatch)}
      question={
        <Question>
          <SymptomPictogram id="fever" size={52} />
          <SymptomPictogram id="cough" size={52} />
        </Question>
      }
      helper={
        <WatchMe
          id="symptoms"
          target={{ x: 50, y: 50 }}
          scene={
            <div className="rounded-3xl bg-white p-3 shadow ring-1 ring-teal/15">
              <SymptomPictogram id="cough" size={110} />
            </div>
          }
        />
      }
    >
      <div className="grid w-full max-w-sm grid-cols-2 gap-3">
        {SYMPTOM_ORDER.map((s) => (
          <PickCard
            key={s}
            selected={symptoms.includes(s)}
            label={SYMPTOMS[s][lang]}
            onClick={() => dispatch({ type: 'toggleSymptom', symptom: s })}
            className="h-32"
          >
            <SymptomPictogram id={s} size={92} />
          </PickCard>
        ))}
      </div>
    </StepShell>
  )
}

/* ---------- 5. Is this right? ---------- */

export function ConfirmStep({ state, dispatch }: Props) {
  const c = state.consultation
  const back = c.zones.some((z) => z === 'upperBack' || z === 'lowerBack')
  const front = c.zones.some((z) => z !== 'upperBack' && z !== 'lowerBack')
  // The recap replays the patient's answers one by one, like a short film.
  const item = (i: number) => ({ className: 'animate-fadeUp', style: { animationDelay: `${i * 350}ms` } })
  return (
    <section className="flex min-h-[100dvh] flex-col px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="flex items-center justify-between">
        <Progress step="confirm" />
        <WatchMe
          id="confirm"
          target={{ x: 50, y: 50 }}
          scene={
            <span className="flex h-28 w-28 items-center justify-center rounded-full bg-pain-1 text-white">
              <CheckIcon size={64} />
            </span>
          }
        />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-5 py-6">
        <div className="flex flex-wrap items-center justify-center gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-teal/10">
          <div {...item(0)} className="flex animate-fadeUp gap-1">
            {(front || !back) && <BodyThumb zones={c.zones} size={150} />}
            {back && <BodyThumb zones={c.zones} size={150} side="back" />}
          </div>
          {c.pain && (
            <div {...item(1)}>
              <PainFace level={c.pain} size={84} />
            </div>
          )}
          {c.duration && (
            <div {...item(2)}>
              <DurationPictogram id={c.duration} />
            </div>
          )}
        </div>
        {c.symptoms.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2">
            {c.symptoms.map((s, i) => (
              <div key={s} {...item(3 + i)} className="animate-fadeUp rounded-2xl bg-white p-1 shadow-sm">
                <SymptomPictogram id={s} size={64} />
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="flex gap-4 pb-[env(safe-area-inset-bottom)]">
        <button
          type="button"
          aria-label="No, change my answers"
          onClick={() => {
            tap()
            dispatch({ type: 'goTo', step: 'where' })
          }}
          className="flex h-24 flex-1 items-center justify-center rounded-3xl bg-pain-5 text-white shadow-lg active:scale-95"
        >
          <CrossIcon size={52} />
        </button>
        <button
          type="button"
          aria-label="Yes, this is right"
          onClick={() => {
            tap()
            dispatch({ type: 'confirm', at: Date.now() })
          }}
          className="ready-glow flex h-24 flex-[1.4] items-center justify-center rounded-3xl bg-pain-1 text-white shadow-lg active:scale-95"
        >
          <CheckIcon size={60} />
        </button>
      </footer>
    </section>
  )
}
