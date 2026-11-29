import type { SymptomId } from '../domain/types'
import type { IconName } from './Icon'

/** Which Health Icons pictogram shows each symptom. */
export const SYMPTOM_ICONS: Record<SymptomId, IconName> = {
  fever: 'fever',
  cough: 'cough',
  nausea: 'nausea',
  vomiting: 'vomiting',
  diarrhea: 'diarrhea',
  breathless: 'breathless',
  rash: 'rash',
  dizziness: 'dizziness',
  fatigue: 'fatigue',
}
