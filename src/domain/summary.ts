import { ADVICE, COLORS, DOSE_ORDER, DOSE_TIMES, DURATIONS, FOOD, FORMS, PAIN, SYMPTOMS, ZONES } from './catalog'
import { t } from './i18n'
import type { Consultation, Lang, Medicine } from './types'

export interface SummaryLine {
  label: string
  value: string
}

const join = (items: string[], lang: Lang) => items.join(lang === 'ar' ? '، ' : ', ')

/** Structured, doctor-readable summary of what the patient showed. */
export function summaryLines(c: Consultation, lang: Lang): SummaryLine[] {
  const zones = c.zones.map((z) => ZONES[z].label[lang])
  const symptoms = c.symptoms.map((s) => SYMPTOMS[s][lang].toLowerCase())
  return [
    { label: t('where', lang), value: zones.length ? join(zones, lang) : '—' },
    { label: t('intensity', lang), value: c.pain ? `${c.pain}/5 · ${PAIN[c.pain][lang]}` : '—' },
    { label: t('since', lang), value: c.duration ? DURATIONS[c.duration][lang] : '—' },
    { label: t('other', lang), value: symptoms.length ? join(symptoms, lang) : t('none', lang) },
  ]
}

const fmtAmount = (n: number) => (n === 0.5 ? '½' : String(n))

/** One prescription line, e.g. "Tablet (red) — 1 tablet · morning, night · after meals · 5 days". */
export function medicineText(m: Medicine, lang: Lang): string {
  const f = FORMS[m.form]
  const times = DOSE_ORDER.filter((x) => m.times.includes(x)).map((x) => DOSE_TIMES[x][lang])
  return [
    `${f.label[lang]} (${COLORS[m.color].label[lang]})`,
    `${fmtAmount(m.amount)} ${f.unit[lang]}`,
    times.length ? join(times, lang) : '—',
    FOOD[m.food][lang],
    `${m.days} ${t('days', lang)}`,
  ].join(' · ')
}

/** Doctor-side description of everything the patient will see. */
export function replyText(c: Consultation, lang: Lang): string[] {
  const r = c.reply
  return [
    ...r.medicines.map((m) => medicineText(m, lang)),
    ...r.advice.map((a) => (a === 'comeBack' ? `${ADVICE.comeBack[lang]} (${r.comeBackDays} ${t('days', lang)})` : ADVICE[a][lang])),
  ]
}

/** Plain-text version for copying into a medical record. */
export function summaryText(c: Consultation, lang: Lang): string {
  const lines = summaryLines(c, lang).map((l) => `${l.label}: ${l.value}`)
  const stamp = c.confirmedAt ? `${t('confirmed', lang)} · ${new Date(c.confirmedAt).toLocaleString(lang)}` : ''
  const reply = replyText(c, lang)
  return [
    t('summaryTitle', lang),
    ...lines,
    stamp,
    ...(reply.length ? ['', `${t('plan', lang)}:`, ...reply.map((x) => `- ${x}`)] : []),
    '',
    t('note', lang),
  ]
    .filter((x, i, a) => x !== '' || a[i - 1] !== '')
    .join('\n')
}
