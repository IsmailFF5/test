# Architecture

## Overview

SignBridge is a single-page web app that runs entirely in the phone's browser. There is no backend: consultations happen in places with weak or no connectivity, and medical information should not leave the device.

```mermaid
flowchart LR
  subgraph P["Patient side — pictures only"]
    A[Body map / camera touch] --> S
    B[Pain faces / finger count] --> S
    C[Suns & moons / finger count] --> S
    D[Animated symptom cards] --> S
  end
  S[(Consultation state<br/>flowReducer)] --> E[Visual confirmation ✓ / ✗]
  E --> F[Doctor summary<br/>EN / FR / AR]
  F --> G[Picture reply composer]
  G --> H[Patient sees reply as pictures]
```

## Layers

| Layer | Folder | Responsibility |
|---|---|---|
| Domain | `src/domain` | Types, vocabulary in 3 languages, the consultation state machine, summary generation. Pure TypeScript, no React. |
| Vision | `src/vision` | `geometry.ts`: pure gesture rules on landmarks. `useVision.ts`: camera + MediaPipe lifecycle. |
| Components | `src/components` | Reusable UI: SVG pictograms, body map, camera panel, "watch me" demos. |
| Screens | `src/screens` | One file per phase: welcome, patient steps, doctor views. |

The UI depends on the domain; the domain depends on nothing. This keeps the core logic testable and lets us change the interface freely.

## Consultation state machine

`flowReducer` (in `src/domain/flow.ts`) owns all state:

```
welcome → where → pain → duration → symptoms → confirm → doctor → answer
                                   ↑___________ ✗ ________|
```

- `canAdvance` guards each step (a zone, a pain level and a duration are required; symptoms are optional).
- The patient must confirm (✓) before anything reaches the doctor view — the patient stays in control of what is communicated.
- The doctor's reply is part of the same consultation object, so the answer screen is a pure rendering of it.

## Gesture recognition (camera layer)

We use MediaPipe **Pose Landmarker (lite)** for body touch and **Hand Landmarker** for finger counting, both running on-device via WebAssembly/WebGL at ~20 fps.

On top of the landmarks we use **geometric rules instead of a trained classifier**. This was deliberate: our users often do not know any standard sign language, so there is no dataset that represents them. Pointing and counting are universal and need no training.

### Body touch → zone

1. Pick the pointing hand: the index fingertip whose wrist is raised.
2. Build a body-relative frame: origin between the shoulders; `v` runs down the torso (0 = shoulders, 1 = hips); `u` runs across, scaled by shoulder width, positive towards the **patient's** left.
3. Classify by thresholds on `(u, v)`; above the shoulders, use distance to eye/ear/mouth landmarks for the face zones.

Because `u` is computed from the patient's own left shoulder, the result is correct whether or not the camera image is mirrored. The frame is scale-invariant, so distance to the camera does not matter.

### Finger counting

A finger is extended when its tip is ≥ 12 % farther from the wrist than its middle joint (PIP). Comparing distances rather than y-coordinates makes it rotation-invariant. The thumb uses its distance from the pinky base.

### Hold-to-select

`dwellStep` only emits a value after it has been stable for 1.2 s, displayed as a filling ring. This filters hands passing over the body and makes selection deliberate. It triggers exactly once per hold.

All three functions are pure and covered by unit tests (`src/vision/geometry.test.ts`), including a mirrored-image case.

## Offline & privacy

- `vite-plugin-pwa` generates a service worker that precaches the app, fonts and the MediaPipe WebAssembly runtime (copied from `node_modules` by `scripts/copy-wasm.mjs`).
- `npm run models` vendors the landmark models into `public/models` so they are precached too; otherwise they are cached on first use.
- Video frames are only passed to the in-browser model. Nothing is uploaded or stored; only the selected answer enters the app state. The only persisted value is the doctor's language preference.

## Design decisions

| Decision | Why |
|---|---|
| Pictures first, camera optional | The full flow works by touch alone; the camera is a bonus, so a bad light or an old phone never blocks a consultation. |
| Rules over ML for gestures | No dataset exists for rural home signs; rules work on anyone immediately and are explainable. |
| Patient confirmation step | In medicine a wrong message is costly; the patient validates before the doctor sees anything. |
| Web app, not native | Runs on any phone, installs in one tap, no store, easy to update between campaigns. |
| No backend | Works offline; no medical data leaves the device. |
| Three doctor languages | French and Arabic are the working languages of Moroccan healthcare. |

## Testing

```bash
npm test
```

- `src/domain/flow.test.ts`: full consultation walk-through, step guards, reply validation, summaries in French/English.
- `src/vision/geometry.test.ts`: finger counting (incl. rotated hand), 10 body zones, mirrored image, dwell timing.

## Known limitations

- Zone thresholds were tuned on synthetic and team data, not yet on patients; the pilot will calibrate them.
- Pictogram comprehension must be validated with the target users.
- Finger counting assumes one hand facing the camera.
