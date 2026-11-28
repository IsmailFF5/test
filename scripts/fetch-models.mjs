// Downloads the MediaPipe models into /public/models so they are precached by
// the service worker and the app works offline. Run once: `npm run models`.
// If skipped, the app loads the models from Google's CDN on first use and caches them.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'

const MODELS = {
  'hand_landmarker.task':
    'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
  'pose_landmarker_lite.task':
    'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
}

mkdirSync('public/models', { recursive: true })
for (const [name, url] of Object.entries(MODELS)) {
  const path = `public/models/${name}`
  if (existsSync(path)) {
    console.log(`[signbridge] ${name} already present`)
    continue
  }
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to download ${name}: ${res.status}`)
  writeFileSync(path, Buffer.from(await res.arrayBuffer()))
  console.log(`[signbridge] downloaded ${name}`)
}
