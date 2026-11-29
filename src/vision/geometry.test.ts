import { describe, expect, it } from 'vitest'
import { countFingers, dwellInit, dwellStep, handSize, majority, thumbGesture, touchedZone, type Point } from './geometry'

/** Synthetic upright hand: `up` lists which of the five fingers are raised. */
function hand(up: [boolean, boolean, boolean, boolean, boolean]): Point[] {
  const pts: Point[] = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.9 }))
  pts[0] = { x: 0.5, y: 0.9 } // wrist
  // Thumb (1–4)
  pts[2] = { x: 0.42, y: 0.8 }
  pts[3] = { x: 0.38, y: 0.75 }
  pts[4] = up[0] ? { x: 0.3, y: 0.68 } : { x: 0.47, y: 0.73 }
  const xs = [0.45, 0.5, 0.55, 0.6]
  xs.forEach((x, i) => {
    const base = 5 + i * 4
    pts[base] = { x, y: 0.7 } // MCP
    pts[base + 1] = { x, y: 0.6 } // PIP
    pts[base + 2] = { x, y: 0.52 } // DIP
    pts[base + 3] = up[i + 1] ? { x, y: 0.45 } : { x, y: 0.72 } // TIP
  })
  return pts
}

describe('countFingers', () => {
  it('counts an open hand as 5', () => {
    expect(countFingers(hand([true, true, true, true, true]))).toBe(5)
  })
  it('counts a fist as 0', () => {
    expect(countFingers(hand([false, false, false, false, false]))).toBe(0)
  })
  it('counts index + middle as 2', () => {
    expect(countFingers(hand([false, true, true, false, false]))).toBe(2)
  })
  it('is invariant to rotating the hand upside down', () => {
    const rotated = hand([false, true, true, true, false]).map((p) => ({ x: 1 - p.x, y: 1 - p.y }))
    expect(countFingers(rotated)).toBe(3)
  })
})

/** Synthetic standing person facing the camera (not mirrored). */
function pose(tip: Point, mirror = false): Point[] {
  const p: Point[] = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.9 }))
  p[0] = { x: 0.5, y: 0.28 }
  p[2] = { x: 0.52, y: 0.26 }
  p[5] = { x: 0.48, y: 0.26 }
  p[7] = { x: 0.56, y: 0.27 }
  p[8] = { x: 0.44, y: 0.27 }
  p[9] = { x: 0.51, y: 0.31 }
  p[10] = { x: 0.49, y: 0.31 }
  p[11] = { x: 0.6, y: 0.4 } // patient's left shoulder
  p[12] = { x: 0.4, y: 0.4 }
  p[23] = { x: 0.58, y: 0.7 }
  p[24] = { x: 0.42, y: 0.7 }
  p[15] = { x: tip.x, y: tip.y + 0.03 } // left wrist raised
  p[16] = { x: 0.38, y: 0.72 } // right hand hanging
  p[19] = { ...tip, visibility: 0.9 }
  p[20] = { x: 0.38, y: 0.75, visibility: 0.9 }
  return mirror ? p.map((q) => ({ ...q, x: 1 - q.x })) : p
}

describe('touchedZone', () => {
  const cases: [string, Point][] = [
    ['chest', { x: 0.5, y: 0.48 }],
    ['upperBelly', { x: 0.5, y: 0.57 }],
    ['lowerBelly', { x: 0.5, y: 0.65 }],
    ['throat', { x: 0.5, y: 0.41 }],
    ['eyes', { x: 0.52, y: 0.265 }],
    ['ears', { x: 0.565, y: 0.27 }],
    ['teeth', { x: 0.505, y: 0.315 }],
    ['head', { x: 0.5, y: 0.19 }],
    ['leftArm', { x: 0.66, y: 0.5 }],
    ['rightArm', { x: 0.34, y: 0.5 }],
  ]
  for (const [zone, tip] of cases) {
    it(`detects ${zone}`, () => expect(touchedZone(pose(tip))).toBe(zone))
  }
  it('keeps the patient’s left/right when the image is mirrored', () => {
    expect(touchedZone(pose({ x: 0.66, y: 0.5 }, true))).toBe('leftArm')
  })
  it('returns null without a body', () => {
    expect(touchedZone([])).toBeNull()
  })
})

describe('dwellStep', () => {
  it('triggers exactly once after the hold time', () => {
    let d = dwellInit<string>()
    d = dwellStep(d, 'chest', 0)
    d = dwellStep(d, 'chest', 600)
    expect(d.progress).toBeCloseTo(0.5)
    expect(d.trigger).toBe(false)
    d = dwellStep(d, 'chest', 1200)
    expect(d.trigger).toBe(true)
    d = dwellStep(d, 'chest', 1300)
    expect(d.trigger).toBe(false)
  })
  it('restarts when the value changes', () => {
    let d = dwellStep(dwellInit<string>(), 'chest', 0)
    d = dwellStep(d, 'head', 1000)
    expect(d.progress).toBe(0)
    expect(d.value).toBe('head')
  })
})

describe('thumbGesture', () => {
  /** Fist with the thumb pointing up or down. */
  const thumb = (dir: 'up' | 'down') => {
    const h = hand([false, false, false, false, false])
    h[2] = { x: 0.42, y: 0.7 }
    h[3] = { x: 0.42, y: dir === 'up' ? 0.6 : 0.8 }
    h[4] = { x: 0.42, y: dir === 'up' ? 0.5 : 0.9 }
    return h
  }
  it('detects thumbs up', () => expect(thumbGesture(thumb('up'))).toBe('up'))
  it('detects thumbs down', () => expect(thumbGesture(thumb('down'))).toBe('down'))
  it('ignores an open hand', () => expect(thumbGesture(hand([true, true, true, true, true]))).toBeNull())
})

describe('majority', () => {
  it('ignores a single misread frame', () => {
    expect(majority([3, 3, 3, 2, 3, 3, 3, 3, 3, 3])).toBe(3)
  })
  it('returns null without a clear majority', () => {
    expect(majority([1, 2, 3, 1, 2, 3, null, null])).toBeNull()
  })
})

describe('handSize', () => {
  it('measures the largest side of the hand', () => {
    expect(handSize(hand([true, true, true, true, true]))).toBeCloseTo(0.45, 2)
  })
})
