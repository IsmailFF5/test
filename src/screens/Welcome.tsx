import { ArrowIcon, LockIcon } from '../components/pictograms'
import { tap } from '../lib/haptics'

/** Start screen: one animated button, no menus, nothing to read. */
export function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <section className="flex min-h-[100dvh] flex-col items-center justify-between px-6 pb-8 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <header className="flex w-full items-center justify-between">
        <span className="text-xl font-bold text-teal">SignBridge</span>
        <span className="flex items-center gap-1 rounded-full bg-teal/10 px-3 py-1 text-xs font-bold text-teal">
          <LockIcon size={12} /> offline · on-device
        </span>
      </header>

      {/* Patient waving to a doctor, joined by the bridge from the logo */}
      <svg viewBox="0 0 300 200" className="w-full max-w-sm" aria-hidden>
        <path d="M40 150 q110 -120 220 0" fill="none" stroke="#0F5E59" strokeWidth={10} strokeLinecap="round" strokeDasharray="14 12" className="anim-dash" />
        <g>
          <circle cx={60} cy={110} r={26} fill="#E7B48F" />
          <circle cx={52} cy={106} r={3} fill="#1B1F1E" />
          <circle cx={68} cy={106} r={3} fill="#1B1F1E" />
          <path d="M52 118 q8 6 16 0" stroke="#1B1F1E" strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M28 190 q32 -70 64 0z" fill="#5B7DB1" />
          <g className="anim-wave" style={{ transformOrigin: '92px 150px' }}>
            <path d="M88 150 l22 -38" stroke="#E7B48F" strokeWidth={10} strokeLinecap="round" />
            <circle cx={112} cy={108} r={8} fill="#E7B48F" />
          </g>
        </g>
        <g>
          <circle cx={240} cy={110} r={26} fill="#D9A27C" />
          <circle cx={232} cy={106} r={3} fill="#1B1F1E" />
          <circle cx={248} cy={106} r={3} fill="#1B1F1E" />
          <path d="M232 118 q8 6 16 0" stroke="#1B1F1E" strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M208 190 q32 -70 64 0z" fill="#fff" stroke="#1B1F1E" strokeWidth={3} />
          <path d="M226 150 q14 20 28 0" stroke="#0F5E59" strokeWidth={4} fill="none" />
        </g>
        <circle cx={150} cy={58} r={16} fill="#F5B700" className="anim-pulse-soft" />
      </svg>

      <button
        type="button"
        onClick={() => {
          tap()
          onStart()
        }}
        aria-label="Start"
        className="ready-glow flex h-32 w-32 items-center justify-center rounded-full bg-teal text-white shadow-xl active:scale-95"
      >
        <ArrowIcon size={64} />
      </button>
    </section>
  )
}
