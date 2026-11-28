import { describe, expect, it } from 'vitest'
import { flowReducer, initialState, type FlowAction, type FlowState } from './flow'
import { replyText, summaryLines, summaryText } from './summary'

const run = (actions: FlowAction[], s: FlowState = initialState()) => actions.reduce(flowReducer, s)

describe('flowReducer', () => {
  it('walks a full consultation', () => {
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
    expect(s.step).toBe('doctor')
    expect(s.consultation).toMatchObject({ zones: ['lowerBelly'], pain: 4, duration: 'd3', symptoms: ['fever'] })
  })

  it('blocks moving on until the step is answered', () => {
    const s = run([{ type: 'start' }, { type: 'next' }])
    expect(s.step).toBe('where')
  })

  it('toggles zones on and off', () => {
    const s = run([{ type: 'start' }, { type: 'toggleZone', zone: 'head' }, { type: 'toggleZone', zone: 'head' }])
    expect(s.consultation.zones).toEqual([])
  })

  it('needs at least one reply before sending', () => {
    const s = run([{ type: 'goTo', step: 'doctor' }, { type: 'sendReply' }])
    expect(s.step).toBe('doctor')
  })

  it('clamps follow-up days to 1–14', () => {
    expect(run([{ type: 'setComeBackDays', days: 40 }]).consultation.reply.comeBackDays).toBe(14)
    expect(run([{ type: 'setComeBackDays', days: 0 }]).consultation.reply.comeBackDays).toBe(1)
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
    { type: 'toggleSymptom', symptom: 'nausea' },
    { type: 'toggleReply', reply: 'medicine' },
    { type: 'toggleDose', time: 'night' },
    { type: 'toggleDose', time: 'morning' },
  ]).consultation

  it('builds doctor-readable lines in French', () => {
    expect(summaryLines(s, 'fr').map((l) => l.value)).toEqual([
      'Bas du ventre, Tête',
      '4/5 · sévère',
      'depuis 3 jours ou plus',
      'fièvre, nausées / vomissements',
    ])
  })

  it('includes the not-a-diagnosis note', () => {
    expect(summaryText(s, 'en')).toContain('not a diagnosis')
  })

  it('orders dose times chronologically', () => {
    expect(replyText(s, 'en')).toEqual(['Take the medicine (morning, night)'])
  })
})
