import type {
  AdviceId,
  BodyZoneId,
  DoseTime,
  DurationId,
  FoodTiming,
  Localized,
  MedicineColor,
  MedicineForm,
  PainLevel,
  SymptomId,
} from './types'

/**
 * Vocabulary. Every item the patient can pick is a picture on their side
 * and a precise medical phrase on the doctor's side, in three languages.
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

export const HEAD_PARTS: BodyZoneId[] = ['head', 'eyes', 'ears', 'teeth', 'throat']

export const SYMPTOMS: Record<SymptomId, Localized> = {
  fever: { en: 'Fever / chills', fr: 'Fièvre / frissons', ar: 'حمى / قشعريرة' },
  cough: { en: 'Cough', fr: 'Toux', ar: 'سعال' },
  nausea: { en: 'Nausea', fr: 'Nausées', ar: 'غثيان' },
  vomiting: { en: 'Vomiting', fr: 'Vomissements', ar: 'قيء' },
  diarrhea: { en: 'Diarrhea', fr: 'Diarrhée', ar: 'إسهال' },
  breathless: { en: 'Breathing difficulty', fr: 'Difficulté à respirer', ar: 'صعوبة في التنفس' },
  rash: { en: 'Rash / itching', fr: 'Boutons / démangeaisons', ar: 'طفح / حكة' },
  dizziness: { en: 'Dizziness', fr: 'Vertiges', ar: 'دوخة' },
  fatigue: { en: 'Fatigue', fr: 'Fatigue', ar: 'تعب' },
}

export const SYMPTOM_ORDER: SymptomId[] = [
  'fever',
  'cough',
  'breathless',
  'nausea',
  'vomiting',
  'diarrhea',
  'dizziness',
  'fatigue',
  'rash',
]

export const PAIN: Record<PainLevel, Localized> = {
  1: { en: 'mild', fr: 'légère', ar: 'خفيف' },
  2: { en: 'moderate', fr: 'modérée', ar: 'متوسط' },
  3: { en: 'strong', fr: 'forte', ar: 'قوي' },
  4: { en: 'severe', fr: 'sévère', ar: 'شديد' },
  5: { en: 'unbearable', fr: 'insupportable', ar: 'لا يُحتمل' },
}

/** Number of days each duration covers, used to fill the day strip. */
export const DURATION_DAYS: Record<DurationId, number> = {
  today: 1,
  d2: 2,
  d3: 3,
  d5: 5,
  week: 7,
  month: 30,
}

export const DURATIONS: Record<DurationId, Localized> = {
  today: { en: 'since today', fr: "depuis aujourd'hui", ar: 'منذ اليوم' },
  d2: { en: 'for 2 days', fr: 'depuis 2 jours', ar: 'منذ يومين' },
  d3: { en: 'for 3 days', fr: 'depuis 3 jours', ar: 'منذ 3 أيام' },
  d5: { en: 'for 4–6 days', fr: 'depuis 4 à 6 jours', ar: 'منذ 4 إلى 6 أيام' },
  week: { en: 'for about a week', fr: 'depuis environ une semaine', ar: 'منذ أسبوع تقريبا' },
  month: { en: 'for a month or more', fr: 'depuis un mois ou plus', ar: 'منذ شهر أو أكثر' },
}

/** Day-strip choices, from the oldest (left) to today (right). */
export const DAY_STRIP: DurationId[] = ['d5', 'd3', 'd2', 'today']

/** Maps 1–5 raised fingers to a duration (days counted on the fingers). */
export const durationFromFingers = (n: number): DurationId =>
  n <= 1 ? 'today' : n === 2 ? 'd2' : n === 3 ? 'd3' : 'd5'

/* ---------- Prescription ---------- */

export const FORMS: Record<MedicineForm, { label: Localized; unit: Localized; amounts: number[] }> = {
  tablet: { label: { en: 'Tablet', fr: 'Comprimé', ar: 'قرص' }, unit: { en: 'tablet', fr: 'comprimé', ar: 'قرص' }, amounts: [0.5, 1, 2] },
  capsule: { label: { en: 'Capsule', fr: 'Gélule', ar: 'كبسولة' }, unit: { en: 'capsule', fr: 'gélule', ar: 'كبسولة' }, amounts: [1, 2] },
  syrup: { label: { en: 'Syrup', fr: 'Sirop', ar: 'شراب' }, unit: { en: 'spoon', fr: 'cuillère', ar: 'ملعقة' }, amounts: [0.5, 1, 2] },
  drops: { label: { en: 'Drops', fr: 'Gouttes', ar: 'قطرات' }, unit: { en: 'drops', fr: 'gouttes', ar: 'قطرات' }, amounts: [1, 2, 3, 5] },
}

export const FORM_ORDER: MedicineForm[] = ['tablet', 'capsule', 'syrup', 'drops']

export const COLORS: Record<MedicineColor, { hex: string; label: Localized }> = {
  white: { hex: '#F4F4F2', label: { en: 'white', fr: 'blanc', ar: 'أبيض' } },
  red: { hex: '#C8423B', label: { en: 'red', fr: 'rouge', ar: 'أحمر' } },
  yellow: { hex: '#E3B23C', label: { en: 'yellow', fr: 'jaune', ar: 'أصفر' } },
  blue: { hex: '#3D6FB6', label: { en: 'blue', fr: 'bleu', ar: 'أزرق' } },
  green: { hex: '#4E9A6B', label: { en: 'green', fr: 'vert', ar: 'أخضر' } },
  pink: { hex: '#E39AB4', label: { en: 'pink', fr: 'rose', ar: 'وردي' } },
}

export const COLOR_ORDER: MedicineColor[] = ['white', 'red', 'yellow', 'blue', 'green', 'pink']

export const DOSE_TIMES: Record<DoseTime, Localized> = {
  morning: { en: 'morning', fr: 'matin', ar: 'صباحا' },
  noon: { en: 'noon', fr: 'midi', ar: 'ظهرا' },
  night: { en: 'night', fr: 'soir', ar: 'ليلا' },
}

export const DOSE_ORDER: DoseTime[] = ['morning', 'noon', 'night']

export const FOOD: Record<FoodTiming, Localized> = {
  before: { en: 'before meals', fr: 'avant le repas', ar: 'قبل الأكل' },
  after: { en: 'after meals', fr: 'après le repas', ar: 'بعد الأكل' },
  with: { en: 'with meals', fr: 'pendant le repas', ar: 'مع الأكل' },
  any: { en: 'any time', fr: "à tout moment", ar: 'في أي وقت' },
}

export const FOOD_ORDER: FoodTiming[] = ['before', 'with', 'after', 'any']

export const ADVICE: Record<AdviceId, Localized> = {
  water: { en: 'Drink plenty of water', fr: "Boire beaucoup d'eau", ar: 'اشرب الكثير من الماء' },
  rest: { en: 'Rest', fr: 'Se reposer', ar: 'استرح' },
  comeBack: { en: 'Come back for a check-up', fr: 'Revenir pour un contrôle', ar: 'عد للمراجعة' },
  hospital: { en: 'Go to the hospital', fr: "Aller à l'hôpital", ar: 'اذهب إلى المستشفى' },
}

export const ADVICE_ORDER: AdviceId[] = ['water', 'rest', 'comeBack', 'hospital']
