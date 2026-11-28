import { useEffect, useRef, useState } from 'react'
import type { HandLandmarker, PoseLandmarker } from '@mediapipe/tasks-vision'
import type { BodyZoneId } from '../domain/types'
import { countFingers, dwellInit, dwellStep, pointingTip, touchedZone, type Dwell, type Point } from './geometry'

/**
 * Runs MediaPipe entirely in the browser. Video frames never leave the
 * device: only landmark coordinates are computed, and only the selected
 * answer (a zone or a number) is passed to the app.
 */

export type VisionMode = 'touch' | 'fingers'
export type VisionStatus = 'off' | 'loading' | 'ready' | 'error'

const WASM_PATH = '/mediapipe/wasm'
const MODELS = {
  hand: {
    local: '/models/hand_landmarker.task',
    remote:
      'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
  },
  pose: {
    local: '/models/pose_landmarker_lite.task',
    remote:
      'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
  },
}

/** Prefer models vendored with the app (offline); fall back to the CDN. */
async function modelUrl(m: { local: string; remote: string }) {
  try {
    const res = await fetch(m.local, { method: 'HEAD' })
    const type = res.headers.get('content-type') ?? ''
    if (res.ok && !type.includes('text/html')) return m.local
  } catch {
    /* offline without local copy: try remote (may be cached by the service worker) */
  }
  return m.remote
}

type Value = BodyZoneId | number
type Detector = { kind: 'hand'; model: HandLandmarker } | { kind: 'pose'; model: PoseLandmarker }

// Detectors are expensive to create: keep one of each for the whole session.
const cache: Partial<Record<'hand' | 'pose', Promise<Detector>>> = {}

function loadDetector(kind: 'hand' | 'pose'): Promise<Detector> {
  cache[kind] ??= (async () => {
    const vision = await import('@mediapipe/tasks-vision')
    const files = await vision.FilesetResolver.forVisionTasks(WASM_PATH)
    if (kind === 'hand') {
      const model = await vision.HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: await modelUrl(MODELS.hand), delegate: 'GPU' },
        runningMode: 'VIDEO',
        numHands: 1,
      })
      return { kind, model }
    }
    const model = await vision.PoseLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: await modelUrl(MODELS.pose), delegate: 'GPU' },
      runningMode: 'VIDEO',
      numPoses: 1,
    })
    return { kind, model }
  })().catch((err) => {
    delete cache[kind]
    throw err
  })
  return cache[kind]!
}

export interface VisionState {
  status: VisionStatus
  dwell: Dwell<Value>
  /** Landmarks of the current frame, normalized 0–1, for the overlay. */
  points: Point[]
  tip: Point | null
}

export function useVision(
  mode: VisionMode,
  enabled: boolean,
  onSelect: (value: Value) => void,
  holdMs = 1200,
) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<VisionState>({ status: 'off', dwell: dwellInit(), points: [], tip: null })
  const onSelectRef = useRef(onSelect)
  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    if (!enabled) return
    let stream: MediaStream | null = null
    let raf = 0
    let cancelled = false
    let dwell = dwellInit<Value>()
    let lastTs = -1

    ;(async () => {
      try {
        const [media, detector] = await Promise.all([
          navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false,
          }),
          loadDetector(mode === 'touch' ? 'pose' : 'hand'),
        ])
        stream = media
        if (cancelled) return
        const video = videoRef.current
        if (!video) return
        video.srcObject = media
        await video.play()
        setState((s) => ({ ...s, status: 'ready' }))

        const loop = () => {
          if (cancelled) return
          raf = requestAnimationFrame(loop)
          const now = performance.now()
          // ~20 fps is plenty and keeps mid-range phones cool.
          if (now - lastTs < 50 || video.readyState < 2) return
          lastTs = now

          let value: Value | null = null
          let points: Point[] = []
          let tip: Point | null = null
          if (detector.kind === 'pose') {
            const res = detector.model.detectForVideo(video, now)
            points = (res.landmarks[0] ?? []) as Point[]
            tip = pointingTip(points)
            value = touchedZone(points, tip)
          } else {
            const res = detector.model.detectForVideo(video, now)
            points = (res.landmarks[0] ?? []) as Point[]
            const n = points.length ? countFingers(points) : 0
            value = n > 0 ? n : null
          }

          dwell = dwellStep(dwell, value, now, holdMs)
          if (dwell.trigger && dwell.value !== null) {
            navigator.vibrate?.(60)
            onSelectRef.current(dwell.value)
          }
          setState({ status: 'ready', dwell, points, tip })
        }
        loop()
      } catch (err) {
        console.error('[signbridge] camera/vision error', err)
        if (!cancelled) setState((s) => ({ ...s, status: 'error' }))
      }
    })()

    return () => {
      cancelled = true
      setState({ status: 'off', dwell: dwellInit(), points: [], tip: null })
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [enabled, mode, holdMs])

  // While the camera starts, report 'loading' (derived, no extra render).
  const status: VisionStatus = !enabled ? 'off' : state.status === 'off' ? 'loading' : state.status
  return { videoRef, ...state, status }
}
