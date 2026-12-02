import { useCallback, useEffect, useRef, useState } from 'react'
import Pond from './Pond.jsx'
import TrackMap from './TrackMap.jsx'
import { majorById, trackById, tracksForMajor } from '../logic.js'
import { track as log } from '../tracking.js'

export default function Explore({ answers, onAnswers, onJoin }) {
  const current = trackById(answers?.track)
  const [hopping, setHopping] = useState(!current)
  const [hops, setHops] = useState(0)
  const logged = useRef(null)

  useEffect(() => {
    if (hopping || !current || logged.current === current.id) return
    logged.current = current.id
    log('track_viewed', { major: current.major, track: current.id, title: current.title })
  }, [hopping, current])

  const onProgress = useCallback((count) => setHops(count), [])

  if (hopping || !current) {
    return (
      <Pond
        onDone={(next) => {
          onAnswers(next)
          setHops(0)
          setHopping(false)
        }}
      />
    )
  }

  const major = majorById(current.major)
  const others = tracksForMajor(current.major)

  return (
    <section className="page track-page">
      <header className="result-head">
        <p className="eyebrow">Sample track · {major.label}</p>
        <h1>{current.title}</h1>
        <p className="lede tight">{current.summary}</p>
        <div className="chips tight" role="group" aria-label={`Other ${major.label} tracks`}>
          {others.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`chip ${item.id === current.id ? 'on' : ''}`}
              aria-pressed={item.id === current.id}
              onClick={() => {
                const focus = major.focuses.find((entry) => entry.track === item.id)
                onAnswers({ major: major.id, focus: focus?.id, track: item.id })
                setHops(0)
              }}
            >
              {item.title}
            </button>
          ))}
        </div>
        <button className="link-btn" type="button" onClick={() => setHopping(true)}>
          ← Pick a different major
        </button>
      </header>

      <TrackMap key={current.id} track={current} onProgress={onProgress} />

      <p className="fine sample-note">
        Sample data for a class prototype. Real tracks will come from professionals 5–7 years into
        their careers. Passage shows realistic paths; it doesn’t promise any job.
      </p>

      {hops >= 2 && (
        <button className="banner" type="button" onClick={() => onJoin(`track:${current.id}`)}>
          <span>Want to map your path with others, guided by people 5–7 years ahead?</span>
          <strong>Join the cohort →</strong>
        </button>
      )}
    </section>
  )
}
