import type {
  AdviceId,
  BodyZoneId,
  Consultation,
  DurationId,
  Medicine,
  PainLevel,
  SymptomId,
} from './types'

/**
 * The consultation is a small state machine. Keeping it as a pure reducer
 * makes every transition testable and the UI a thin layer on top.
 */

export const PATIENT_STEPS = ['where', 'pain', 'duration', 'symptoms', 'confirm'] as const

export type Step = 'welcome' | (typeof PATIENT_STEPS)[number] | 'handoff' | 'doctor' | 'answer'

export interface FlowState {
  step: Step
  consultation: Consultation
}

export type FlowAction =
  | { type: 'start' }
  | { type: 'toggleZone'; zone: BodyZoneId }
  | { type: 'setPain'; pain: PainLevel }
  | { type: 'setDuration'; duration: DurationId }
  | { type: 'toggleSymptom'; symptom: SymptomId }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'goTo'; step: Step }
  | { type: 'confirm'; at: number }
  | { type: 'addMedicine'; id: string }
  | { type: 'updateMedicine'; id: string; patch: Partial<Omit<Medicine, 'id'>> }
  | { type: 'removeMedicine'; id: string }
  | { type: 'toggleAdvice'; advice: AdviceId }
  | { type: 'setComeBackDays'; days: number }
  | { type: 'sendReply' }
  | { type: 'reset' }

export const emptyConsultation = (): Consultation => ({
  zones: [],
  pain: null,
  duration: null,
  symptoms: [],
  confirmedAt: null,
  reply: { medicines: [], advice: [], comeBackDays: 3 },
})

export const initialState = (): FlowState => ({ step: 'welcome', consultation: emptyConsultation() })

export const newMedicine = (id: string): Medicine => ({
  id,
  form: 'tablet',
  color: 'white',
  amount: 1,
  times: ['morning', 'night'],
  food: 'after',
  days: 5,
})

const ORDER: Step[] = ['welcome', ...PATIENT_STEPS, 'handoff', 'doctor', 'answer']

const toggle = <T,>(list: T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item]

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(n)))

/** Whether the patient may move on from a step. Symptoms are optional. */
export function canAdvance(state: FlowState): boolean {
  const c = state.consultation
  switch (state.step) {
    case 'where':
      return c.zones.length > 0
    case 'pain':
      return c.pain !== null
    case 'duration':
      return c.duration !== null
    default:
      return true
  }
}

/** A reply can be shown once it holds at least one instruction. */
export const hasReply = (c: Consultation) => c.reply.medicines.length + c.reply.advice.length > 0

export function flowReducer(state: FlowState, action: FlowAction): FlowState {
  const c = state.consultation
  const r = c.reply
  const withC = (patch: Partial<Consultation>): FlowState => ({ ...state, consultation: { ...c, ...patch } })
  const withR = (patch: Partial<Consultation['reply']>): FlowState => withC({ reply: { ...r, ...patch } })

  switch (action.type) {
    case 'start':
      return { step: 'where', consultation: emptyConsultation() }
    case 'toggleZone':
      return withC({ zones: toggle(c.zones, action.zone) })
    case 'setPain':
      return withC({ pain: action.pain })
    case 'setDuration':
      return withC({ duration: action.duration })
    case 'toggleSymptom':
      return withC({ symptoms: toggle(c.symptoms, action.symptom) })
    case 'next': {
      if (!canAdvance(state)) return state
      const i = ORDER.indexOf(state.step)
      return { ...state, step: ORDER[Math.min(i + 1, ORDER.length - 1)] }
    }
    case 'back': {
      const i = ORDER.indexOf(state.step)
      return { ...state, step: ORDER[Math.max(i - 1, 0)] }
    }
    case 'goTo':
      return { ...state, step: action.step }
    case 'confirm':
      return { step: 'handoff', consultation: { ...c, confirmedAt: action.at } }
    case 'addMedicine':
      return withR({ medicines: [...r.medicines, newMedicine(action.id)] })
    case 'updateMedicine':
      return withR({
        medicines: r.medicines.map((m) => {
          if (m.id !== action.id) return m
          const next = { ...m, ...action.patch }
          next.days = clamp(next.days, 1, 30)
          return next
        }),
      })
    case 'removeMedicine':
      return withR({ medicines: r.medicines.filter((m) => m.id !== action.id) })
    case 'toggleAdvice':
      return withR({ advice: toggle(r.advice, action.advice) })
    case 'setComeBackDays':
      return withR({ comeBackDays: clamp(action.days, 1, 14) })
    case 'sendReply':
      return hasReply(c) ? { ...state, step: 'answer' } : state
    case 'reset':
      return initialState()
  }
}
