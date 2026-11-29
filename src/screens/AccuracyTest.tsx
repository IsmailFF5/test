import { useCallback, useEffect, useRef, useState } from 'react'
import { Skeleton } from '../components/CameraSheet'
import { useHandReader, type ReadValue } from '../vision/useHandReader'

/**
 * Accuracy test (open with #eval). A tester shows a known number of
 * fingers, presses "Record", and the app logs what it read on each frame
 * and what it would finally select. Results build a confusion matrix
 * we can report honestly in the pitch.
 */

type Trial = { expected: number; frames: (number | null)[]; selected: number | null; tester: string }

const KEY = 'signbridge.eval'
const FRAMES = 40
const LABELS = ['–', '1', '2', '3', '4', '5']

function load(): Trial[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function AccuracyTest() {
  const [trials, setTrials] = useState<Trial[]>(load)
  const [expected, setExpected] = useState(1)
  const [tester, setTester] = useState('A')
  const [recording, setRecording] = useState(false)
  const [count, setCount] = useState(0)
  const frames = useRef<(number | null)[]>([])
  const selected = useRef<number | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(trials))
    } catch {
      /* ignore */
    }
  }, [trials])

  const finish = useCallback(() => {
    setRecording(false)
    setTrials((t) => [...t, { expected, frames: frames.current, selected: selected.current, tester }])
  }, [expected, tester])

  const onFrame = useCallback(
    (v: ReadValue | null) => {
      if (!recording) return
      frames.current.push(typeof v === 'number' ? v : null)
      setCount(frames.current.length)
      if (frames.current.length >= FRAMES) finish()
    },
    [recording, finish],
  )
  const onSelect = useCallback(
    (v: ReadValue) => {
      if (recording && selected.current === null && typeof v === 'number') selected.current = v
    },
    [recording],
  )
  const r = useHandReader('fingers', onSelect, { onFrame })

  const start = () => {
    frames.current = []
    selected.current = null
    setRecording(true)
  }

  // Frame-level and selection-level accuracy, plus a confusion matrix of frames.
  const allFrames = trials.flatMap((t) => t.frames.map((f) => [t.expected, f ?? 0] as const))
  const frameAcc = allFrames.length ? allFrames.filter(([e, f]) => e === f).length / allFrames.length : 0
  const sel = trials.filter((t) => t.selected !== null)
  const selAcc = sel.length ? sel.filter((t) => t.selected === t.expected).length / sel.length : 0
  const matrix = Array.from({ length: 6 }, (_, e) => Array.from({ length: 6 }, (_, d) => allFrames.filter(([x, y]) => x === e && y === d).length))
  const testers = new Set(trials.map((t) => t.tester)).size

  const csv = () =>
    ['tester,expected,selected,frames', ...trials.map((t) => `${t.tester},${t.expected},${t.selected ?? ''},${t.frames.map((f) => f ?? 0).join(' ')}`)].join('\n')

  return (
    <section className="min-h-[100dvh] bg-clinic p-4 text-clinic-ink">
      <h1 className="mb-1 text-xl font-bold">Finger counting — accuracy test</h1>
      <p className="mb-3 text-sm text-clinic-ink/70">Show the number of fingers selected below, then press Record. {FRAMES} frames are logged per trial.</p>

      <div className="relative mb-3 aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl bg-black">
        <video ref={r.videoRef} playsInline muted className="absolute inset-0 h-full w-full -scale-x-100 object-cover" />
        <Skeleton points={r.points} />
        <span className="absolute left-2 top-2 rounded-lg bg-black/60 px-2 py-1 text-sm text-white">
          {r.status === 'ready' ? `reading: ${typeof r.dwell.value === 'number' ? r.dwell.value : '–'}` : r.status}
        </span>
        {recording && <span className="absolute right-2 top-2 rounded-lg bg-alert px-2 py-1 text-sm font-bold text-white">REC {count}/{FRAMES}</span>}
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold">Expected</span>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setExpected(n)} className={`h-10 w-10 rounded-lg font-bold ${expected === n ? 'bg-clinic-accent text-white' : 'bg-white ring-1 ring-clinic-line'}`}>
            {n}
          </button>
        ))}
        <span className="ml-2 text-sm font-bold">Tester</span>
        <input value={tester} onChange={(e) => setTester(e.target.value)} className="h-10 w-16 rounded-lg px-2 ring-1 ring-clinic-line" />
        <button type="button" disabled={recording || r.status !== 'ready'} onClick={start} className="h-10 rounded-lg bg-alert px-4 font-bold text-white disabled:opacity-40">
          Record
        </button>
      </div>

      <div className="mb-3 grid grid-cols-3 gap-2 text-center">
        <Stat label="Trials" value={`${trials.length} · ${testers} tester${testers === 1 ? '' : 's'}`} />
        <Stat label="Frame accuracy" value={`${(frameAcc * 100).toFixed(1)}%`} />
        <Stat label="Final answer accuracy" value={sel.length ? `${(selAcc * 100).toFixed(1)}%` : '–'} />
      </div>

      <table className="mb-3 w-full max-w-md table-fixed rounded-xl bg-white text-center text-sm">
        <caption className="mb-1 text-left text-xs font-bold uppercase text-clinic-ink/60">Confusion matrix (rows: expected, columns: detected, frames)</caption>
        <thead>
          <tr>
            <th />
            {LABELS.map((l) => (
              <th key={l} className="py-1">{l}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.slice(1).map((row, i) => {
            const total = row.reduce((a, b) => a + b, 0) || 1
            return (
              <tr key={i}>
                <th className="py-1">{i + 1}</th>
                {row.map((n, d) => (
                  <td key={d} className="py-1" style={{ background: n ? `rgba(31,94,153,${(n / total) * 0.8})` : undefined, color: n / total > 0.5 ? '#fff' : undefined }}>
                    {n || ''}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>

      <div className="flex gap-2">
        <button type="button" onClick={() => navigator.clipboard?.writeText(csv())} className="h-10 rounded-lg bg-white px-3 font-bold ring-1 ring-clinic-line">
          Copy CSV
        </button>
        <button type="button" onClick={() => confirmReset(setTrials)} className="h-10 rounded-lg px-3 font-bold text-alert ring-1 ring-alert/40">
          Reset
        </button>
        <a href="#" className="ml-auto flex h-10 items-center rounded-lg px-3 font-bold text-clinic-accent">Back to app</a>
      </div>
    </section>
  )
}

function confirmReset(set: (t: Trial[]) => void) {
  if (window.confirm('Delete all recorded trials?')) set([])
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white p-2 ring-1 ring-clinic-line">
      <div className="text-[11px] font-bold uppercase text-clinic-ink/60">{label}</div>
      <div className="text-lg font-bold">{value}</div>
    </div>
  )
}
