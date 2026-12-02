import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MAJORS } from '../data.js'
import { majorById } from '../logic.js'
import { Frog } from './Pads.jsx'

// The Career Path Explorer: a frog hops across three rows of lily pads,
// from broad (major) to more specific (what pulls you in). The last pad loads that career track.
const HOPS = [
  { id: 'major', label: 'Your major' },
  { id: 'focus', label: 'What pulls you in' },
]

function optionsFor(index, picks) {
  if (index === 0) return MAJORS
  return majorById(picks[0])?.focuses || []
}

const keyFor = (index, id) => `${index}:${id}`

function prefersStill() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

export default function Pond({ onDone }) {
  const [picks, setPicks] = useState([])
  const [busy, setBusy] = useState(false)
  const [fading, setFading] = useState(false)
  const [layout, setLayout] = useState({ frog: null, trail: [] })
  const [tick, setTick] = useState(0)
  const pondRef = useRef(null)
  const frogRef = useRef(null)
  const pads = useRef({})

  const path = ['start', ...picks.map((id, index) => keyFor(index, id))]

  function spot(key) {
    const pad = pads.current[key]
    const pond = pondRef.current
    if (!pad || !pond) return null
    const a = pad.getBoundingClientRect()
    const b = pond.getBoundingClientRect()
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, top: a.top - b.top }
  }

  // Put the frog on its current pad and draw the dotted trail behind it.
  useLayoutEffect(() => {
    const points = path.map(spot).filter(Boolean)
    frogRef.current?.getAnimations?.().forEach((animation) => animation.cancel())
    setLayout({ frog: points[points.length - 1] || null, trail: points })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path.join('|'), tick])

  useEffect(() => {
    const redo = () => setTick((value) => value + 1)
    window.addEventListener('resize', redo)
    document.fonts?.ready.then(redo)
    return () => window.removeEventListener('resize', redo)
  }, [])

  function hop(toKey, then) {
    const from = layout.frog
    const to = spot(toKey)
    if (!from || !to || prefersStill() || !frogRef.current?.animate) {
      then()
      return
    }
    setBusy(true)
    const dx = to.x - from.x
    const dy = to.top - from.top
    const lift = 44 + Math.min(Math.hypot(dx, dy) * 0.15, 40)
    const frames = []
    for (let i = 0; i <= 12; i += 1) {
      const t = i / 12
      const y = dy * t - lift * 4 * t * (1 - t)
      frames.push({ transform: `translate(${dx * t}px, ${y}px) scale(${1 + 0.12 * Math.sin(Math.PI * t)})` })
    }
    const animation = frogRef.current.animate(frames, { duration: 520, easing: 'ease-in-out', fill: 'forwards' })
    animation.onfinish = () => {
      setBusy(false)
      then()
    }
  }

  function pick(index, id) {
    if (busy || fading || index !== picks.length) return
    hop(keyFor(index, id), () => {
      const next = [...picks, id]
      setPicks(next)
      if (index === HOPS.length - 1) {
        setFading(true)
        const focus = majorById(next[0]).focuses.find((item) => item.id === next[1])
        setTimeout(() => onDone({ major: next[0], focus: next[1], track: focus.track }), 650)
      }
    })
  }

  function back() {
    if (busy || fading || picks.length === 0) return
    hop(path[path.length - 2], () => setPicks(picks.slice(0, -1)))
  }

  return (
    <section className={`pond-page ${fading ? 'fading' : ''}`}>
      <header className="pond-head">
        <p className="eyebrow">Career Path Explorer · Free</p>
        <h1>Hop to your path.</h1>
        <p className="sub">Two hops to a career track. Then follow it pad by pad.</p>
      </header>

      <div className="pond" ref={pondRef}>
        <svg className="trail" aria-hidden="true">
          <polyline points={layout.trail.map((point) => `${point.x},${point.y}`).join(' ')} />
        </svg>

        <div className="hop-col start-col">
          <div className="pad start" ref={(el) => (pads.current.start = el)}>
            <span>You</span>
          </div>
        </div>

        {HOPS.map((step, index) => {
          const reached = index <= picks.length
          const passed = index < picks.length
          return (
            <div
              key={step.id}
              className={`hop-col ${reached ? 'reached' : ''} ${passed ? 'passed' : ''}`}
              role="group"
              aria-label={step.label}
            >
              <p className="hop-label">{step.label}</p>
              {reached &&
                optionsFor(index, picks).map((option, order) => {
                  const chosen = picks[index] === option.id
                  return (
                    <button
                      type="button"
                      key={option.id}
                      ref={(el) => (pads.current[keyFor(index, option.id)] = el)}
                      className={`pad ${chosen ? 'chosen' : ''} ${passed && !chosen ? 'gone' : ''}`}
                      style={{ animationDelay: `${order * 60}ms` }}
                      disabled={passed}
                      aria-pressed={chosen}
                      onClick={() => pick(index, option.id)}
                    >
                      <span>{option.label}</span>
                    </button>
                  )
                })}
            </div>
          )
        })}

        {layout.frog && (
          <div className="frog" ref={frogRef} style={{ left: layout.frog.x, top: layout.frog.top }}>
            <Frog />
          </div>
        )}
      </div>

      <div className="pond-foot">
        <button className="link-btn" type="button" disabled={picks.length === 0 || busy || fading} onClick={back}>
          ← Back one pad
        </button>
      </div>
    </section>
  )
}
