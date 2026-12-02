import { useEffect, useState } from 'react'
import Home from './components/Home.jsx'
import Apply from './components/Apply.jsx'
import People from './components/People.jsx'
import Treks from './components/Treks.jsx'
import You from './components/You.jsx'

const KEY = 'passage.v2'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export default function App() {
  const saved = load()
  const [view, setView] = useState(saved?.profile ? 'people' : 'home')
  const [profile, setProfile] = useState(saved?.profile ?? null)
  const [member, setMember] = useState(Boolean(saved?.member))
  const [plan, setPlan] = useState(saved?.plan ?? null)
  const [notes, setNotes] = useState(saved?.notes ?? {})
  const [rsvps, setRsvps] = useState(saved?.rsvps ?? {})
  const [askPay, setAskPay] = useState(0)
  const [payFor, setPayFor] = useState(null)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ profile, member, plan, notes, rsvps }))
  }, [profile, member, plan, notes, rsvps])

  function reset() {
    localStorage.removeItem(KEY)
    setProfile(null)
    setMember(false)
    setPlan(null)
    setNotes({})
    setRsvps({})
    setView('home')
  }

  const links = [
    ['home', 'Passage'],
    ['people', 'Shortlist'],
    ['treks', 'Treks'],
    ['you', 'You'],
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
        {!profile && view !== 'apply' && (
          <button className="btn solid small" type="button" onClick={() => setView('apply')}>
            Apply
          </button>
        )}
      </header>

      {view === 'home' && (
        <Home
          profile={profile}
          onApply={() => setView('apply')}
          onShortlist={() => setView('people')}
        />
      )}
      {view === 'apply' && (
        <Apply
          initial={profile}
          onCancel={() => setView(profile ? 'you' : 'home')}
          onDone={(next) => {
            setProfile(next)
            setView('people')
          }}
        />
      )}
      {view === 'people' && (
        <People
          profile={profile}
          notes={notes}
          member={member}
          onApply={() => setView('apply')}
          onNote={(id, text) => setNotes((current) => ({ ...current, [id]: text }))}
          onUpgrade={(person) => {
            setPayFor(person)
            setView('treks')
            setAskPay((count) => count + 1)
          }}
        />
      )}
      {view === 'treks' && (
        <Treks
          profile={profile}
          member={member}
          plan={plan}
          rsvps={rsvps}
          askPay={askPay}
          payFor={payFor}
          onJoin={(nextPlan) => {
            setMember(true)
            setPlan(nextPlan)
            setPayFor(null)
          }}
          onRsvp={(id) => setRsvps((current) => ({ ...current, [id]: true }))}
        />
      )}
      {view === 'you' && (
        <You
          profile={profile}
          notes={notes}
          member={member}
          plan={plan}
          onEdit={() => setView('apply')}
          onUpgrade={() => {
            setPayFor(null)
            setView('treks')
            setAskPay((count) => count + 1)
          }}
          onCancelPlan={() => {
            setMember(false)
            setPlan(null)
          }}
          onReset={reset}
        />
      )}
    </div>
  )
}
