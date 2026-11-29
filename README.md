# SignBridge

**Visual consultations for Deaf and non-literate patients.**
A phone web app that lets a patient *show* a doctor where it hurts, how much, since when and what else they feel, using medical pictograms, touch and hand gestures. The doctor answers with a **visual prescription** the patient can follow without reading. No sign-language training, no reading and no internet needed.

> neoCedrus Hackathon 2026 · Theme: *Tech for Inclusivity* · Al Akhawayn University

---

## Why we built it

Last week our team volunteered at a medical campaign in rural Morocco. Doctors struggled to understand Deaf patients, and patients struggled to describe their symptoms. Most of these patients cannot read or write, and many never learned a formal sign language. They communicate with home signs, pointing and miming.

| Theme question | Our answer |
|---|---|
| **Who is left out?** | Deaf patients in rural areas, often non-literate, during medical consultations and campaigns. |
| **What stands in the way?** | Language (no shared sign language, no interpreter), literacy (text-based tools don't work) and access (weak or no internet). |
| **What can we build?** | A visual, offline phone app: the patient answers with pictures and gestures, the doctor gets a clear written summary and answers with a picture-based prescription. |

## How a consultation works

**Patient mode** (warm, calm screens, no reading needed)

1. **Where does it hurt?** Tap an adult body map (front/back). The head opens a panel for eyes, ears, teeth/mouth and throat.
2. **How much?** A five-level gauge. The patient's own pain zone glows stronger as the level rises. Or show 1–5 fingers to the camera.
3. **Since when?** A strip of days, from today back to a week, plus "a month or more". Or count the days on the fingers.
4. **Anything else?** Nine symptoms shown as full-body pictograms (fever, cough, breathing difficulty, nausea, vomiting, diarrhea, dizziness, fatigue, rash).
5. **Is this right?** The answers are shown back as pictures. ✓ / ✗, or 👍 / 👎 to the camera. Nothing reaches the doctor without the patient's approval.

**Hand-off.** A clear screen shows the phone passing from the patient to the doctor.

**Doctor mode** (clinical style, text in English, French or Arabic)

6. **Summary**: body diagram, location, intensity, duration and symptoms, ready to copy or print.
7. **Visual prescription**: for each medicine, its form (tablet, capsule, syrup, drops), its **real colour**, how many per dose, morning/noon/night, before/with/after meals, and for how many days.
8. **Advice**: water, rest, come back in *N* days, go to the hospital.

**Back to the patient.** A picture schedule: each medicine in its colour, sunrise/sun/moon columns with the number of pills, meal order shown with pictures, the days to take it and a crossed-out medicine for "stop".

## Guidance without reading

- A **short caption** on each step for the doctor or the person helping (in the chosen language).
- If nothing happens for 4 seconds, everything that can be touched **highlights**, with a tapping hand.
- **One task per screen**, large targets, a clear progress bar, and a big "next" arrow that only lights up once the step is answered.

## Answering with the hand (MediaPipe)

The camera is optional and opens full-screen from a clearly labelled **"Answer with the hand"** button.

- **Finger counting** (1–5) for pain level and number of days. **Thumbs up / down** to confirm or correct.
- An animated demonstration shows what to do. The phone shows what it understood in large type, and a ring fills while the patient holds still (1 s).
- **Reliability**: quality checks (detection confidence ≥ 0.7, hand large enough, otherwise "come closer"), a **majority vote over the last 10 frames**, then hold-to-select.
- **Measured, not claimed**: an accuracy test page (`/#eval`) logs per-frame readings and final answers per tester and builds a **confusion matrix**. Results can be exported as CSV.
- Runs **on the phone** (WebAssembly, GPU with CPU fallback). Frames never leave the device. The model preloads in the background so the camera opens instantly.

## Inclusive and professional design

- **Health Icons** (CC0, healthicons.org): open medical pictograms designed for public-health tools, showing full-body adult figures, in the style of hospital signage.
- **Distinct patient and doctor modes** (warm vs clinical colours, a "Patient" / "Doctor" badge with icons).
- Colour is never the only signal (check badges, pips, sizes). **Atkinson Hyperlegible** font (Braille Institute). Haptic feedback. Reduced-motion support. Keyboard and screen-reader labels. RTL Arabic.
- **Flip-screen** button so the doctor's view can face the patient across the table.
- **Communication aid, not a diagnosis**, stated on every summary.

## Engineering

- **Offline-first PWA**: installable, with the app, icons, fonts and MediaPipe runtime precached by a service worker.
- **No backend, private by design**: only the chosen answers are kept in memory, and nothing is uploaded.
- **Pure, tested core**: the consultation is a reducer-driven state machine, and gestures, smoothing and summaries are pure functions. **36 unit tests.**

Architecture and design decisions: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS · MediaPipe Tasks Vision (Hand Landmarker) · vite-plugin-pwa (Workbox) · Vitest · Health Icons (CC0)

## Run it

```bash
npm install
npm run models   # optional: download the hand model for full offline use
npm run dev
npm test
npm run build
```

Phones only allow the camera on **HTTPS**: use the deployed link (Vercel) to test on a phone.
Accuracy test: open `/#eval` on the deployed link.

## Project structure

```
src/
  domain/        consultation state machine, vocabulary & UI text (EN/FR/AR), summaries
  vision/        MediaPipe hand reader + pure gesture geometry (fingers, thumbs, smoothing)
  components/    body map, icons, medicine visuals, camera sheet, shared UI
  screens/       welcome, patient steps, hand-off, doctor mode, patient answer, accuracy test
  assets/        vendored Health Icons (CC0)
scripts/         copy MediaPipe wasm, fetch the hand model for offline use
docs/            architecture and design decisions
```

## Roadmap

- **Pilot** at our club's next rural medical campaign: test pictogram comprehension with patients and adjust.
- **Pointing where it hurts** with the doctor filming the patient (back camera + pose landmarks; geometry already implemented and tested).
- **Helper mode**: a relative records the patient's personal home signs (few-shot recognition).
- More languages on the doctor side (Tamazight, Darija), printable picture prescriptions.

## Team

_Add names and roles here._

## License

MIT. Icons: Health Icons, CC0 1.0.
