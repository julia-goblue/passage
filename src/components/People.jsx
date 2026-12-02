import { useEffect, useState } from 'react'
import Portrait from './Portrait.jsx'
import { FREE_NOTES, NOTE_LIMIT, TREKS } from '../data.js'
import { fitLabel, rankPeople, rankTreks, whyLine } from '../logic.js'

export default function People({ profile, notes, member, onApply, onNote, onUpgrade }) {
  const [open, setOpen] = useState(null)
  const [draft, setDraft] = useState('')
  const matches = profile ? rankPeople(profile) : []
  const featured = profile ? rankTreks(profile)[0] : null
  const used = Object.keys(notes).length
  const left = Math.max(FREE_NOTES - used, 0)

  useEffect(() => {
    if (!open) return undefined
    function onKey(event) {
      if (event.key === 'Escape') setOpen(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!profile) {
    return (
      <section className="page narrow">
        <p className="eyebrow">Shortlist · Included</p>
        <h1>The shortlist starts with an application.</h1>
        <p className="lede">
          Five introductions, {NOTE_LIMIT} characters each. Some people are only met in the room.
        </p>
        <button className="btn solid" onClick={onApply}>
          Start the application
        </button>
      </section>
    )
  }

  const writable = matches.filter((match) => match.person.access !== 'member')
  const room = matches.filter((match) => match.person.access === 'member')

  function begin(match) {
    if (match.person.access === 'member' && !member) {
      onUpgrade(match.person)
      return
    }
    const fresh = !notes[match.person.id]
    if (fresh && left === 0) {
      onUpgrade(null)
      return
    }
    setOpen(match)
    setDraft(notes[match.person.id] || '')
  }

  function send(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || text.length > NOTE_LIMIT || !open) return
    onNote(open.person.id, text)
    setOpen(null)
  }

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">
            {member
              ? 'Member · notes open, treks included'
              : `Shortlist · ${left} of ${FREE_NOTES} introductions left`}
          </p>
          <h1>Your shortlist.</h1>
          <p className="quiet">
            {profile.interests.join(' · ')} · {profile.study} · {profile.city}
            {profile.pressure ? ` · Pressure on ${profile.pressure}` : ''}
          </p>
        </div>
        <p className="count">{member ? 'Member' : `${used}/${FREE_NOTES}`}</p>
      </header>

      {featured && (
        <article className="path-card">
          <ol className="path">
            <li className="done">Application</li>
            <li className={used > 0 ? 'now' : ''}>
              Notes · {used}/{FREE_NOTES}
            </li>
            <li className={member ? 'done' : ''}>{member ? 'Member' : 'The room'}</li>
          </ol>
          <p className="eyebrow">
            {featured.trek.kind} · {member ? 'Open to you' : 'This is the paid step'}
          </p>
          <h2>{featured.trek.name}</h2>
          <p className="why">
            {featured.interests.length
              ? `Fits ${featured.interests.join(' and ')}. `
              : ''}
            {featured.trek.summary} Notes stay at {NOTE_LIMIT} characters. This day is what membership is for.
          </p>
          <button className="btn solid" type="button" onClick={() => onUpgrade(null)}>
            {member ? 'See the day' : 'Continue to membership'}
          </button>
        </article>
      )}

      <Group
        title="You can write"
        note={`${NOTE_LIMIT} characters. ${FREE_NOTES} introductions on the free plan.`}
        matches={writable}
        notes={notes}
        member={member}
        profile={profile}
        left={left}
        onBegin={begin}
      />
      <Group
        title="In the room"
        note="These people are not a note. You meet them on a trek."
        matches={room}
        notes={notes}
        member={member}
        profile={profile}
        left={left}
        onBegin={begin}
      />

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
            <p className="eyebrow" id="note-title">
              Write {open.person.name.split(' ')[0]} · {left} left
            </p>
            <h2>{NOTE_LIMIT} characters. Make them count.</h2>
            <p className="quiet">{open.person.ask}</p>
            <label className="field">
              <span>Your note</span>
              <textarea
                rows={5}
                maxLength={NOTE_LIMIT}
                value={draft}
                onChange={(event) => setDraft(event.target.value.slice(0, NOTE_LIMIT))}
                placeholder={`I’m finishing ${profile.study} at ${profile.school} and looking for ${profile.aim}.`}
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
              <button className="btn solid" type="submit" disabled={!draft.trim() || draft.length > NOTE_LIMIT}>
                Send note
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}

function Group({ title, note, matches, notes, member, profile, left, onBegin }) {
  if (matches.length === 0) return null
  return (
    <div className="group-block">
      <header className="group-head">
        <h2>{title}</h2>
        <p className="quiet">{note}</p>
      </header>
      <div className="directory">
        {matches.map((match) => {
          const sent = notes[match.person.id]
          const locked = match.person.access === 'member' && !member
          const blocked = !sent && !locked && left === 0
          const trek = TREKS.find((item) => item.id === match.person.trek)
          let label = 'Reach out'
          if (sent) label = 'Edit note'
          else if (locked) label = 'Meet in person'
          else if (blocked) label = 'Limit reached'
          return (
            <article className="person" key={match.person.id}>
              <Portrait person={match.person} />
              <div>
                <p className="meta">
                  <em className={`pill ${fitLabel(match.score) === 'Strong fit' ? 'strong' : ''}`}>
                    {fitLabel(match.score)}
                  </em>
                  {locked ? <em className="pill lock">In the room</em> : <em className="pill">Open</em>}
                  {match.person.city}
                </p>
                <h2>{match.person.name}</h2>
                <p className="quiet">
                  {match.person.title} at {match.person.company} · {match.person.tenure}
                </p>
                <p className="why">{whyLine(match, profile)}</p>
                <p className="bio">{match.person.bio}</p>
                {locked && trek && (
                  <p className="sent">On {trek.name}. A note does not reach {match.person.name.split(' ')[0]}.</p>
                )}
                {sent && <p className="sent">Note sent. “{sent}”</p>}
              </div>
              <div className="person-action">
                <button className={`btn ${locked || blocked ? 'ghost' : 'solid'}`} type="button" onClick={() => onBegin(match)}>
                  {label}
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
