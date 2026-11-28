import type { ReactNode } from 'react'
import { PATIENT_STEPS, type Step } from '../domain/flow'
import { tap } from '../lib/haptics'
import { ArrowIcon, CheckIcon } from './pictograms'


/** Progress as dots: done = check, current = large pulsing dot. No numbers, no words. */
export function Progress({ step }: { step: Step }) {
  const current = PATIENT_STEPS.indexOf(step as (typeof PATIENT_STEPS)[number])
  return (
    <ol className="flex items-center gap-2" aria-label={`Step ${current + 1} of ${PATIENT_STEPS.length}`}>
      {PATIENT_STEPS.map((s, i) => (
        <li
          key={s}
          className={`flex items-center justify-center rounded-full transition-all ${
            i < current
              ? 'h-6 w-6 bg-teal text-white'
              : i === current
                ? 'h-6 w-10 bg-sun'
                : 'h-3 w-3 bg-teal/20'
          }`}
        >
          {i < current && <CheckIcon size={14} />}
        </li>
      ))}
    </ol>
  )
}

/** The question of each step, asked with a picture inside a speech bubble. */
export function Question({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto flex items-center gap-3 rounded-3xl bg-white px-5 py-3 shadow-sm ring-1 ring-teal/10 animate-fadeUp">
      {children}
      <span className="text-5xl font-bold leading-none text-teal" aria-hidden>
        ?
      </span>
      <span className="absolute -bottom-2 left-8 h-4 w-4 rotate-45 bg-white ring-1 ring-teal/10 [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
    </div>
  )
}

interface ShellProps {
  step: Step
  question: ReactNode
  helper?: ReactNode
  children: ReactNode
  canNext: boolean
  onNext: () => void
  onBack: () => void
}

/** Shared layout for the patient steps: question on top, answer area, big arrows below. */
export function StepShell({ step, question, helper, children, canNext, onNext, onBack }: ShellProps) {
  return (
    <section className="flex min-h-[100dvh] flex-col px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="flex items-center justify-between">
        <Progress step={step} />
        <div className="flex items-center gap-2">{helper}</div>
      </header>
      <div className="mt-4">{question}</div>
      <main className="flex flex-1 flex-col items-center justify-center py-4">{children}</main>
      <footer className="flex items-center justify-between gap-4 pb-[env(safe-area-inset-bottom)]">
        <button
          type="button"
          onClick={() => {
            tap()
            onBack()
          }}
          aria-label="Back"
          className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-teal shadow ring-2 ring-teal/20 active:scale-95"
        >
          <ArrowIcon back size={40} />
        </button>
        <button
          type="button"
          onClick={() => {
            tap()
            onNext()
          }}
          disabled={!canNext}
          aria-label="Next"
          className={`flex h-20 flex-1 items-center justify-center rounded-full shadow-lg transition active:scale-95 ${
            canNext ? 'bg-teal text-white ready-glow' : 'bg-teal/15 text-teal/40'
          }`}
        >
          <ArrowIcon size={44} />
        </button>
      </footer>
    </section>
  )
}

/** Large selectable card with a check badge when chosen (colour + shape, not colour alone). */
export function PickCard({
  selected,
  onClick,
  label,
  children,
  className = '',
}: {
  selected: boolean
  onClick: () => void
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={() => {
        tap()
        onClick()
      }}
      className={`relative flex items-center justify-center rounded-3xl bg-white p-3 shadow-sm transition active:scale-95 ${
        selected ? 'ring-4 ring-teal animate-pop' : 'ring-1 ring-teal/15'
      } ${className}`}
    >
      {children}
      {selected && (
        <span className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full bg-teal text-white shadow" aria-hidden>
          <CheckIcon size={20} />
        </span>
      )}
    </button>
  )
}
