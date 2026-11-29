import type { ReactNode } from 'react'
import { PATIENT_STEPS, type Step } from '../domain/flow'
import { t } from '../domain/i18n'
import type { Lang } from '../domain/types'
import { tap } from '../lib/haptics'
import { useIdleCount } from '../lib/useIdle'
import { DemoHand } from './DemoHand'
import { Badge } from './BodyMap'
import { Icon } from './Icon'
import { ArrowLeft, ArrowRight } from './lineIcons'

/** Progress as segments. No numbers to read. */
export function Progress({ step }: { step: Step }) {
  const current = PATIENT_STEPS.indexOf(step as (typeof PATIENT_STEPS)[number])
  return (
    <ol className="flex flex-1 gap-1.5" aria-label={`Step ${current + 1} of ${PATIENT_STEPS.length}`}>
      {PATIENT_STEPS.map((s, i) => (
        <li key={s} className={`h-1.5 flex-1 rounded-full ${i <= current ? 'bg-teal' : 'bg-line'}`} />
      ))}
    </ol>
  )
}

/** Header of patient mode: who is using the phone, and progress. */
export function PatientBar({ step, lang, right }: { step: Step; lang: Lang; right?: ReactNode }) {
  return (
    <header className="flex items-center gap-3">
      <span className="flex items-center gap-1.5 rounded-full bg-white py-1 pl-1 pr-3 text-sm font-bold text-teal shadow-card ring-1 ring-line">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-light">
          <Icon name="patient" size={20} />
        </span>
        {t('patient', lang)}
      </span>
      <Progress step={step} />
      {right}
    </header>
  )
}

interface ShellProps {
  step: Step
  lang: Lang
  /** Picture that asks the question. */
  icon: ReactNode
  /** Short caption for the doctor or the person helping. */
  help: string
  children: ReactNode
  canNext: boolean
  onNext: () => void
  onBack: () => void
  footerExtra?: ReactNode
  /** Elements (data-demo ids) the demonstration hand taps on this step. */
  demo: string[]
  /** Whether the patient has answered; the demo only replays while unanswered. */
  answered?: boolean
}

/**
 * Shared layout of the patient steps: question, answer area, big arrows.
 * The question is asked by showing: a hand demonstrates the action on the
 * real screen when the step opens, and again after a few idle seconds.
 */
export function StepShell({ step, lang, icon, help, children, canNext, onNext, onBack, footerExtra, demo, answered = canNext }: ShellProps) {
  const idleCount = useIdleCount(6000, step)
  return (
    <section className="flex min-h-[100dvh] flex-col bg-paper px-4 pb-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
      {!answered && <DemoHand targets={demo} playKey={idleCount} />}
      <PatientBar step={step} lang={lang} />
      <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card ring-1 ring-line animate-fadeIn">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-teal-light text-teal">{icon}</span>
        <p className="text-[13px] leading-snug text-ink-soft">{help}</p>
      </div>
      <main className="flex flex-1 flex-col items-center justify-center py-4">{children}</main>
      {footerExtra}
      <footer className="flex items-center gap-3 pb-[env(safe-area-inset-bottom)]">
        <button
          type="button"
          onClick={() => {
            tap()
            onBack()
          }}
          aria-label={t('back', lang)}
          className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-ink shadow-card ring-1 ring-line active:scale-95"
        >
          <ArrowLeft size={30} />
        </button>
        <button
          type="button"
          onClick={() => {
            tap()
            onNext()
          }}
          disabled={!canNext}
          aria-label={t('next', lang)}
          className={`flex h-16 flex-1 items-center justify-center rounded-2xl transition active:scale-[.98] ${
            canNext ? 'bg-teal text-white shadow-card' : 'bg-line/60 text-ink-soft/50'
          }`}
        >
          <ArrowRight size={34} />
        </button>
      </footer>
    </section>
  )
}

/** Large selectable card. Selection = coloured ring + check badge (never colour alone). */
export function PickCard({
  selected,
  onClick,
  label,
  children,
  className = '',
  showLabel = true,
  demoId,
}: {
  demoId?: string
  selected: boolean
  onClick: () => void
  label: string
  children: ReactNode
  className?: string
  showLabel?: boolean
}) {
  return (
    <button
      type="button"
      data-demo={demoId}
      aria-pressed={selected}
      aria-label={label}
      onClick={() => {
        tap()
        onClick()
      }}
      className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl bg-white p-2 shadow-card transition active:scale-95 ${
        selected ? 'text-teal ring-[3px] ring-teal' : 'text-ink ring-1 ring-line'
      } ${className}`}
    >
      {children}
      {showLabel && <span className="px-1 text-center text-[11px] leading-tight text-ink-soft">{label}</span>}
      {selected && <Badge />}
    </button>
  )
}
