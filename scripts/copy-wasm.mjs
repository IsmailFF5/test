// Copies the MediaPipe WebAssembly runtime from node_modules into /public so the
// camera features run fully offline (no CDN needed at consultation time).
// Only the classic (non-ES-module) build is used, which halves the offline download.
import { copyFileSync, mkdirSync, rmSync } from 'node:fs'

const src = 'node_modules/@mediapipe/tasks-vision/wasm'
const dest = 'public/mediapipe/wasm'
rmSync(dest, { recursive: true, force: true })
mkdirSync(dest, { recursive: true })
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) copyFileSync(`${src}/${f}`, `${dest}/${f}`)
console.log(`[signbridge] MediaPipe wasm copied to ${dest}`)
