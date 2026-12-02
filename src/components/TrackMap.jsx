import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Frog, hopFrog } from './Pads.jsx'
import PadDetail from './PadDetail.jsx'
import { edges, padRows } from '../logic.js'
import { track as log } from '../tracking.js'

// A career path drawn as lily pads, top (college) to bottom (5–7 years in).
// Pads shift left and right when someone switched fields, went back to school or
// moved sideways. If a pad lists 2–3 next pads, the frog can branch.
// `context` is added to every tracking event (e.g. which cohort and professional).
const SHIFTS = new Set(['Switched fields', 'Back to school', 'Moved sideways', 'Changed companies'])

export default function TrackMap({ track, context = {}, onProgress }) {
  const [path, setPath] = useState([track.start])
  const [open, setOpen] = useState(null)
  const [busy, setBusy] = useState(false)
  const [layout, setLayout] = useState({ frog: null, points: {} })
  const [tick, setTick] = useState(0)
  const mapRef = useRef(null)
  const frogRef = useRef(null)
  const pads = useRef({})

  const rows = padRows(track)
  const lines = edges(track)
  const current = path[path.length - 1]
  const reachable = track.pads[current].next
  const theirs = new Set(track.theirPath)
  const branches = Object.values(track.pads).some((pad) => pad.next.length > 1)

  function spot(id) {
    const pad = pads.current[id]
    const map = mapRef.current
    if (!pad || !map) return null
    const a = pad.getBoundingClientRect()
    const b = map.getBoundingClientRect()
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, top: a.top - b.top }
  }

  useLayoutEffect(() => {
    frogRef.current?.getAnimations?.().forEach((animation) => animation.cancel())
    const points = {}
    for (const id of Object.keys(track.pads)) points[id] = spot(id)
    setLayout({ frog: points[current], points })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, tick, open])

  useEffect(() => {
    const redo = () => setTick((value) => value + 1)
    window.addEventListener('resize', redo)
    document.fonts?.ready.then(redo)
    return () => window.removeEventListener('resize', redo)
  }, [])

  useEffect(() => {
    onProgress?.(path.length - 1)
  }, [path.length, onProgress])

  function jump(to, nextPath) {
    setBusy(true)
    hopFrog(frogRef.current, layout.frog, spot(to), () => {
      setBusy(false)
      setPath(nextPath)
      setOpen(to)
      // On phones the details sheet covers the bottom of the screen: keep the frog in view above it.
      if (window.matchMedia?.('(max-width: 860px)').matches) {
        requestAnimationFrame(() => {
          const pad = pads.current[to]
          if (pad) window.scrollTo({ top: window.scrollY + pad.getBoundingClientRect().top - 120, behavior: 'smooth' })
        })
      }
    })
  }

  function choose(id) {
    if (busy) return
    log('lily_pad_clicked', { ...context, pad: id, role: track.pads[id].role })

    if (reachable.includes(id)) {
      if (reachable.length > 1) {
        log('branch_chosen', { ...context, from: current, to: id, role: track.pads[id].role })
      }
      jump(id, [...path, id])
      return
    }
    const back = path.indexOf(id)
    if (back !== -1 && id !== current) {
      jump(id, path.slice(0, back + 1))
      return
    }
    setOpen(id)
  }

  function back() {
    if (busy || path.length < 2) return
    const to = path[path.length - 2]
    jump(to, path.slice(0, -1))
  }

  const walked = new Set(path.slice(1).map((id, index) => `${path[index]}>${id}`))

  return (
    <div className={`track-layout ${open ? 'sheet-open' : ''}`}>
      <div>
        <div className="map-tools">
          {branches ? (
            <p className="legend">
              <i className="key theirs" /> Their path <i className="key other" /> Other routes people took
            </p>
          ) : (
            <p className="legend">Tap the next pad to hop. Pads shift sideways when they changed direction.</p>
          )}
          <button className="link-btn" type="button" disabled={path.length < 2 || busy} onClick={back}>
            ← Back one pad
          </button>
        </div>

        <div className="map" ref={mapRef}>
          <svg className="map-lines" aria-hidden="true">
            {lines.map(([from, to]) => {
              const a = layout.points[from]
              const b = layout.points[to]
              if (!a || !b) return null
              const key = `${from}>${to}`
              const kind = walked.has(key) ? 'walked' : from === current ? 'ahead' : ''
              return <line key={key} className={kind} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
            })}
          </svg>

          {rows.map((ids, depth) => (
            <div className="map-row" key={depth}>
              {ids.map((id) => {
                const pad = track.pads[id]
                const state = id === current ? 'here' : path.includes(id) ? 'visited' : reachable.includes(id) ? 'next' : 'far'
                return (
                  <button
                    type="button"
                    key={id}
                    ref={(el) => (pads.current[id] = el)}
                    className={`pad map-pad ${state} ${theirs.has(id) ? 'theirs' : ''} ${open === id ? 'open' : ''}`}
                    style={{ '--lane': pad.lane || 0 }}
                    aria-pressed={open === id}
                    onClick={() => choose(id)}
                  >
                    <span className="pad-role">{pad.role}</span>
                    <small>{pad.when}</small>
                    {SHIFTS.has(pad.hop) && <em className="hop-tag">{pad.hop}</em>}
                  </button>
                )
              })}
            </div>
          ))}

          {layout.frog && (
            <div className="frog" ref={frogRef} style={{ left: layout.frog.x, top: layout.frog.top }}>
              <Frog size={34} />
            </div>
          )}
        </div>
      </div>

      <PadDetail
        track={track}
        id={open}
        isCurrent={open === current}
        theirs={theirs.has(open)}
        onJump={choose}
        onBack={path.length > 1 ? back : null}
        onClose={() => setOpen(null)}
      />
    </div>
  )
}
