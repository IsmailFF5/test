# SignBridge

**Visual consultations for Deaf and non-literate patients.**
A phone web app that lets a patient *show* a doctor where it hurts, how much, since when, and what else they feel — using pictures, touch and natural gestures. No reading, no sign-language training, no internet needed.

> neoCedrus Hackathon 2026 · Theme: *Tech for Inclusivity* · Al Akhawayn University

---

## Why we built it

Last week our team volunteered at a medical campaign in rural Morocco. Doctors struggled to understand Deaf patients, and patients struggled to describe their symptoms. Most of these patients cannot read or write, and many never learned a formal sign language — they communicate with home signs, pointing and miming.

| Theme question | Our answer |
|---|---|
| **Who is left out?** | Deaf patients in rural areas, often non-literate, during medical consultations and campaigns. |
| **What stands in the way?** | Language (no shared sign language, no interpreter), literacy (text-based tools don't work), and access (weak or no internet). |
| **What can we build?** | A visual, offline phone app: the patient answers with pictures, touch and gestures; the doctor receives a clear written summary and replies in pictures. |

## What it does

1. **Where does it hurt?** — tap a body map (front/back); tapping the head zooms into eyes, ears, mouth and throat. *Or* touch your own body in front of the camera.
2. **How much?** — five faces from calm to crying, with bars that grow. *Or* hold up 1–5 fingers.
3. **Since when?** — suns for days, moons for weeks. *Or* count days on your fingers.
4. **Anything else?** — animated symptom cards that act out their meaning (a figure coughing, a thermometer rising).
5. **Is this right?** — the patient's answers replay as pictures; ✓ to confirm or ✗ to change. Nothing is sent to the doctor without the patient's approval.
6. **Doctor view** — a structured summary in French, English or Arabic, ready to copy or print.
7. **Doctor's answer in pictures** — medicine with sunrise/sun/moon dose times, rest, water, come back in *N* days (shown as suns), go to the hospital.

Before each step a **"watch me"** animation demonstrates what to do, replacing written instructions.

## Inclusive design choices

- **Zero text on the patient side.** Every question and answer is a pictogram or animation.
- **No sign language required.** Pointing, finger counting and pictures are understood across languages and literacy levels.
- **Colour is never the only signal.** Selections show a ✓ badge; pain uses face shape *and* colour *and* bar height.
- **Large touch targets** on the patient side (≥ 64 px), one action per screen, no time limits.
- **Atkinson Hyperlegible** font, designed by the Braille Institute for low-vision readers.
- **Haptic feedback** on taps (useful for Deaf users), **reduced-motion** support, full keyboard and screen-reader labels.
- **Flip-screen** button so the doctor's view faces the person across the table.
- **Modesty:** sensitive areas can be tapped on the map instead of touched on camera.
- **Communication aid, not diagnosis** — stated on every summary.

## Engineering highlights

- **Offline-first PWA** — installable from the browser; the app shell, pictograms and the MediaPipe runtime are precached by a service worker.
- **Private by design** — video frames are processed on the device and never stored or sent; only the chosen answer (e.g. `lowerBelly`) is kept.
- **Rule-based gesture layer** on MediaPipe landmarks — works on anyone without training data:
  - *Body-touch detection* maps the fingertip into a body-relative frame (shoulders → hips) and resolves the zone, independent of camera mirroring.
  - *Rotation-invariant finger counting* from hand landmarks.
  - *Hold-to-select* (1.2 s dwell with a progress ring) filters accidental readings.
- **Pure, tested core** — the consultation is a reducer-driven state machine; geometry and summaries are pure functions covered by unit tests.

See **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** for the full design.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS · MediaPipe Tasks Vision (Hand & Pose Landmarker) · vite-plugin-pwa (Workbox) · Vitest

## Run it

```bash
npm install
npm run models   # optional: download MediaPipe models for full offline use
npm run dev      # open the "Network" URL on your phone (same Wi-Fi)
```

The camera needs **HTTPS** on phones. For phone testing, deploy (e.g. `vercel`) or use the preview URL of your host.

```bash
npm test         # unit tests
npm run build    # production build + service worker
```

## Project structure

```
src/
  domain/        consultation state machine, vocabulary (EN/FR/AR), doctor summary
  vision/        MediaPipe hook + pure gesture geometry (finger count, body touch, dwell)
  components/    pictograms, body map, camera panel, "watch me" demos, shared UI
  screens/       welcome, patient steps, doctor summary & reply, patient answer
scripts/         copy MediaPipe wasm, fetch models for offline use
docs/            architecture and design decisions
```

## Roadmap

- **Pilot** at our club's next rural medical campaign; test pictogram comprehension with patients and adjust.
- **Helper mode**: a relative records the patient's personal home signs (few-shot recognition on landmarks).
- More body zones and symptoms chosen with doctors; Tamazight/Darija on the doctor side.
- Optional consultation history for follow-up visits (on-device, consent-based).

## Team

_Add names and roles here._

## License

MIT
