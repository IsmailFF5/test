import { describe, expect, it } from 'vitest'
import { durationFromFingers } from './catalog'
import { flowReducer, initialState, type FlowAction, type FlowState } from './flow'
import { medicineText, replyText, summaryLines, summaryText } from './summary'

const run = (actions: FlowAction[], s: FlowState = initialState()) => actions.reduce(flowReducer, s)

describe('flowReducer', () => {
  it('walks a full consultation to the hand-off', () => {
    const s = run([
      { type: 'start' },
      { type: 'toggleZone', zone: 'lowerBelly' },
      { type: 'next' },
      { type: 'setPain', pain: 4 },
      { type: 'next' },
      { type: 'setDuration', duration: 'd3' },
      { type: 'next' },
      { type: 'toggleSymptom', symptom: 'fever' },
      { type: 'next' },
      { type: 'confirm', at: 0 },
    ])
    expect(s.step).toBe('handoff')
    expect(s.consultation).toMatchObject({ zones: ['lowerBelly'], pain: 4, duration: 'd3', symptoms: ['fever'] })
  })

  it('blocks moving on until the step is answered', () => {
    expect(run([{ type: 'start' }, { type: 'next' }]).step).toBe('where')
  })

  it('toggles zones on and off', () => {
    const s = run([{ type: 'start' }, { type: 'toggleZone', zone: 'head' }, { type: 'toggleZone', zone: 'head' }])
    expect(s.consultation.zones).toEqual([])
  })

  it('needs at least one instruction before showing the reply', () => {
    expect(run([{ type: 'goTo', step: 'doctor' }, { type: 'sendReply' }]).step).toBe('doctor')
    expect(run([{ type: 'goTo', step: 'doctor' }, { type: 'toggleAdvice', advice: 'rest' }, { type: 'sendReply' }]).step).toBe('answer')
  })

  it('adds, edits and removes medicines', () => {
    let s = run([
      { type: 'addMedicine', id: 'a' },
      { type: 'addMedicine', id: 'b' },
      { type: 'updateMedicine', id: 'a', patch: { form: 'syrup', days: 99 } },
    ])
    expect(s.consultation.reply.medicines[0]).toMatchObject({ form: 'syrup', days: 30 })
    s = flowReducer(s, { type: 'removeMedicine', id: 'b' })
    expect(s.consultation.reply.medicines.map((m) => m.id)).toEqual(['a'])
  })

  it('clamps follow-up days to 1–14', () => {
    expect(run([{ type: 'setComeBackDays', days: 40 }]).consultation.reply.comeBackDays).toBe(14)
    expect(run([{ type: 'setComeBackDays', days: 0 }]).consultation.reply.comeBackDays).toBe(1)
  })
})

describe('durationFromFingers', () => {
  it('maps counted days to durations', () => {
    expect([1, 2, 3, 4, 5].map(durationFromFingers)).toEqual(['today', 'd2', 'd3', 'd5', 'd5'])
  })
})

describe('summary', () => {
  const s = run([
    { type: 'start' },
    { type: 'toggleZone', zone: 'lowerBelly' },
    { type: 'toggleZone', zone: 'head' },
    { type: 'setPain', pain: 4 },
    { type: 'setDuration', duration: 'd3' },
    { type: 'toggleSymptom', symptom: 'fever' },
    { type: 'toggleSymptom', symptom: 'vomiting' },
    { type: 'addMedicine', id: 'a' },
    { type: 'updateMedicine', id: 'a', patch: { color: 'red', amount: 2, times: ['night', 'morning'] } },
    { type: 'toggleAdvice', advice: 'comeBack' },
  ]).consultation

  it('builds doctor-readable lines in English', () => {
    expect(summaryLines(s, 'en').map((l) => l.value)).toEqual([
      'Lower abdomen, Head',
      '4/5 · severe',
      'for 3 days',
      'fever / chills, vomiting',
    ])
  })

  it('translates to French', () => {
    expect(summaryLines(s, 'fr')[0].value).toBe('Bas du ventre, Tête')
  })

  it('describes a prescription line precisely', () => {
    expect(medicineText(s.reply.medicines[0], 'en')).toBe('Tablet (red) · 2 tablet · morning, night · after meals · 5 days')
  })

  it('lists medicines then advice', () => {
    expect(replyText(s, 'en')[1]).toBe('Come back for a check-up (3 days)')
  })

  it('includes the plan and the not-a-diagnosis note', () => {
    const text = summaryText(s, 'en')
    expect(text).toContain('Treatment plan')
    expect(text).toContain('not a diagnosis')
  })
})
