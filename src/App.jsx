import { useEffect, useState } from 'react'
import Home from './components/Home.jsx'
import Explore from './components/Explore.jsx'
import Program from './components/Program.jsx'
import Apply from './components/Apply.jsx'
import Partners from './components/Partners.jsx'

const KEY = 'passage.v4'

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
  const [notes, setNotes] = useState(saved.notes ?? {})
  const [profile, setProfile] = useState(saved.profile ?? null)
  const [paid, setPaid] = useState(Boolean(saved.paid))
  const [rsvps, setRsvps] = useState(saved.rsvps ?? {})
  const [partner, setPartner] = useState(saved.partner ?? {})

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ answers, notes, profile, paid, rsvps, partner }))
  }, [answers, notes, profile, paid, rsvps, partner])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view])

  const links = [
    ['home', 'Passage'],
    ['explore', 'Explore'],
    ['program', 'Cohorts'],
    ['partners', 'For companies'],
  ]

  return (
    <div className="app">
      <header className="nav">
        <nav aria-label="Primary">
          {links.map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`${id === 'home' ? 'wordmark' : 'nav-link'} ${view === id ? 'on' : ''}`}
              onClick={() => setView(id)}
            >
              {label}
              {id === 'home' && <i />}
            </button>
          ))}
        </nav>
      </header>

      {view === 'home' && (
        <Home
          answers={answers}
          onExplore={() => setView('explore')}
          onProgram={() => setView('program')}
        />
      )}
      {view === 'explore' && (
        <Explore
          answers={answers}
          notes={notes}
          onAnswers={setAnswers}
          onNote={(id, text) => setNotes((current) => ({ ...current, [id]: text }))}
          onProgram={() => setView('program')}
        />
      )}
      {view === 'program' && (
        <Program
          answers={answers}
          profile={profile}
          paid={paid}
          rsvps={rsvps}
          onApply={() => setView('apply')}
          onExplore={() => setView('explore')}
          onPay={() => setPaid(true)}
          onRsvp={(id) => setRsvps((current) => ({ ...current, [id]: true }))}
        />
      )}
      {view === 'apply' && (
        <Apply
          initial={profile}
          answers={answers}
          onCancel={() => setView('program')}
          onDone={(next) => {
            setProfile(next)
            setView('program')
          }}
        />
      )}
      {view === 'partners' && (
        <Partners
          partner={partner}
          onSubmit={(kind, form) => setPartner((current) => ({ ...current, [kind]: form }))}
        />
      )}
    </div>
  )
}
