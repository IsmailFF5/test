import { useEffect, useRef, useState } from 'react'
import type { HandLandmarker } from '@mediapipe/tasks-vision'
import {
  countFingers,
  dwellInit,
  dwellStep,
  handSize,
  majority,
  MIN_HAND_SIZE,
  thumbGesture,
  type Dwell,
  type Point,
  type Thumb,
} from './geometry'

/**
 * Reads the patient's hand with MediaPipe Hand Landmarker, entirely in the
 * browser. Frames never leave the device. Each frame goes through:
 *   1. quality checks (hand present, large enough, confident detection)
 *   2. a per-frame reading (finger count, or thumbs up / down)
 *   3. a majority vote over the last frames (smoothing)
 *   4. hold-to-select: the smoothed answer must stay stable for `holdMs`
 */

export type ReadMode = 'fingers' | 'thumbs'
export type ReadValue = number | Thumb
export type Status = 'loading' | 'ready' | 'error'
export type Guidance = 'showHand' | 'closer' | 'hold' | null

const WASM_PATH = '/mediapipe/wasm'
const MODEL = {
  local: '/models/hand_landmarker.task',
  remote: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
}
const WINDOW = 10
const MIN_SCORE = 0.7

/** Prefer the model shipped with the app (offline); fall back to the CDN. */
async function modelUrl() {
  try {
    const res = await fetch(MODEL.local, { method: 'HEAD' })
    if (res.ok && !(res.headers.get('content-type') ?? '').includes('text/html')) return MODEL.local
  } catch {
    /* fall through */
  }
  return MODEL.remote
}

let detector: Promise<HandLandmarker> | null = null

/** Loads the hand model once per session. Called early so the camera opens instantly. */
export function preloadHands(): Promise<HandLandmarker> {
  detector ??= (async () => {
    const vision = await import('@mediapipe/tasks-vision')
    const files = await vision.FilesetResolver.forVisionTasks(WASM_PATH)
    const url = await modelUrl()
    const create = (delegate: 'GPU' | 'CPU') =>
      vision.HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: url, delegate },
        runningMode: 'VIDEO',
        numHands: 1,
        minHandDetectionConfidence: 0.6,
        minTrackingConfidence: 0.6,
      })
    // Some phones have no usable WebGL: fall back to the CPU.
    return create('GPU').catch(() => create('CPU'))
  })().catch((e) => {
    detector = null
    throw e
  })
  return detector
}

/** Per-frame reading after quality checks. Exported for the accuracy test page. */
export function readFrame(hand: Point[], score: number, mode: ReadMode): { value: ReadValue | null; guidance: Guidance } {
  if (!hand.length || score < MIN_SCORE) return { value: null, guidance: 'showHand' }
  if (handSize(hand) < MIN_HAND_SIZE) return { value: null, guidance: 'closer' }
  if (mode === 'thumbs') return { value: thumbGesture(hand), guidance: null }
  const n = countFingers(hand)
  return { value: n > 0 ? n : null, guidance: null }
}

export interface ReaderState {
  status: Status
  guidance: Guidance
  dwell: Dwell<ReadValue>
  points: Point[]
}

export function useHandReader(
  mode: ReadMode,
  onSelect: (v: ReadValue) => void,
  opts: { holdMs?: number; onFrame?: (v: ReadValue | null) => void } = {},
) {
  const { holdMs = 1000, onFrame } = opts
  const videoRef = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<ReaderState>({ status: 'loading', guidance: null, dwell: dwellInit(), points: [] })
  const cb = useRef({ onSelect, onFrame })
  useEffect(() => {
    cb.current = { onSelect, onFrame }
  }, [onSelect, onFrame])

  useEffect(() => {
    let stream: MediaStream | null = null
    let raf = 0
    let cancelled = false
    let dwell = dwellInit<ReadValue>()
    const recent: (ReadValue | null)[] = []
    let last = -1

    ;(async () => {
      try {
        const [media, model] = await Promise.all([
          navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }),
          preloadHands(),
        ])
        stream = media
        const video = videoRef.current
        if (cancelled || !video) return
        video.srcObject = media
        await video.play()

        const loop = () => {
          if (cancelled) return
          raf = requestAnimationFrame(loop)
          const now = performance.now()
          if (now - last < 50 || video.readyState < 2) return // ~20 fps
          last = now

          const res = model.detectForVideo(video, now)
          const hand = (res.landmarks[0] ?? []) as Point[]
          const score = res.handedness[0]?.[0]?.score ?? 0
          const frame = readFrame(hand, score, mode)
          cb.current.onFrame?.(frame.value)

          recent.push(frame.value)
          if (recent.length > WINDOW) recent.shift()
          const smoothed = majority(recent)
          dwell = dwellStep(dwell, smoothed, now, holdMs)
          if (dwell.trigger && dwell.value !== null) {
            navigator.vibrate?.([40, 40, 80])
            cb.current.onSelect(dwell.value)
          }
          setState({
            status: 'ready',
            guidance: frame.guidance ?? (smoothed !== null ? 'hold' : null),
            dwell,
            points: hand,
          })
        }
        loop()
      } catch (err) {
        console.error('[signbridge] camera error', err)
        if (!cancelled) setState((s) => ({ ...s, status: 'error' }))
      }
    })()

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [mode, holdMs])

  return { videoRef, ...state }
}
