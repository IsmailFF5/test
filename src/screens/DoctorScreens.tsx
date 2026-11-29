import { useState, type Dispatch, type ReactNode } from 'react'
import { BodyThumb } from '../components/BodyMap'
import { Icon } from '../components/Icon'
import {
  ArrowLeft,
  ArrowRight,
  CheckIcon,
  CopyIcon,
  CrossIcon,
  DoseTimeIcon,
  FlipIcon,
  GlassIcon,
  MedicineShape,
  MinusIcon,
  PlusIcon,
  PrintIcon,
  TrashIcon,
} from '../components/lineIcons'
import { Amount, FoodTimingVisual } from '../components/Medicine'
import {
  ADVICE,
  ADVICE_ORDER,
  COLOR_ORDER,
  COLORS,
  DOSE_ORDER,
  DOSE_TIMES,
  FOOD,
  FOOD_ORDER,
  FORM_ORDER,
  FORMS,
} from '../domain/catalog'
import { hasReply, type FlowAction, type FlowState } from '../domain/flow'
import { t } from '../domain/i18n'
import { summaryLines, summaryText } from '../domain/summary'
import type { AdviceId, Lang, Medicine } from '../domain/types'
import { tap } from '../lib/haptics'
import { SYMPTOM_ICONS } from '../components/symptomIcons'
import { DayCell } from './PatientSteps'

interface Props {
  state: FlowState
  dispatch: Dispatch<FlowAction>
  lang: Lang
  setLang: (l: Lang) => void
  flipped: boolean
  setFlipped: (f: boolean) => void
}

/* ---------- Hand-off between patient and doctor ---------- */

export function Handoff({ toDoctor, lang, onOpen }: { toDoctor: boolean; lang: Lang; onOpen: () => void }) {
  // The phone travels along a dashed arc, with an arrow pointing at who receives it.
  const arc = 'M60 92 Q170 -10 280 92'
  return (
    <section className={`flex min-h-[100dvh] flex-col items-center justify-center gap-6 p-5 animate-fadeIn ${toDoctor ? 'bg-clinic' : 'bg-paper'}`}>
      <div className="relative w-full max-w-sm" aria-hidden>
        <svg viewBox="0 0 340 120" className="absolute inset-x-0 top-0 w-full overflow-visible">
          <path d={arc} fill="none" stroke={toDoctor ? '#1F5E99' : '#0F5E59'} strokeWidth={4} strokeDasharray="10 9" strokeLinecap="round" className={toDoctor ? 'dash-flow' : 'dash-flow-reverse'} />
          {/* Arrowhead at the receiver's end */}
          {toDoctor ? (
            <path d="M266 70 L282 94 L254 92" fill="none" stroke="#1F5E99" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <path d="M74 70 L58 94 L86 92" fill="none" stroke="#0F5E59" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          )}
        </svg>
        <span className={`absolute left-1/2 top-0 z-10 -ml-9 flex h-[72px] w-[72px] items-center justify-center rounded-2xl bg-white text-ink shadow-lg ring-2 ${toDoctor ? 'ring-clinic-accent phone-to-right' : 'ring-teal phone-to-left'}`}>
          <Icon name="mobile" size={52} />
        </span>
        <div className="flex items-end justify-between pt-24">
          <figure className={`flex flex-col items-center gap-2 transition ${!toDoctor ? 'scale-105' : 'opacity-80'}`}>
            <span className={`flex h-32 w-32 items-center justify-center rounded-full bg-white text-ink shadow-card ${!toDoctor ? 'ring-4 ring-teal' : 'ring-1 ring-line'}`}>
              <Icon name="patient" size={84} />
            </span>
            <figcaption className="text-base font-bold">{t('patient', lang)}</figcaption>
          </figure>
          <figure className={`flex flex-col items-center gap-2 text-clinic-ink transition ${toDoctor ? 'scale-105' : 'opacity-80'}`}>
            <span className={`flex h-32 w-32 items-center justify-center rounded-full bg-white shadow-card ${toDoctor ? 'ring-4 ring-clinic-accent' : 'ring-1 ring-clinic-line'}`}>
              <Icon name="doctor" size={84} />
            </span>
            <figcaption className="text-base font-bold">{t('doctor', lang)}</figcaption>
          </figure>
        </div>
      </div>
      <p className="mt-2 text-center text-xl font-bold text-ink">{t(toDoctor ? 'toDoctor' : 'toPatient', lang)}</p>
      <button
        type="button"
        onClick={() => {
          tap()
          onOpen()
        }}
        className={`flex h-16 items-center gap-3 rounded-2xl px-10 text-lg font-bold text-white shadow-card active:scale-95 ${toDoctor ? 'bg-clinic-accent' : 'bg-teal'}`}
      >
        {t('open', lang)} <ArrowRight size={26} />
      </button>
    </section>
  )
}

/* ---------- Doctor mode ---------- */

function LangSwitch({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const opts: [Lang, string][] = [
    ['en', 'EN'],
    ['fr', 'FR'],
    ['ar', 'ع'],
  ]
  return (
    <div className="flex rounded-full bg-white/15 p-0.5" role="radiogroup" aria-label="Language">
      {opts.map(([l, label]) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={lang === l}
          onClick={() => setLang(l)}
          className={`h-9 min-w-9 rounded-full px-2.5 text-sm font-bold ${lang === l ? 'bg-white text-clinic-ink' : 'text-white'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function DoctorBar({ lang, setLang, flipped, setFlipped }: Omit<Props, 'state' | 'dispatch'>) {
  return (
    <header className="sticky top-0 z-10 flex items-center gap-2 bg-clinic-ink px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-white print:hidden">
      <span className="flex items-center gap-2 font-bold">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-clinic-ink">
          <Icon name="stethoscope" size={24} />
        </span>
        {t('doctor', lang)}
      </span>
      <span className="flex-1" />
      <LangSwitch lang={lang} setLang={setLang} />
      <button
        type="button"
        aria-label={t('flip', lang)}
        title={t('flip', lang)}
        onClick={() => setFlipped(!flipped)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 active:scale-95"
      >
        <FlipIcon size={20} />
      </button>
    </header>
  )
}

function Card({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-clinic-line animate-fadeIn">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-clinic-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

/** Segmented choice used throughout the prescription editor. */
function Choice<T extends string | number>({
  options,
  value,
  onChange,
  render,
  label,
  multi,
}: {
  options: T[]
  value: T | T[]
  onChange: (v: T) => void
  render: (v: T) => ReactNode
  label: (v: T) => string
  multi?: boolean
}) {
  const isOn = (o: T) => (multi ? (value as T[]).includes(o) : value === o)
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={String(o)}
          type="button"
          aria-pressed={isOn(o)}
          aria-label={label(o)}
          title={label(o)}
          onClick={() => onChange(o)}
          className={`flex h-11 min-w-11 items-center justify-center gap-1 rounded-xl px-2 text-sm font-bold transition ${
            isOn(o) ? 'bg-clinic-accent/10 text-clinic-accent ring-2 ring-clinic-accent' : 'bg-clinic text-clinic-ink ring-1 ring-clinic-line'
          }`}
        >
          {render(o)}
        </button>
      ))}
    </div>
  )
}

function Stepper({ value, onChange, suffix }: { value: number; onChange: (n: number) => void; suffix: string }) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" aria-label="−" onClick={() => onChange(value - 1)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-clinic ring-1 ring-clinic-line">
        <MinusIcon size={18} />
      </button>
      <span className="min-w-16 text-center font-bold tabular-nums" aria-live="polite">
        {value} {suffix}
      </span>
      <button type="button" aria-label="+" onClick={() => onChange(value + 1)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-clinic ring-1 ring-clinic-line">
        <PlusIcon size={18} />
      </button>
    </div>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[72px_1fr] items-center gap-2 border-t border-clinic-line py-2 first:border-t-0">
      <span className="text-xs font-bold uppercase tracking-wide text-clinic-ink/60">{label}</span>
      {children}
    </div>
  )
}

function MedicineEditor({ m, index, lang, dispatch }: { m: Medicine; index: number; lang: Lang; dispatch: Dispatch<FlowAction> }) {
  const set = (patch: Partial<Medicine>) => dispatch({ type: 'updateMedicine', id: m.id, patch })
  const amounts = FORMS[m.form].amounts
  return (
    <div className="rounded-xl bg-clinic/60 p-3 ring-1 ring-clinic-line">
      <div className="mb-1 flex items-center gap-2">
        <MedicineShape form={m.form} color={m.color} size={30} />
        <span className="font-bold text-clinic-ink">
          {index + 1}. {FORMS[m.form].label[lang]}
        </span>
        <span className="flex-1" />
        <button type="button" onClick={() => dispatch({ type: 'removeMedicine', id: m.id })} aria-label={t('remove', lang)} className="flex h-9 w-9 items-center justify-center rounded-lg text-alert">
          <TrashIcon size={20} />
        </button>
      </div>
      <Row label={t('form', lang)}>
        <Choice
          options={FORM_ORDER}
          value={m.form}
          label={(f) => FORMS[f].label[lang]}
          render={(f) => <MedicineShape form={f} color={m.color} size={26} />}
          onChange={(form) => set({ form, amount: FORMS[form].amounts.includes(m.amount) ? m.amount : FORMS[form].amounts[1] ?? 1 })}
        />
      </Row>
      <Row label={t('color', lang).split(' (')[0]}>
        <Choice
          options={COLOR_ORDER}
          value={m.color}
          label={(c) => COLORS[c].label[lang]}
          render={(c) => <span className="h-6 w-6 rounded-full ring-1 ring-ink/30" style={{ background: COLORS[c].hex }} />}
          onChange={(color) => set({ color })}
        />
      </Row>
      <Row label={t('perDose', lang)}>
        <Choice options={amounts} value={m.amount} label={(a) => String(a)} render={(a) => (a === 0.5 ? '½' : a)} onChange={(amount) => set({ amount })} />
      </Row>
      <Row label={t('when', lang)}>
        <Choice
          multi
          options={DOSE_ORDER}
          value={m.times}
          label={(x) => DOSE_TIMES[x][lang]}
          render={(x) => <DoseTimeIcon time={x} size={24} />}
          onChange={(x) => set({ times: m.times.includes(x) ? m.times.filter((y) => y !== x) : [...m.times, x] })}
        />
      </Row>
      <Row label={t('food', lang)}>
        <Choice
          options={FOOD_ORDER}
          value={m.food}
          label={(f) => FOOD[f][lang]}
          render={(f) => <span className="text-xs">{FOOD[f][lang]}</span>}
          onChange={(food) => set({ food })}
        />
      </Row>
      <Row label={t('duration', lang)}>
        <Stepper value={m.days} onChange={(days) => set({ days })} suffix={t('days', lang)} />
      </Row>
    </div>
  )
}

const ADVICE_ICON: Record<AdviceId, ReactNode> = {
  water: <GlassIcon size={30} />,
  rest: <Icon name="bed" size={34} />,
  comeBack: <Icon name="calendar" size={30} />,
  hospital: <Icon name="hospital" size={32} />,
}

export function DoctorScreen(props: Props) {
  const { state, dispatch, lang } = props
  const [copied, setCopied] = useState(false)
  const c = state.consultation
  const r = c.reply
  const back = c.zones.some((z) => z === 'upperBack' || z === 'lowerBack')
  const front = !back || c.zones.some((z) => z !== 'upperBack' && z !== 'lowerBack')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText(c, lang))
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-[100dvh] bg-clinic">
      <DoctorBar {...props} />
      <div className="mx-auto flex max-w-lg flex-col gap-3 p-3">
        <Card
          title={t('summaryTitle', lang)}
          action={
            <div className="flex gap-1.5 print:hidden">
              <button type="button" onClick={copy} className="flex h-9 items-center gap-1.5 rounded-lg bg-clinic px-2.5 text-sm font-bold text-clinic-accent">
                {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />} {t(copied ? 'copied' : 'copy', lang)}
              </button>
              <button type="button" onClick={() => window.print()} className="flex h-9 items-center gap-1.5 rounded-lg bg-clinic px-2.5 text-sm font-bold text-clinic-accent">
                <PrintIcon size={16} /> {t('print', lang)}
              </button>
            </div>
          }
        >
          <div className="flex gap-4">
            <div className="flex shrink-0 gap-1">
              {front && <BodyThumb zones={c.zones} height={150} intensity={(c.pain ?? 3) / 5} />}
              {back && <BodyThumb zones={c.zones} height={150} side="back" intensity={(c.pain ?? 3) / 5} />}
            </div>
            <dl className="flex flex-col gap-2 text-[15px]">
              {summaryLines(c, lang).map((l) => (
                <div key={l.label}>
                  <dt className="text-[11px] font-bold uppercase tracking-wide text-clinic-ink/60">{l.label}</dt>
                  <dd className="font-bold text-ink">{l.value}</dd>
                </div>
              ))}
              {c.symptoms.length > 0 && (
                <dd className="flex flex-wrap gap-1 text-clinic-ink">
                  {c.symptoms.map((s) => (
                    <Icon key={s} name={SYMPTOM_ICONS[s]} size={26} />
                  ))}
                </dd>
              )}
            </dl>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-teal">
            <CheckIcon size={16} /> {t('confirmed', lang)}
            {c.confirmedAt && ` · ${new Date(c.confirmedAt).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}`}
          </p>
          <p className="mt-1 text-xs text-ink-soft">{t('note', lang)}</p>
        </Card>

        <div className="flex flex-col gap-3 print:hidden">
          <Card title={t('medicines', lang)}>
            <div className="flex flex-col gap-3">
              {r.medicines.map((m, i) => (
                <MedicineEditor key={m.id} m={m} index={i} lang={lang} dispatch={dispatch} />
              ))}
              <button
                type="button"
                onClick={() => dispatch({ type: 'addMedicine', id: crypto.randomUUID?.() ?? String(Date.now()) })}
                className="flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-clinic-accent/40 font-bold text-clinic-accent active:scale-[.98]"
              >
                <PlusIcon size={20} /> {t('addMedicine', lang)}
              </button>
            </div>
          </Card>

          <Card title={t('advice', lang)}>
            <div className="grid grid-cols-2 gap-2">
              {ADVICE_ORDER.map((a) => {
                const on = r.advice.includes(a)
                return (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={on}
                    onClick={() => dispatch({ type: 'toggleAdvice', advice: a })}
                    className={`flex h-16 items-center gap-2 rounded-xl px-3 text-left text-sm font-bold ${
                      on ? 'bg-clinic-accent/10 text-clinic-accent ring-2 ring-clinic-accent' : 'bg-clinic text-clinic-ink ring-1 ring-clinic-line'
                    } ${a === 'hospital' && on ? '!text-alert !ring-alert !bg-alert/10' : ''}`}
                  >
                    {ADVICE_ICON[a]}
                    <span className="leading-tight">{ADVICE[a][lang]}</span>
                  </button>
                )
              })}
            </div>
            {r.advice.includes('comeBack') && (
              <div className="mt-3 flex items-center justify-between rounded-xl bg-clinic p-2 ring-1 ring-clinic-line">
                <span className="text-sm font-bold text-clinic-ink">{t('comeBackIn', lang)}</span>
                <Stepper value={r.comeBackDays} onChange={(days) => dispatch({ type: 'setComeBackDays', days })} suffix={t('days', lang)} />
              </div>
            )}
          </Card>

          <button
            type="button"
            disabled={!hasReply(c)}
            onClick={() => {
              tap()
              props.setFlipped(false)
              dispatch({ type: 'sendReply' })
            }}
            className={`mb-4 flex h-16 items-center justify-center gap-3 rounded-2xl text-lg font-bold shadow-card active:scale-[.98] ${
              hasReply(c) ? 'bg-clinic-accent text-white' : 'bg-clinic-line text-clinic-ink/40'
            }`}
          >
            {t('show', lang)} {lang === 'ar' ? <ArrowLeft size={24} /> : <ArrowRight size={24} />}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------- Patient: the doctor's answer, in pictures ---------- */

function TimesRow({ m }: { m: Medicine }) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {DOSE_ORDER.map((time) => {
        const on = m.times.includes(time)
        return (
          <div key={time} className={`flex flex-col items-center gap-1 rounded-xl py-2 ${on ? 'bg-teal-light text-ink' : 'bg-paper text-ink-soft/30'}`}>
            <DoseTimeIcon time={time} size={28} />
            {on ? <Amount m={m} size={26} /> : <span className="h-[26px]" />}
          </div>
        )
      })}
    </div>
  )
}

export function AnswerScreen({ state, dispatch, lang }: Pick<Props, 'state' | 'dispatch' | 'lang'>) {
  const r = state.consultation.reply
  const [ready, setReady] = useState(false)

  if (!ready) return <Handoff toDoctor={false} lang={lang} onOpen={() => setReady(true)} />

  return (
    <section className="flex min-h-[100dvh] flex-col gap-3 bg-paper px-4 py-4">
      {r.medicines.map((m) => (
        <article key={m.id} className="flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-card ring-1 ring-line animate-fadeIn">
          <div className="flex items-center justify-between gap-3">
            <MedicineShape form={m.form} color={m.color} size={52} />
            <FoodTimingVisual food={m.food} m={m} size={36} lang={lang} />
          </div>
          <TimesRow m={m} />
          <div className="flex items-center gap-2" aria-label={`${m.days} ${t('days', lang)}`}>
            <div className="flex flex-wrap gap-0.5">
              {Array.from({ length: Math.min(m.days, 14) }, (_, i) => (
                <DayCell key={i} size="sm" filled />
              ))}
              {m.days > 14 && <span className="self-center font-bold text-teal">+</span>}
            </div>
            {/* After the last day: stop (medicine crossed out). */}
            <span className="relative ml-auto flex items-center justify-center" aria-hidden>
              <MedicineShape form={m.form} color={m.color} size={32} />
              <span className="absolute text-alert">
                <CrossIcon size={34} />
              </span>
            </span>
          </div>
        </article>
      ))}

      {r.advice.map((a) => (
        <article
          key={a}
          aria-label={ADVICE[a][lang]}
          className={`flex items-center gap-4 rounded-2xl p-4 shadow-card ring-1 animate-fadeIn ${a === 'hospital' ? 'bg-alert/10 text-alert ring-alert/40' : 'bg-white text-ink ring-line'}`}
        >
          <span className="scale-[1.8] px-3">{ADVICE_ICON[a]}</span>
          {a === 'comeBack' && (
            <span className="flex flex-wrap gap-0.5">
              {Array.from({ length: r.comeBackDays }, (_, i) => (
                <DayCell key={i} size="sm" filled />
              ))}
              <span className="ml-1 self-center text-teal">
                <Icon name="doctor" size={30} />
              </span>
            </span>
          )}
        </article>
      ))}

      <span className="flex-1" />
      <footer className="flex gap-3">
        <button
          type="button"
          aria-label={t('back', lang)}
          onClick={() => dispatch({ type: 'goTo', step: 'doctor' })}
          className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-ink shadow-card ring-1 ring-line active:scale-95"
        >
          <ArrowLeft size={28} />
        </button>
        <button
          type="button"
          aria-label={t('newPatient', lang)}
          onClick={() => {
            tap()
            dispatch({ type: 'reset' })
          }}
          className="flex h-16 flex-1 items-center justify-center gap-2 rounded-2xl bg-teal font-bold text-white shadow-card active:scale-95"
        >
          <CheckIcon size={30} /> {t('newPatient', lang)}
        </button>
      </footer>
    </section>
  )
}
