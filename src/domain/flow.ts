import type {
  BodyZoneId,
  Consultation,
  DoseTime,
  DurationId,
  PainLevel,
  ReplyId,
  SymptomId,
} from './types'

/**
 * The consultation is a small state machine. Keeping it as a pure reducer
 * makes every transition testable and the UI a thin layer on top.
 */

export const PATIENT_STEPS = ['where', 'pain', 'duration', 'symptoms', 'confirm'] as const

export type Step = 'welcome' | (typeof PATIENT_STEPS)[number] | 'doctor' | 'answer'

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
  | { type: 'toggleReply'; reply: ReplyId }
  | { type: 'toggleDose'; time: DoseTime }
  | { type: 'setComeBackDays'; days: number }
  | { type: 'sendReply' }
  | { type: 'reset' }

export const emptyConsultation = (): Consultation => ({
  zones: [],
  pain: null,
  duration: null,
  symptoms: [],
  confirmedAt: null,
  reply: { items: [], doseTimes: [], comeBackDays: 3 },
})

export const initialState = (): FlowState => ({ step: 'welcome', consultation: emptyConsultation() })

const ORDER: Step[] = ['welcome', ...PATIENT_STEPS, 'doctor', 'answer']

const toggle = <T,>(list: T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item]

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

export function flowReducer(state: FlowState, action: FlowAction): FlowState {
  const c = state.consultation
  const withC = (patch: Partial<Consultation>): FlowState => ({
    ...state,
    consultation: { ...c, ...patch },
  })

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
      return { step: 'doctor', consultation: { ...c, confirmedAt: action.at } }
    case 'toggleReply':
      return withC({ reply: { ...c.reply, items: toggle(c.reply.items, action.reply) } })
    case 'toggleDose':
      return withC({ reply: { ...c.reply, doseTimes: toggle(c.reply.doseTimes, action.time) } })
    case 'setComeBackDays':
      return withC({
        reply: { ...c.reply, comeBackDays: Math.max(1, Math.min(14, Math.round(action.days))) },
      })
    case 'sendReply':
      return c.reply.items.length > 0 ? { ...state, step: 'answer' } : state
    case 'reset':
      return initialState()
  }
}
