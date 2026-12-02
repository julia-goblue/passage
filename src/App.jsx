import { useCallback, useEffect, useRef, useState } from 'react'
import Home from './components/Home.jsx'
import Explore from './components/Explore.jsx'
import Partners from './components/Partners.jsx'
import CohortModal from './components/CohortModal.jsx'
import { cohortById } from './logic.js'
import { track } from './tracking.js'

const KEY = 'passage.v6'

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
  const [quiz, setQuiz] = useState(saved.quiz ?? null)
  const [partner, setPartner] = useState(saved.partner ?? {})
  const [joining, setJoining] = useState(null)
  const [exploreKey, setExploreKey] = useState(0)
  const lastView = useRef(null)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ quiz, partner }))
  }, [quiz, partner])

  useEffect(() => {
    window.scrollTo(0, 0)
    if (lastView.current === view) return
    lastView.current = view
    track('page_view', { page: view })
  }, [view])

  // We only measure interest overall; the cohort is recorded when it's known.
  const join = useCallback((from, cohortId = null) => {
    track('cohort_join_clicked', { from, cohort: cohortId })
    setJoining({ from, cohort: cohortById(cohortId) })
  }, [])
  const closeJoin = useCallback(() => setJoining(null), [])

  const links = [
    ['home', 'Lilypath'],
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
              onClick={() => {
                // Clicking Explore again returns to the start of the Explore flow.
                if (id === 'explore') setExploreKey((value) => value + 1)
                setView(id)
              }}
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

      {view === 'home' && <Home answers={quiz} onExplore={() => setView('explore')} onJoin={() => join('home')} />}
      {view === 'explore' && <Explore key={exploreKey} saved={quiz} onSave={setQuiz} onJoin={join} />}
      {view === 'partners' && (
        <Partners
          partner={partner}
          onSubmit={(kind, form) => setPartner((current) => ({ ...current, [kind]: form }))}
        />
      )}

      {joining && <CohortModal from={joining.from} cohort={joining.cohort} onClose={closeJoin} />}
    </div>
  )
}
