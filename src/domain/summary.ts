import { DOSE_ORDER, DOSE_TIMES, DURATIONS, PAIN, REPLIES, SYMPTOMS, ZONES } from './catalog'
import type { Consultation, Lang } from './types'

const T = {
  title: { en: 'Patient summary', fr: 'Résumé du patient', ar: 'ملخص المريض' },
  where: { en: 'Pain location', fr: 'Localisation', ar: 'مكان الألم' },
  intensity: { en: 'Intensity', fr: 'Intensité', ar: 'الشدة' },
  since: { en: 'Duration', fr: 'Durée', ar: 'المدة' },
  other: { en: 'Other symptoms', fr: 'Autres symptômes', ar: 'أعراض أخرى' },
  none: { en: 'none reported', fr: 'aucun signalé', ar: 'لا شيء' },
  confirmed: {
    en: 'Confirmed by the patient',
    fr: 'Confirmé par le patient',
    ar: 'أكده المريض',
  },
  note: {
    en: 'Communication aid only — not a diagnosis.',
    fr: "Aide à la communication — pas un diagnostic.",
    ar: 'أداة تواصل فقط — ليست تشخيصا.',
  },
} as const

export const ui = (key: keyof typeof T, lang: Lang) => T[key][lang]

export interface SummaryLine {
  label: string
  value: string
}

const join = (items: string[], lang: Lang) => items.join(lang === 'ar' ? '، ' : ', ')

/** Structured, doctor-readable summary of what the patient showed. */
export function summaryLines(c: Consultation, lang: Lang): SummaryLine[] {
  const zones = c.zones.map((z) => ZONES[z].label[lang])
  const symptoms = c.symptoms.map((s) => SYMPTOMS[s][lang])
  return [
    { label: ui('where', lang), value: zones.length ? join(zones, lang) : '—' },
    { label: ui('intensity', lang), value: c.pain ? `${c.pain}/5 · ${PAIN[c.pain][lang]}` : '—' },
    { label: ui('since', lang), value: c.duration ? DURATIONS[c.duration][lang] : '—' },
    { label: ui('other', lang), value: symptoms.length ? join(symptoms, lang) : ui('none', lang) },
  ]
}

/** Plain-text version for copying into a medical record. */
export function summaryText(c: Consultation, lang: Lang): string {
  const lines = summaryLines(c, lang).map((l) => `${l.label}: ${l.value}`)
  const stamp = c.confirmedAt
    ? `${ui('confirmed', lang)} · ${new Date(c.confirmedAt).toLocaleString(lang)}`
    : ''
  return [ui('title', lang), ...lines, stamp, ui('note', lang)].filter(Boolean).join('\n')
}

/** Doctor-side description of the picture reply the patient will see. */
export function replyText(c: Consultation, lang: Lang): string[] {
  const r = c.reply
  return r.items.map((id) => {
    if (id === 'medicine' && r.doseTimes.length) {
      const times = DOSE_ORDER.filter((t) => r.doseTimes.includes(t)).map((t) => DOSE_TIMES[t][lang])
      return `${REPLIES.medicine[lang]} (${join(times, lang)})`
    }
    if (id === 'comeBack') return `${REPLIES.comeBack[lang]} (${r.comeBackDays})`
    return REPLIES[id][lang]
  })
}
