# Architecture

## Overview

SignBridge is a single-page web app that runs entirely in the phone's browser. There is no backend: consultations happen where connectivity is weak, and medical information should not leave the device.

```mermaid
flowchart LR
  subgraph P["Patient mode — pictures only"]
    A[Body map + head panel] --> S
    B[Pain gauge / finger count] --> S
    C[Day strip / finger count] --> S
    D[Symptom pictograms] --> S
  end
  S[(Consultation state<br/>flowReducer)] --> E[Confirm ✓/✗ or 👍/👎]
  E --> H[Hand-off]
  H --> F["Doctor mode — summary EN/FR/AR"]
  F --> G[Visual prescription + advice]
  G --> R[Patient sees picture schedule]
```

## Layers

| Layer | Folder | Responsibility |
|---|---|---|
| Domain | `src/domain` | Types, vocabulary and UI text in 3 languages, the consultation state machine, summary generation. Pure TypeScript, no React. |
| Vision | `src/vision` | `geometry.ts`: pure gesture rules. `useHandReader.ts`: camera + MediaPipe lifecycle, quality checks, smoothing, hold-to-select. |
| Components | `src/components` | Body map, icon system, medicine visuals, camera sheet, shared step layout. |
| Screens | `src/screens` | Welcome, patient steps, hand-off and doctor mode, patient answer, accuracy test. |

The UI depends on the domain, and the domain depends on nothing, so the core logic is testable and the interface can change freely.

## Consultation state machine

```
welcome → where → pain → duration → symptoms → confirm → handoff → doctor → answer
                                   ↑___________ ✗ / 👎 ______|
```

- `canAdvance` guards each step: a zone, a pain level and a duration are required. Symptoms are optional.
- The patient must confirm before anything reaches doctor mode, so the patient controls what is communicated.
- The doctor's reply (`medicines[]`, `advice[]`, `comeBackDays`) lives in the same consultation object, so the patient's answer screen is a pure rendering of it.

## Prescription model

```ts
interface Medicine {
  form: 'tablet' | 'capsule' | 'syrup' | 'drops'
  color: 'white' | 'red' | 'yellow' | 'blue' | 'green' | 'pink' // matches the real medicine
  amount: number            // per dose: ½, 1, 2 … (spoons / drops for liquids)
  times: ('morning' | 'noon' | 'night')[]
  food: 'before' | 'with' | 'after' | 'any'
  days: number              // 1–30
}
```

The patient sees each medicine drawn in its real colour, a sunrise/sun/moon grid with the number of units, the meal order as a picture sequence (medicine → meal, or meal → medicine), the days to take it and a crossed-out medicine for "stop". Doctors get the same plan as text for the record.

## Hand reading (MediaPipe)

MediaPipe **Hand Landmarker** runs on-device (WebAssembly, GPU delegate with CPU fallback) at ~20 fps. For each frame:

1. **Quality checks**: hand present with detection confidence ≥ 0.7, and large enough in the frame (bounding box ≥ 18 % of the image), otherwise the guidance "show your hand" / "come closer".
2. **Reading**:
   - *Finger count*: a finger is extended when its tip is ≥ 12 % farther from the wrist than its middle joint. Comparing distances (not y-coordinates) makes it rotation-invariant. The thumb uses its distance from the pinky base.
   - *Thumbs up / down*: four fingers folded, thumb extended, and its base → tip direction clearly vertical.
3. **Smoothing**: majority vote over the last 10 frames (≥ 60 % share), so one misread frame cannot change the answer.
4. **Hold-to-select**: the smoothed answer must stay stable for 1 s (a filling ring), then the selection fires exactly once, with a vibration.

Why rules rather than a trained classifier: our users mostly do not know a standard sign language, so no dataset represents them. Counting and thumbs are universal, need no training data and are explainable.

### Measuring accuracy

`/#eval` is a built-in test bench. A tester shows a known number of fingers, presses Record, and 40 frames are logged, together with the answer the app would finally select. The page reports **frame accuracy**, **final-answer accuracy** and a **confusion matrix**, and exports CSV. Results are stored locally only.

## Offline & privacy

- `vite-plugin-pwa` precaches the app, icons, fonts and the MediaPipe WebAssembly runtime (copied from `node_modules` by `scripts/copy-wasm.mjs`).
- `npm run models` vendors the hand model into `public/models` so it is precached too. Otherwise it is cached on first use.
- Video frames are only passed to the in-browser model. The only persisted values are the interface language and, on the test bench, test results.

## Design decisions

| Decision | Why |
|---|---|
| Full-body medical pictograms (Health Icons, CC0) | Readable without literacy, adult and professional, consistent with hospital signage. |
| Patient mode vs doctor mode | Warm, wordless screens for the patient; a clinical, text-rich view for the doctor; a hand-off screen in between. |
| Pain tied to the patient's body zone | "How much does *this* hurt" is concrete; abstract face scales were designed for children. |
| Day strip for duration | Time is abstract; counting days back from today is concrete and matches finger counting. |
| Camera optional, full-screen, explained | Every step works by touch; the camera adds a natural input without blocking anyone. |
| Visual prescription | Wrong dosing after a consultation is a real risk for patients who cannot read labels. |
| No backend | Works offline; no medical data leaves the device. |

## Testing

```bash
npm test
```

- `src/domain/flow.test.ts`: full consultation, step guards, medicines add/edit/remove, reply validation, summaries in English and French.
- `src/vision/geometry.test.ts`: finger counting (incl. rotated hand), thumbs up/down, smoothing, hand size, body-touch zones (roadmap) and dwell timing.

## Known limitations

- Pictogram comprehension and finger-count accuracy must be validated with real patients (pilot planned).
- Finger counting assumes one hand facing the camera.
- Body-touch geometry is implemented and tested but not yet exposed in the interface (it needs the doctor to hold the phone).
