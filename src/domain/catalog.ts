import type {
  BodyZoneId,
  DoseTime,
  DurationId,
  Localized,
  PainLevel,
  ReplyId,
  SymptomId,
} from './types'

/**
 * Doctor-facing vocabulary. Every item the patient can pick is a picture on
 * their side and a precise medical phrase on the doctor's side.
 */

export const ZONES: Record<BodyZoneId, { label: Localized; parent?: BodyZoneId }> = {
  head: { label: { en: 'Head', fr: 'Tête', ar: 'الرأس' } },
  eyes: { label: { en: 'Eyes', fr: 'Yeux', ar: 'العينان' }, parent: 'head' },
  ears: { label: { en: 'Ears', fr: 'Oreilles', ar: 'الأذنان' }, parent: 'head' },
  teeth: { label: { en: 'Teeth / mouth', fr: 'Dents / bouche', ar: 'الأسنان / الفم' }, parent: 'head' },
  throat: { label: { en: 'Throat', fr: 'Gorge', ar: 'الحلق' }, parent: 'head' },
  chest: { label: { en: 'Chest', fr: 'Poitrine', ar: 'الصدر' } },
  upperBelly: { label: { en: 'Upper abdomen', fr: 'Haut du ventre', ar: 'أعلى البطن' } },
  lowerBelly: { label: { en: 'Lower abdomen', fr: 'Bas du ventre', ar: 'أسفل البطن' } },
  leftArm: { label: { en: 'Left arm', fr: 'Bras gauche', ar: 'الذراع الأيسر' } },
  rightArm: { label: { en: 'Right arm', fr: 'Bras droit', ar: 'الذراع الأيمن' } },
  leftLeg: { label: { en: 'Left leg', fr: 'Jambe gauche', ar: 'الساق اليسرى' } },
  rightLeg: { label: { en: 'Right leg', fr: 'Jambe droite', ar: 'الساق اليمنى' } },
  upperBack: { label: { en: 'Upper back', fr: 'Haut du dos', ar: 'أعلى الظهر' } },
  lowerBack: { label: { en: 'Lower back', fr: 'Bas du dos', ar: 'أسفل الظهر' } },
}

export const SYMPTOMS: Record<SymptomId, Localized> = {
  fever: { en: 'fever', fr: 'fièvre', ar: 'حمى' },
  cough: { en: 'cough', fr: 'toux', ar: 'سعال' },
  nausea: { en: 'nausea / vomiting', fr: 'nausées / vomissements', ar: 'غثيان / قيء' },
  dizziness: { en: 'dizziness', fr: 'vertiges', ar: 'دوخة' },
  fatigue: { en: 'fatigue', fr: 'fatigue', ar: 'تعب' },
  diarrhea: { en: 'diarrhea', fr: 'diarrhée', ar: 'إسهال' },
  breathless: { en: 'shortness of breath', fr: 'essoufflement', ar: 'ضيق في التنفس' },
  rash: { en: 'rash / itching', fr: 'éruption / démangeaisons', ar: 'طفح / حكة' },
}

export const SYMPTOM_ORDER: SymptomId[] = [
  'fever',
  'cough',
  'nausea',
  'dizziness',
  'fatigue',
  'diarrhea',
  'breathless',
  'rash',
]

export const PAIN: Record<PainLevel, Localized> = {
  1: { en: 'mild', fr: 'légère', ar: 'خفيف' },
  2: { en: 'moderate', fr: 'modérée', ar: 'متوسط' },
  3: { en: 'strong', fr: 'forte', ar: 'قوي' },
  4: { en: 'severe', fr: 'sévère', ar: 'شديد' },
  5: { en: 'unbearable', fr: 'insupportable', ar: 'لا يُحتمل' },
}

export const DURATIONS: Record<DurationId, Localized> = {
  today: { en: 'since today', fr: "depuis aujourd'hui", ar: 'منذ اليوم' },
  d1: { en: 'for 1 day', fr: 'depuis 1 jour', ar: 'منذ يوم واحد' },
  d2: { en: 'for 2 days', fr: 'depuis 2 jours', ar: 'منذ يومين' },
  d3: { en: 'for 3 days or more', fr: 'depuis 3 jours ou plus', ar: 'منذ 3 أيام أو أكثر' },
  week: { en: 'for about a week', fr: 'depuis environ une semaine', ar: 'منذ أسبوع تقريبا' },
  month: { en: 'for a month or more', fr: "depuis un mois ou plus", ar: 'منذ شهر أو أكثر' },
}

export const DURATION_ORDER: DurationId[] = ['today', 'd1', 'd2', 'd3', 'week', 'month']

export const REPLIES: Record<ReplyId, Localized> = {
  medicine: { en: 'Take the medicine', fr: 'Prendre le médicament', ar: 'تناول الدواء' },
  eat: { en: 'Eat before the medicine', fr: 'Manger avant le médicament', ar: 'كُل قبل الدواء' },
  water: { en: 'Drink plenty of water', fr: "Boire beaucoup d'eau", ar: 'اشرب الكثير من الماء' },
  rest: { en: 'Rest', fr: 'Se reposer', ar: 'استرح' },
  comeBack: { en: 'Come back for a check-up', fr: 'Revenir pour un contrôle', ar: 'عد للمراجعة' },
  hospital: { en: 'Go to the hospital', fr: "Aller à l'hôpital", ar: 'اذهب إلى المستشفى' },
}

export const REPLY_ORDER: ReplyId[] = ['medicine', 'eat', 'water', 'rest', 'comeBack', 'hospital']

export const DOSE_TIMES: Record<DoseTime, Localized> = {
  morning: { en: 'morning', fr: 'matin', ar: 'صباحا' },
  noon: { en: 'noon', fr: 'midi', ar: 'ظهرا' },
  night: { en: 'night', fr: 'soir', ar: 'ليلا' },
}

export const DOSE_ORDER: DoseTime[] = ['morning', 'noon', 'night']
