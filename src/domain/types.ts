/** Languages offered for text (doctor side and helper captions). Patient answers need no reading. */
export type Lang = 'en' | 'fr' | 'ar'

export type Localized = Record<Lang, string>

export type BodySide = 'front' | 'back'

export type BodyZoneId =
  | 'head'
  | 'eyes'
  | 'ears'
  | 'teeth'
  | 'throat'
  | 'chest'
  | 'upperBelly'
  | 'lowerBelly'
  | 'leftArm'
  | 'rightArm'
  | 'leftLeg'
  | 'rightLeg'
  | 'upperBack'
  | 'lowerBack'

export type SymptomId =
  | 'fever'
  | 'cough'
  | 'nausea'
  | 'vomiting'
  | 'diarrhea'
  | 'breathless'
  | 'rash'
  | 'dizziness'
  | 'fatigue'

/** Pain intensity, 1 (mild) to 5 (unbearable). Matches 1–5 raised fingers. */
export type PainLevel = 1 | 2 | 3 | 4 | 5

/** How long the problem has lasted, counted in days back from today. */
export type DurationId = 'today' | 'd2' | 'd3' | 'd5' | 'week' | 'month'

/* ---------- Doctor's answer ---------- */

export type MedicineForm = 'tablet' | 'capsule' | 'syrup' | 'drops'
export type MedicineColor = 'white' | 'red' | 'yellow' | 'blue' | 'green' | 'pink'
/** When to take a medicine, shown to the patient as sunrise / sun / moon. */
export type DoseTime = 'morning' | 'noon' | 'night'
export type FoodTiming = 'before' | 'after' | 'with' | 'any'

export interface Medicine {
  id: string
  form: MedicineForm
  color: MedicineColor
  /** Units per dose: tablets, capsules, spoons or drops. */
  amount: number
  times: DoseTime[]
  food: FoodTiming
  days: number
}

export type AdviceId = 'water' | 'rest' | 'comeBack' | 'hospital'

export interface DoctorReply {
  medicines: Medicine[]
  advice: AdviceId[]
  comeBackDays: number
}

export interface Consultation {
  zones: BodyZoneId[]
  pain: PainLevel | null
  duration: DurationId | null
  symptoms: SymptomId[]
  confirmedAt: number | null
  reply: DoctorReply
}
