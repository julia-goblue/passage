import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Frog, hopFrog } from './Pads.jsx'
import { walkQuiz } from '../logic.js'
import { track } from '../tracking.js'

// The interest quiz: one question at a time. Each answer is a lily pad; the frog
// hops onto the one you pick, and the answers narrow down to a niche cohort.
export default function Pond({ onDone }) {
  const [picks, setPicks] = useState([])
  const [busy, setBusy] = useState(false)
  const [fading, setFading] = useState(false)
  const [frogAt, setFrogAt] = useState(null)
  const [tick, setTick] = useState(0)
  const pondRef = useRef(null)
  const frogRef = useRef(null)
  const fromRef = useRef(null)
  const pads = useRef({})

  const state = walkQuiz(picks)
  const { crumbs, question, questionId } = state
  const atStart = picks.length === 0
  const last = crumbs[crumbs.length - 1]

  function spot(el) {
    const pond = pondRef.current
    if (!el || !pond) return null
    const a = el.getBoundingClientRect()
    const b = pond.getBoundingClientRect()
    return { x: a.left - b.left + a.width / 2, top: a.top - b.top }
  }

  // The frog waits on the pad you came from.
  useLayoutEffect(() => {
    frogRef.current?.getAnimations?.().forEach((animation) => animation.cancel())
    setFrogAt(spot(fromRef.current))
  }, [picks.length, tick])

  useEffect(() => {
    const redo = () => setTick((value) => value + 1)
    window.addEventListener('resize', redo)
    document.fonts?.ready.then(redo)
    return () => window.removeEventListener('resize', redo)
  }, [])

  function pick(answer) {
    if (busy || fading) return
    if (atStart) {
      track('field_selected', { field: answer.field })
    } else {
      track('quiz_answer', { question: questionId, question_text: question.text, answer: answer.id, answer_label: answer.label })
      if (answer.field) track('field_selected', { field: answer.field, via: 'not_sure' })
    }

    setBusy(true)
    hopFrog(frogRef.current, frogAt, spot(pads.current[answer.id]), () => {
      setBusy(false)
      const next = [...picks, answer.id]
      if (answer.cohort) {
        const done = walkQuiz(next)
        track('quiz_completed', { cohort: answer.cohort, field: done.field })
        setFading(true)
        setTimeout(() => onDone(next, answer.cohort), 650)
        return
      }
      setPicks(next)
    })
  }

  function back() {
    if (busy || fading || atStart) return
    setBusy(true)
    const here = frogAt
    hopFrog(frogRef.current, here, here && { x: here.x, top: here.top - 30 }, () => {
      setBusy(false)
      setPicks(picks.slice(0, -1))
    })
  }

  function startOver() {
    if (busy || fading) return
    setPicks([])
  }

  return (
    <section className={`pond-page quiz ${fading ? 'fading' : ''}`}>
      <header className="pond-head">
        <p className="eyebrow">Career Path Explorer · Free</p>
        <h1 className={atStart ? 'caps' : ''}>{question.text}</h1>
        {crumbs.length > 0 && (
          <ol className="crumbs" aria-label="Your answers so far">
            {crumbs.map((crumb) => (
              <li key={crumb.questionId}>{crumb.answer.short || crumb.answer.label}</li>
            ))}
          </ol>
        )}
      </header>

      <div className="pond quiz-pond" ref={pondRef}>
        <div className="from-row">
          <div className="pad start" ref={fromRef}>
            <span>{last ? last.answer.short || last.answer.label : 'You'}</span>
          </div>
        </div>

        <div className={`pad-grid ${question.answers.length > 4 ? 'many' : ''}`} key={questionId}>
          {question.answers.map((answer, order) => (
            <button
              type="button"
              key={answer.id}
              ref={(el) => (pads.current[answer.id] = el)}
              className={`pad ${answer.id === 'not-sure' ? 'unsure' : ''}`}
              style={{ animationDelay: `${order * 40}ms` }}
              disabled={busy || fading}
              onClick={() => pick(answer)}
            >
              <span>{answer.label}</span>
            </button>
          ))}
        </div>

        {frogAt && (
          <div className="frog" ref={frogRef} style={{ left: frogAt.x, top: frogAt.top }}>
            <Frog />
          </div>
        )}
      </div>

      <div className="pond-foot">
        <button className="link-btn" type="button" disabled={atStart || busy || fading} onClick={back}>
          ← Back
        </button>
        <button className="link-btn" type="button" disabled={atStart || busy || fading} onClick={startOver}>
          Start over
        </button>
      </div>
    </section>
  )
}
