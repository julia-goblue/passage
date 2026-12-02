import { useEffect, useState } from 'react'
import Portrait from './Portrait.jsx'
import Pond from './Pond.jsx'
import { PadTrail } from './Pads.jsx'
import { NOTE_LIMIT } from '../data.js'
import { cohortById, peopleIn, spotsLeft, yearsOut } from '../logic.js'

export default function Explore({ answers, notes, onAnswers, onNote, onProgram }) {
  const cohort = cohortById(answers?.cohort)
  const [hopping, setHopping] = useState(!cohort)

  if (hopping || !cohort) {
    return (
      <Pond
        onDone={(next) => {
          onAnswers(next)
          setHopping(false)
        }}
      />
    )
  }

  return (
    <section className="page result">
      <header className="result-head">
        <p className="eyebrow">Your cohort</p>
        <h1>{cohort.youre}</h1>
        <p className="lede tight">{cohort.oneLine}</p>
        <div className="chips tight">
          {cohort.roles.map((role) => (
            <span className="pill" key={role}>
              {role}
            </span>
          ))}
        </div>
        <button className="link-btn" type="button" onClick={() => setHopping(true)}>
          ← Hop somewhere else
        </button>
      </header>

      <People cohort={cohort} notes={notes} onNote={onNote} />

      <button className="banner" type="button" onClick={onProgram}>
        <span>Want to meet people like this in person?</span>
        <strong>Join {cohort.name} cohort →</strong>
      </button>
    </section>
  )
}

function People({ cohort, notes, onNote }) {
  const [open, setOpen] = useState(null)
  const [more, setMore] = useState({})
  const [draft, setDraft] = useState('')
  const people = peopleIn(cohort.id).slice(0, 3)

  useEffect(() => {
    if (!open) return undefined
    function onKey(event) {
      if (event.key === 'Escape') setOpen(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  function send(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || !open) return
    onNote(open.id, text)
    setOpen(null)
  }

  return (
    <>
      <div className="cards">
        {people.map((person) => {
          const sent = notes[person.id]
          const left = spotsLeft(person, notes)
          const full = !sent && left === 0
          const first = person.name.split(' ')[0]
          return (
            <article className="card" key={person.id}>
              <Portrait person={person} />
              <div className="card-body">
                <p className="meta">{yearsOut(person)}</p>
                <h2>{person.name}</h2>
                <p className="quiet">
                  {person.role} · {person.company}
                </p>
                <PadTrail items={person.path} label={`${first}’s path`} />

                {more[person.id] && (
                  <div className="more">
                    <ul>
                      {person.day.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <p>
                      <strong>Ask about:</strong> {person.ask}
                    </p>
                  </div>
                )}
                <button
                  className="link-btn small"
                  type="button"
                  aria-expanded={Boolean(more[person.id])}
                  onClick={() => setMore((current) => ({ ...current, [person.id]: !current[person.id] }))}
                >
                  {more[person.id] ? 'Less' : 'More'}
                </button>

                {sent && <p className="sent">Note sent.</p>}
              </div>
              <div className="card-action">
                <button
                  className={`btn ${full || sent ? 'ghost' : 'solid'}`}
                  type="button"
                  disabled={full}
                  onClick={() => {
                    setOpen(person)
                    setDraft(sent || '')
                  }}
                >
                  {sent ? 'Edit note' : full ? 'Full this week' : 'Reach out'}
                </button>
                <p className="spots">
                  {full ? 'Opens Monday' : `${left} ${left === 1 ? 'spot' : 'spots'} left this week`}
                </p>
              </div>
            </article>
          )
        })}
      </div>

      {open && (
        <div className="scrim" role="presentation" onClick={() => setOpen(null)}>
          <form
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="note-title"
            onClick={(event) => event.stopPropagation()}
            onSubmit={send}
          >
            <h2 id="note-title">Write {open.name.split(' ')[0]}</h2>
            <p className="quiet">Keep it short and specific. It’s free.</p>
            <label className="field">
              <span>Your note</span>
              <textarea
                rows={5}
                maxLength={NOTE_LIMIT}
                value={draft}
                onChange={(event) => setDraft(event.target.value.slice(0, NOTE_LIMIT))}
                placeholder={`Hi ${open.name.split(' ')[0]}, I’m curious how you got from ${open.path[1].toLowerCase()} to ${open.role.toLowerCase()}.`}
                autoFocus
              />
            </label>
            <p className={`char ${draft.length >= NOTE_LIMIT - 30 ? 'hot' : ''}`}>
              {draft.length} / {NOTE_LIMIT}
            </p>
            <div className="sheet-actions">
              <button className="btn ghost" type="button" onClick={() => setOpen(null)}>
                Cancel
              </button>
              <button className="btn solid" type="submit" disabled={!draft.trim()}>
                Send note
              </button>
            </div>
            <p className="fine">Preview only. Notes stay on this device.</p>
          </form>
        </div>
      )}
    </>
  )
}
