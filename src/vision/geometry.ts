import type { BodyZoneId } from '../domain/types'

/**
 * Rule-based gesture understanding on top of MediaPipe landmarks.
 * No training data is needed: it works on any person out of the box,
 * which matters for patients who never learned a formal sign language.
 */

export interface Point {
  x: number
  y: number
  visibility?: number
}

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const sub = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y })
const dot = (a: Point, b: Point) => a.x * b.x + a.y * b.y
const mid = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

// MediaPipe hand landmark indices.
const WRIST = 0
const THUMB = { ip: 3, tip: 4 }
const FINGERS = [
  { pip: 6, tip: 8 }, // index
  { pip: 10, tip: 12 }, // middle
  { pip: 14, tip: 16 }, // ring
  { pip: 18, tip: 20 }, // pinky
]
const INDEX_MCP = 5
const PINKY_MCP = 17

/**
 * Counts raised fingers on one hand (0–5).
 * Rotation-invariant: a finger is extended when its tip is clearly farther
 * from the wrist than its middle joint, whatever the hand orientation.
 */
export function countFingers(hand: Point[]): number {
  if (hand.length < 21) return 0
  const wrist = hand[WRIST]
  let count = 0
  for (const f of FINGERS) {
    if (dist(wrist, hand[f.tip]) > dist(wrist, hand[f.pip]) * 1.12) count++
  }
  // Thumb: extended when its tip moves away from the palm (pinky side).
  const palmWidth = dist(hand[INDEX_MCP], hand[PINKY_MCP])
  const thumbOut =
    dist(hand[THUMB.tip], hand[PINKY_MCP]) > dist(hand[THUMB.ip], hand[PINKY_MCP]) * 1.05 &&
    dist(hand[THUMB.tip], hand[INDEX_MCP]) > palmWidth * 0.55
  if (thumbOut) count++
  return count
}

// MediaPipe pose landmark indices.
const P = {
  nose: 0,
  leftEye: 2,
  rightEye: 5,
  leftEar: 7,
  rightEar: 8,
  mouthL: 9,
  mouthR: 10,
  leftShoulder: 11,
  rightShoulder: 12,
  leftWrist: 15,
  rightWrist: 16,
  leftIndex: 19,
  rightIndex: 20,
  leftHip: 23,
  rightHip: 24,
}

/**
 * Picks the pointing fingertip: the hand that is raised towards the body
 * (higher wrist) rather than hanging at the side.
 */
export function pointingTip(pose: Point[]): Point | null {
  if (pose.length < 25) return null
  const l = pose[P.leftIndex]
  const r = pose[P.rightIndex]
  const lv = l.visibility ?? 1
  const rv = r.visibility ?? 1
  if (lv < 0.4 && rv < 0.4) return null
  if (lv < 0.4) return r
  if (rv < 0.4) return l
  return pose[P.leftWrist].y < pose[P.rightWrist].y ? l : r
}

/**
 * Maps a fingertip to the body zone it touches, in a body-relative frame:
 * origin between the shoulders, v runs down the torso (0 = shoulders,
 * 1 = hips), u runs across (+1 ≈ one shoulder-width towards the patient's left).
 * Using the patient's own left/right keeps it correct whether or not the
 * camera image is mirrored.
 */
export function touchedZone(pose: Point[], tip: Point | null = pointingTip(pose)): BodyZoneId | null {
  if (!tip || pose.length < 25) return null
  const ls = pose[P.leftShoulder]
  const rs = pose[P.rightShoulder]
  const shoulders = mid(ls, rs)
  const hips = mid(pose[P.leftHip], pose[P.rightHip])
  const width = dist(ls, rs)
  const torso = dist(shoulders, hips)
  if (width < 1e-3 || torso < 1e-3) return null

  const down = sub(hips, shoulders)
  const across = sub(ls, rs)
  const rel = sub(tip, shoulders)
  const v = dot(rel, down) / (torso * torso)
  const u = dot(rel, across) / (width * width)

  // Head region: use the face landmarks for finer zones.
  if (v < -0.12) {
    const near = (i: number) => dist(tip, pose[i]) / width
    const eyes = Math.min(near(P.leftEye), near(P.rightEye))
    const ears = Math.min(near(P.leftEar), near(P.rightEar))
    const mouth = near(P.mouthL) < near(P.mouthR) ? near(P.mouthL) : near(P.mouthR)
    const best = Math.min(eyes, ears, mouth)
    if (best < 0.18) return best === eyes ? 'eyes' : best === ears ? 'ears' : 'teeth'
    if (Math.abs(u) > 0.9) return null
    return 'head'
  }
  if (Math.abs(u) > 0.62) {
    if (v > 1.05) return u > 0 ? 'leftLeg' : 'rightLeg'
    return u > 0 ? 'leftArm' : 'rightArm'
  }
  if (v < 0.08) return 'throat'
  if (v < 0.45) return 'chest'
  if (v < 0.7) return 'upperBelly'
  if (v < 1.05) return 'lowerBelly'
  return u > 0 ? 'leftLeg' : 'rightLeg'
}

/**
 * Hold-to-select: a reading only counts once it has been stable for
 * `holdMs`. This filters out hands passing over the body and makes the
 * interaction deliberate. Returns the updated tracker state.
 */
export interface Dwell<T> {
  value: T | null
  since: number
  progress: number
  /** Selection already emitted for the current value. */
  fired: boolean
  /** True on exactly one step: the moment the hold completes. */
  trigger: boolean
}

export const dwellInit = <T,>(): Dwell<T> => ({
  value: null,
  since: 0,
  progress: 0,
  fired: false,
  trigger: false,
})

export function dwellStep<T>(d: Dwell<T>, value: T | null, now: number, holdMs = 1200): Dwell<T> {
  if (value === null) return dwellInit<T>()
  if (value !== d.value) return { value, since: now, progress: 0, fired: false, trigger: false }
  const progress = Math.min(1, (now - d.since) / holdMs)
  const done = progress >= 1
  return { ...d, progress, trigger: done && !d.fired, fired: d.fired || done }
}

/* ---------- Thumbs up / down (confirm or correct) ---------- */

export type Thumb = 'up' | 'down'

/**
 * Thumbs up / down: the four fingers are folded, the thumb is extended,
 * and its direction (base → tip) is clearly vertical in the image.
 */
export function thumbGesture(hand: Point[]): Thumb | null {
  if (hand.length < 21) return null
  const wrist = hand[WRIST]
  const folded = FINGERS.every((f) => dist(wrist, hand[f.tip]) < dist(wrist, hand[f.pip]) * 1.12)
  if (!folded) return null
  const base = hand[2]
  const tip = hand[THUMB.tip]
  const palmWidth = dist(hand[INDEX_MCP], hand[PINKY_MCP])
  const v = sub(tip, base)
  const len = Math.hypot(v.x, v.y)
  if (len < palmWidth * 0.6) return null
  if (v.y < -0.6 * len) return 'up'
  if (v.y > 0.6 * len) return 'down'
  return null
}

/* ---------- Reading quality and smoothing ---------- */

/** Size of the hand in the frame (0–1, largest side of its bounding box). */
export function handSize(hand: Point[]): number {
  if (!hand.length) return 0
  const xs = hand.map((p) => p.x)
  const ys = hand.map((p) => p.y)
  return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
}

/** Minimum hand size for a reliable reading; smaller means "come closer". */
export const MIN_HAND_SIZE = 0.18

/**
 * Majority vote over the last frames: one misread frame cannot change the
 * answer. Returns null until one value holds a clear majority.
 */
export function majority<T>(values: (T | null)[], minShare = 0.6): T | null {
  if (!values.length) return null
  const counts = new Map<T, number>()
  for (const v of values) if (v !== null) counts.set(v, (counts.get(v) ?? 0) + 1)
  let best: T | null = null
  let n = 0
  for (const [v, c] of counts) if (c > n) [best, n] = [v, c]
  return n / values.length >= minShare ? best : null
}
