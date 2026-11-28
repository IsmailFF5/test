import { useEffect, useReducer, useState } from 'react'
import { flowReducer, initialState } from './domain/flow'
import type { Lang } from './domain/types'
import { AnswerScreen, DoctorScreen } from './screens/DoctorScreens'
import { ConfirmStep, DurationStep, PainStep, SymptomsStep, WhereStep } from './screens/PatientSteps'
import { Welcome } from './screens/Welcome'

const LANG_KEY = 'signbridge.lang'

function loadLang(): Lang {
  try {
    const l = localStorage.getItem(LANG_KEY)
    if (l === 'en' || l === 'fr' || l === 'ar') return l
  } catch {
    /* storage unavailable */
  }
  return 'fr'
}

export default function App() {
  const [state, dispatch] = useReducer(flowReducer, undefined, initialState)
  const [lang, setLang] = useState<Lang>(loadLang)
  // Rotates the doctor screen 180° so it faces the person across the table.
  const [flipped, setFlipped] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      /* ignore */
    }
  }, [lang])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [state.step])

  const props = { state, dispatch, lang }

  let screen
  switch (state.step) {
    case 'welcome':
      screen = <Welcome onStart={() => dispatch({ type: 'start' })} />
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
    case 'doctor':
      screen = <DoctorScreen {...props} setLang={setLang} flipped={flipped} setFlipped={setFlipped} />
      break
    case 'answer':
      screen = <AnswerScreen {...props} />
      break
  }

  return (
    <div className={`mx-auto max-w-lg transition-transform duration-500 ${flipped && state.step === 'doctor' ? 'rotate-180' : ''}`}>
      <div key={state.step} className="animate-fadeUp">
        {screen}
      </div>
    </div>
  )
}
