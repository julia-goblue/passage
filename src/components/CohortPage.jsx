import { useEffect, useRef, useState } from 'react'
import TrackMap from './TrackMap.jsx'
import ComparePaths from './ComparePaths.jsx'
import { aMajor, fieldById, proToTrack, prosInCohort } from '../logic.js'
import { track } from '../tracking.js'

// A niche cohort: who's in it, and how each of them hopped there.
export default function CohortPage({ cohort, onBack, backLabel, onJoin }) {
  const pros = prosInCohort(cohort.id)
  const [viewing, setViewing] = useState(null)
  const [comparing, setComparing] = useState(false)
  const [picked, setPicked] = useState([])
  const [showCompare, setShowCompare] = useState(false)
  const logged = useRef(null)

  useEffect(() => {
    if (logged.current === cohort.id) return
    logged.current = cohort.id
    track('cohort_viewed', { cohort: cohort.id, field: cohort.field })
  }, [cohort])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [viewing, showCompare])

  function open(pro) {
    track('professional_viewed', { cohort: cohort.id, professional: pro.id })
    setViewing(pro)
  }

  function toggle(id) {
    setPicked((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id].slice(-3)))
  }

  function compare() {
    track('compare_used', { cohort: cohort.id, professionals: picked })
    setShowCompare(true)
  }

  const join = (
    <button className="btn solid" type="button" onClick={() => onJoin(`cohort:${cohort.id}`, cohort.id)}>
      Join this cohort
    </button>
  )

  if (viewing) {
    return (
      <section className="page track-page">
        <header className="result-head">
          <button className="link-btn" type="button" onClick={() => setViewing(null)}>
            ← All of {cohort.name}
          </button>
          <p className="eyebrow">{viewing.years} years of experience · started as {aMajor(viewing.startMajor)}</p>
          <h1>{viewing.firstName}’s path</h1>
          <p className="lede tight">
            Now: {viewing.role}, {viewing.companyType}. Tap each lily pad to see the hop.
          </p>
        </header>
        <TrackMap key={viewing.id} track={proToTrack(viewing)} context={{ cohort: cohort.id, professional: viewing.id }} />
        <SampleNote />
        <JoinBanner cohort={cohort} button={join} />
      </section>
    )
  }

  if (showCompare) {
    return (
      <section className="page">
        <header className="result-head">
          <button className="link-btn" type="button" onClick={() => setShowCompare(false)}>
            ← All of {cohort.name}
          </button>
          <p className="eyebrow">Compare paths</p>
          <h1>Different ways into {cohort.name}</h1>
        </header>
        {picked.length > 1 && <p className="fine swipe-hint">Swipe sideways to see each path →</p>}
        <ComparePaths pros={pros.filter((pro) => picked.includes(pro.id))} cohort={cohort} />
        <SampleNote />
        <JoinBanner cohort={cohort} button={join} />
      </section>
    )
  }

  return (
    <section className="page">
      <header className="result-head">
        <button className="link-btn" type="button" onClick={onBack}>
          {backLabel}
        </button>
        <p className="eyebrow">{fieldById(cohort.field)?.label} · cohort</p>
        <h1>{cohort.name}</h1>
        <p className="lede tight">{cohort.oneLine}</p>
        <div className="hero-actions">{join}</div>
      </header>

      <div className="group-head row">
        <div>
          <h2>How they hopped here</h2>
          <p className="quiet">Sample professionals 5–7 years in. Notice how many different majors they started from.</p>
        </div>
        <button
          className={`btn small ${comparing ? 'solid' : 'ghost'}`}
          type="button"
          aria-pressed={comparing}
          onClick={() => {
            setComparing(!comparing)
            setPicked([])
          }}
        >
          {comparing ? 'Cancel compare' : 'Compare paths'}
        </button>
      </div>

      {comparing && (
        <div className="compare-bar">
          <span>{picked.length ? `${picked.length} selected (pick 2–3)` : 'Pick 2–3 people to compare'}</span>
          <button className="btn solid small" type="button" disabled={picked.length < 2} onClick={compare}>
            Compare {picked.length >= 2 ? picked.length : ''} paths
          </button>
        </div>
      )}

      <div className="pro-grid">
        {pros.map((pro) => {
          const on = picked.includes(pro.id)
          return (
            <button
              type="button"
              key={pro.id}
              className={`pro-card ${comparing ? 'picking' : ''} ${on ? 'on' : ''}`}
              aria-pressed={comparing ? on : undefined}
              onClick={() => (comparing ? toggle(pro.id) : open(pro))}
            >
              <span className="avatar" aria-hidden="true">
                {pro.firstName[0]}
              </span>
              <span className="pro-text">
                <strong>{pro.firstName}</strong>
                <span>
                  {pro.role} · {pro.companyType}
                </span>
                <span className="quiet">
                  {pro.years} years of experience · started as {aMajor(pro.startMajor)}
                </span>
              </span>
              <span className="pro-go" aria-hidden="true">
                {comparing ? (on ? '✓' : '+') : '→'}
              </span>
            </button>
          )
        })}
      </div>

      <SampleNote />
    </section>
  )
}

function SampleNote() {
  return (
    <p className="fine sample-note">
      Sample profiles for a class prototype, not real people. Real paths will come from professionals
      5–7 years into their careers. Lilypath shows realistic paths; it doesn’t promise any job.
    </p>
  )
}

function JoinBanner({ cohort, button }) {
  return (
    <div className="banner static">
      <span>Want to explore {cohort.name} with others, guided by mentors 5–7 years ahead?</span>
      {button}
    </div>
  )
}
