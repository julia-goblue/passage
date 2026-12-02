import { useCallback, useEffect, useRef, useState } from 'react'
import Home from './components/Home.jsx'
import Explore from './components/Explore.jsx'
import Partners from './components/Partners.jsx'
import CohortModal from './components/CohortModal.jsx'
import { track } from './tracking.js'

const KEY = 'passage.v5'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export default function App() {
  const [saved] = useState(load)
  const [view, setView] = useState('home')
  const [answers, setAnswers] = useState(saved.answers ?? null)
  const [partner, setPartner] = useState(saved.partner ?? {})
  const [joinFrom, setJoinFrom] = useState(null)
  const lastView = useRef(null)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ answers, partner }))
  }, [answers, partner])

  useEffect(() => {
    window.scrollTo(0, 0)
    if (lastView.current === view) return
    lastView.current = view
    track('page_view', { page: view })
  }, [view])

  const join = useCallback((from) => {
    track('cohort_button_clicked', { from })
    setJoinFrom(from)
  }, [])
  const closeJoin = useCallback(() => setJoinFrom(null), [])

  const links = [
    ['home', 'Passage'],
    ['explore', 'Explore'],
    ['partners', 'For companies', 'Companies'],
  ]

  return (
    <div className="app">
      <header className="nav">
        <nav aria-label="Primary">
          {links.map(([id, label, short]) => (
            <button
              key={id}
              type="button"
              className={`${id === 'home' ? 'wordmark' : 'nav-link'} ${view === id ? 'on' : ''}`}
              onClick={() => setView(id)}
            >
              {short ? (
                <>
                  <span className="wide-only">{label}</span>
                  <span className="narrow-only">{short}</span>
                </>
              ) : (
                label
              )}
              {id === 'home' && <i />}
            </button>
          ))}
        </nav>
        <button className="btn solid small" type="button" onClick={() => join(`header:${view}`)}>
          Join the cohort
        </button>
      </header>

      {view === 'home' && (
        <Home answers={answers} onExplore={() => setView('explore')} onJoin={() => join('home')} />
      )}
      {view === 'explore' && <Explore answers={answers} onAnswers={setAnswers} onJoin={join} />}
      {view === 'partners' && (
        <Partners
          partner={partner}
          onSubmit={(kind, form) => setPartner((current) => ({ ...current, [kind]: form }))}
        />
      )}

      {joinFrom && <CohortModal from={joinFrom} onClose={closeJoin} />}
    </div>
  )
}
