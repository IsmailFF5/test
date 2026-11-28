/** Languages offered on the doctor side. The patient side uses no text at all. */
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
  | 'dizziness'
  | 'fatigue'
  | 'diarrhea'
  | 'breathless'
  | 'rash'

/** Pain intensity, 1 (mild) to 5 (unbearable). Matches 1–5 raised fingers. */
export type PainLevel = 1 | 2 | 3 | 4 | 5

export type DurationId = 'today' | 'd1' | 'd2' | 'd3' | 'week' | 'month'

export type ReplyId = 'medicine' | 'rest' | 'water' | 'comeBack' | 'hospital' | 'eat'

/** When to take a medicine, shown to the patient as sunrise / sun / moon. */
export type DoseTime = 'morning' | 'noon' | 'night'

export interface DoctorReply {
  items: ReplyId[]
  doseTimes: DoseTime[]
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
