import { Icon } from '../components/Icon'
import { ArrowRight, LockIcon } from '../components/lineIcons'
import { t } from '../domain/i18n'
import type { Lang } from '../domain/types'
import { tap } from '../lib/haptics'

function LangPicker({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const opts: [Lang, string][] = [
    ['en', 'EN'],
    ['fr', 'FR'],
    ['ar', 'ع'],
  ]
  return (
    <div className="flex rounded-full bg-white p-0.5 shadow-card ring-1 ring-line" role="radiogroup" aria-label="Language">
      {opts.map(([l, label]) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={lang === l}
          onClick={() => setLang(l)}
          className={`h-8 min-w-9 rounded-full px-2 text-sm font-bold ${lang === l ? 'bg-teal text-white' : 'text-teal'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

/** Start screen: what the app is, for whom, and one clear button. */
export function Welcome({ lang, setLang, onStart }: { lang: Lang; setLang: (l: Lang) => void; onStart: () => void }) {
  return (
    <section dir={lang === 'ar' ? 'rtl' : 'ltr'} className="flex min-h-[100dvh] flex-col bg-paper px-6 pb-8 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-lg font-bold text-teal">
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          SignBridge
        </span>
        <LangPicker lang={lang} setLang={setLang} />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
        {/* Patient and doctor, connected by the phone */}
        <div className="flex items-center gap-3" aria-hidden>
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-ink shadow-card ring-1 ring-line">
            <Icon name="patient" size={64} />
          </span>
          <span className="flex items-center gap-1 text-teal">
            <span className="h-0.5 w-5 rounded bg-teal/40" />
            <Icon name="mobile" size={36} />
            <span className="h-0.5 w-5 rounded bg-teal/40" />
          </span>
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-clinic-ink shadow-card ring-2 ring-clinic-accent/30">
            <Icon name="doctor" size={64} />
          </span>
        </div>
        <div className="flex max-w-xs flex-col gap-2">
          <h1 className="text-3xl font-bold text-ink">{t('welcomeTitle', lang)}</h1>
          <p className="text-[15px] leading-relaxed text-ink-soft">{t('welcomeSub', lang)}</p>
        </div>
      </main>

      <button
        type="button"
        onClick={() => {
          tap()
          onStart()
        }}
        className="flex h-16 items-center justify-center gap-3 rounded-2xl bg-teal text-lg font-bold text-white shadow-card active:scale-[.98]"
      >
        {t('start', lang)} <ArrowRight size={26} />
      </button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-soft">
        <LockIcon size={13} /> {t('offline', lang)}
      </p>
    </section>
  )
}
