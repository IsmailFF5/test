import { useState, type Dispatch } from 'react'
import { BodyThumb } from '../components/BodyMap'
import {
  ArrowIcon,
  CheckIcon,
  DoseTimeIcon,
  FlipIcon,
  HandoffPictogram,
  ReplyPictogram,
  Sun,
} from '../components/pictograms'
import { PickCard } from '../components/ui'
import { tap } from '../lib/haptics'
import { DOSE_ORDER, DOSE_TIMES, REPLIES, REPLY_ORDER } from '../domain/catalog'
import type { FlowAction, FlowState } from '../domain/flow'
import { replyText, summaryLines, summaryText, ui } from '../domain/summary'
import type { Lang } from '../domain/types'

interface Props {
  state: FlowState
  dispatch: Dispatch<FlowAction>
  lang: Lang
  setLang: (l: Lang) => void
  flipped: boolean
  setFlipped: (f: boolean) => void
}

const D = {
  handoff: { en: 'Tap to open the patient summary', fr: 'Touchez pour ouvrir le résumé', ar: 'اضغط لفتح ملخص المريض' },
  copy: { en: 'Copy', fr: 'Copier', ar: 'نسخ' },
  copied: { en: 'Copied', fr: 'Copié', ar: 'تم النسخ' },
  print: { en: 'Print', fr: 'Imprimer', ar: 'طباعة' },
  answer: { en: 'Answer with pictures', fr: 'Répondre en images', ar: 'أجب بالصور' },
  when: { en: 'When?', fr: 'Quand ?', ar: 'متى؟' },
  days: { en: 'Come back in (days)', fr: 'Revenir dans (jours)', ar: 'العودة بعد (أيام)' },
  show: { en: 'Show the patient', fr: 'Montrer au patient', ar: 'اعرض على المريض' },
  flip: { en: 'Turn screen to face the other person', fr: "Retourner l'écran vers l'autre personne", ar: 'اقلب الشاشة' },
  newPatient: { en: 'New patient', fr: 'Nouveau patient', ar: 'مريض جديد' },
} as const

function LangSwitch({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const opts: [Lang, string][] = [
    ['en', 'EN'],
    ['fr', 'FR'],
    ['ar', 'ع'],
  ]
  return (
    <div className="flex rounded-full bg-teal/10 p-1" role="radiogroup" aria-label="Language">
      {opts.map(([l, label]) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={lang === l}
          onClick={() => setLang(l)}
          className={`h-10 min-w-10 rounded-full px-3 text-sm font-bold ${lang === l ? 'bg-teal text-white' : 'text-teal'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function FlipButton({ flipped, setFlipped, lang }: Pick<Props, 'flipped' | 'setFlipped' | 'lang'>) {
  return (
    <button
      type="button"
      aria-label={D.flip[lang]}
      title={D.flip[lang]}
      onClick={() => setFlipped(!flipped)}
      className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-teal shadow ring-1 ring-teal/20 active:scale-95"
    >
      <FlipIcon size={26} />
    </button>
  )
}

/* ---------- Doctor: summary + picture reply ---------- */

export function DoctorScreen({ state, dispatch, lang, setLang, flipped, setFlipped }: Props) {
  const [opened, setOpened] = useState(false)
  const [copied, setCopied] = useState(false)
  const c = state.consultation
  const r = c.reply

  if (!opened) {
    return (
      <button
        type="button"
        onClick={() => setOpened(true)}
        className="flex min-h-[100dvh] w-full flex-col items-center justify-center gap-6 p-6 animate-fadeUp"
      >
        <HandoffPictogram toDoctor />
        <span className="rounded-full bg-teal px-6 py-3 text-lg font-bold text-white shadow">{D.handoff[lang]}</span>
      </button>
    )
  }

  const back = c.zones.some((z) => z === 'upperBack' || z === 'lowerBack')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText(c, lang))
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable (e.g. insecure context) */
    }
  }

  return (
    <section dir={lang === 'ar' ? 'rtl' : 'ltr'} className="mx-auto flex min-h-[100dvh] max-w-lg flex-col gap-4 px-4 py-4">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-teal">{ui('title', lang)}</h1>
        <div className="flex items-center gap-2">
          <LangSwitch lang={lang} setLang={setLang} />
          <FlipButton flipped={flipped} setFlipped={setFlipped} lang={lang} />
        </div>
      </header>

      <article className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-teal/10 animate-fadeUp print:shadow-none">
        <div className="flex gap-4">
          <div className="flex shrink-0 gap-1">
            <BodyThumb zones={c.zones} size={140} />
            {back && <BodyThumb zones={c.zones} size={140} side="back" />}
          </div>
          <dl className="flex flex-col gap-2 text-[15px]">
            {summaryLines(c, lang).map((l) => (
              <div key={l.label}>
                <dt className="text-xs font-bold uppercase tracking-wide text-teal/70">{l.label}</dt>
                <dd className="font-bold text-ink">{l.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-teal">
          <CheckIcon size={16} /> {ui('confirmed', lang)}
          {c.confirmedAt && ` · ${new Date(c.confirmedAt).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}`}
        </p>
        <p className="mt-1 text-xs text-ink/60">{ui('note', lang)}</p>
        <div className="mt-3 flex gap-2 print:hidden">
          <button type="button" onClick={copy} className="h-11 rounded-full bg-teal/10 px-4 font-bold text-teal active:scale-95">
            {copied ? D.copied[lang] : D.copy[lang]}
          </button>
          <button type="button" onClick={() => window.print()} className="h-11 rounded-full bg-teal/10 px-4 font-bold text-teal active:scale-95">
            {D.print[lang]}
          </button>
        </div>
      </article>

      <section className="flex flex-col gap-3 print:hidden" aria-label={D.answer[lang]}>
        <h2 className="text-lg font-bold text-teal">{D.answer[lang]}</h2>
        <div className="grid grid-cols-3 gap-3">
          {REPLY_ORDER.map((id) => (
            <PickCard
              key={id}
              selected={r.items.includes(id)}
              label={REPLIES[id][lang]}
              onClick={() => dispatch({ type: 'toggleReply', reply: id })}
              className="flex-col gap-1 !p-2"
            >
              <ReplyPictogram id={id} size={56} />
              <span className="text-center text-xs font-bold leading-tight text-ink">{REPLIES[id][lang]}</span>
            </PickCard>
          ))}
        </div>

        {r.items.includes('medicine') && (
          <div className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-teal/10 animate-fadeUp">
            <span className="text-sm font-bold text-teal">{D.when[lang]}</span>
            {DOSE_ORDER.map((t) => (
              <PickCard
                key={t}
                selected={r.doseTimes.includes(t)}
                label={DOSE_TIMES[t][lang]}
                onClick={() => dispatch({ type: 'toggleDose', time: t })}
                className="h-16 w-16 !p-1"
              >
                <DoseTimeIcon time={t} size={40} />
              </PickCard>
            ))}
          </div>
        )}

        {r.items.includes('comeBack') && (
          <div className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-teal/10 animate-fadeUp">
            <span className="flex-1 text-sm font-bold text-teal">{D.days[lang]}</span>
            <button type="button" aria-label="−" onClick={() => dispatch({ type: 'setComeBackDays', days: r.comeBackDays - 1 })} className="h-12 w-12 rounded-full bg-teal/10 text-2xl font-bold text-teal">
              −
            </button>
            <span className="w-8 text-center text-2xl font-bold" aria-live="polite">
              {r.comeBackDays}
            </span>
            <button type="button" aria-label="+" onClick={() => dispatch({ type: 'setComeBackDays', days: r.comeBackDays + 1 })} className="h-12 w-12 rounded-full bg-teal/10 text-2xl font-bold text-teal">
              +
            </button>
          </div>
        )}

        {r.items.length > 0 && (
          <ul className="list-inside list-disc text-sm text-ink/70">
            {replyText(c, lang).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}

        <button
          type="button"
          disabled={r.items.length === 0}
          onClick={() => {
            tap()
            setFlipped(false)
            dispatch({ type: 'sendReply' })
          }}
          className={`flex h-16 items-center justify-center gap-3 rounded-full text-lg font-bold shadow-lg active:scale-95 ${
            r.items.length ? 'bg-teal text-white' : 'bg-teal/15 text-teal/40'
          }`}
        >
          {D.show[lang]} <ArrowIcon size={28} back={lang === 'ar'} />
        </button>
      </section>
    </section>
  )
}

/* ---------- Patient: the doctor's answer, in pictures ---------- */

export function AnswerScreen({ state, dispatch, lang }: Pick<Props, 'state' | 'dispatch' | 'lang'>) {
  const r = state.consultation.reply
  const [ready, setReady] = useState(false)

  if (!ready) {
    return (
      <button type="button" onClick={() => setReady(true)} className="flex min-h-[100dvh] w-full flex-col items-center justify-center gap-6 p-6 animate-fadeUp" aria-label="Open">
        <HandoffPictogram toDoctor={false} />
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-teal text-white shadow-lg ready-glow">
          <ArrowIcon size={40} />
        </span>
      </button>
    )
  }

  return (
    <section className="flex min-h-[100dvh] flex-col gap-4 px-4 py-6">
      <main className="flex flex-1 flex-col gap-4">
        {r.items.map((id, i) => (
          <div
            key={id}
            aria-label={REPLIES[id][lang]}
            className="flex items-center justify-center gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-teal/10 animate-fadeUp"
            style={{ animationDelay: `${i * 400}ms` }}
          >
            {id === 'eat' ? (
              <>
                <ReplyPictogram id="eat" size={84} />
                <ArrowIcon size={36} />
                <ReplyPictogram id="medicine" size={64} />
              </>
            ) : (
              <ReplyPictogram id={id} size={id === 'hospital' ? 110 : 96} />
            )}
            {id === 'medicine' && r.doseTimes.length > 0 && (
              <div className="flex gap-2">
                {DOSE_ORDER.filter((t) => r.doseTimes.includes(t)).map((t) => (
                  <span key={t} className="rounded-2xl bg-cream p-1">
                    <DoseTimeIcon time={t} size={48} />
                  </span>
                ))}
              </div>
            )}
            {id === 'comeBack' && (
              <div className="flex max-w-[160px] flex-wrap gap-0.5">
                {Array.from({ length: r.comeBackDays }, (_, k) => (
                  <Sun key={k} size={26} />
                ))}
              </div>
            )}
          </div>
        ))}
      </main>
      <footer className="flex gap-3">
        <button
          type="button"
          aria-label="Back to the doctor"
          onClick={() => dispatch({ type: 'goTo', step: 'doctor' })}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-teal shadow ring-2 ring-teal/20 active:scale-95"
        >
          <ArrowIcon back size={36} />
        </button>
        <button
          type="button"
          aria-label={D.newPatient[lang]}
          onClick={() => {
            tap()
            dispatch({ type: 'reset' })
          }}
          className="flex h-20 flex-1 items-center justify-center rounded-full bg-pain-1 text-white shadow-lg active:scale-95"
        >
          <CheckIcon size={48} />
        </button>
      </footer>
    </section>
  )
}
