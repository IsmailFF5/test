import { useEffect, useReducer, useState } from 'react'
import { flowReducer, initialState } from './domain/flow'
import type { Lang } from './domain/types'
import { AccuracyTest } from './screens/AccuracyTest'
import { AnswerScreen, DoctorScreen, Handoff } from './screens/DoctorScreens'
import { ConfirmStep, DurationStep, PainStep, SymptomsStep, WhereStep } from './screens/PatientSteps'
import { Welcome } from './screens/Welcome'
import { preloadHands } from './vision/useHandReader'

const LANG_KEY = 'signbridge.lang.v2'

function loadLang(): Lang {
  try {
    const l = localStorage.getItem(LANG_KEY)
    if (l === 'en' || l === 'fr' || l === 'ar') return l
  } catch {
    /* storage unavailable */
  }
  return 'en'
}

const useHash = () => {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
}

export default function App() {
  const [state, dispatch] = useReducer(flowReducer, undefined, initialState)
  const [lang, setLang] = useState<Lang>(loadLang)
  // Rotates the doctor screen 180° so it faces the person across the table.
  const [flipped, setFlipped] = useState(false)
  const hash = useHash()

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      /* ignore */
    }
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [state.step])

  if (hash === '#eval') return <AccuracyTest />

  const props = { state, dispatch, lang }
  const start = () => {
    dispatch({ type: 'start' })
    // Load the hand model in the background so the camera opens instantly later.
    setTimeout(() => preloadHands().catch(() => {}), 1500)
  }

  let screen
  switch (state.step) {
    case 'welcome':
      screen = <Welcome lang={lang} setLang={setLang} onStart={start} />
      break
    case 'where':
      screen = <WhereStep {...props} />
      break
    case 'pain':
      screen = <PainStep {...props} />
      break
    case 'duration':
      screen = <DurationStep {...props} />
      break
    case 'symptoms':
      screen = <SymptomsStep {...props} />
      break
    case 'confirm':
      screen = <ConfirmStep {...props} />
      break
    case 'handoff':
      screen = <Handoff toDoctor lang={lang} onOpen={() => dispatch({ type: 'goTo', step: 'doctor' })} />
      break
    case 'doctor':
      screen = <DoctorScreen {...props} setLang={setLang} flipped={flipped} setFlipped={setFlipped} />
      break
    case 'answer':
      screen = <AnswerScreen {...props} />
      break
  }

  return (
    <div className={`mx-auto max-w-lg transition-transform duration-500 ${flipped && state.step === 'doctor' ? 'rotate-180' : ''}`}>
      <div key={state.step} className="animate-fadeIn">
        {screen}
      </div>
    </div>
  )
}
