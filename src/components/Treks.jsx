import { useEffect, useState } from 'react'
import { PLANS, TREKS as TREK_LIST } from '../data.js'
import { rankTreks } from '../logic.js'

export default function Treks({ profile, member, plan, rsvps, askPay, payFor, onJoin, onRsvp }) {
  const [open, setOpen] = useState(false)
  const [choice, setChoice] = useState(plan || 'month')
  const treks = rankTreks(profile)
  const hosted = payFor ? TREK_LIST.find((trek) => trek.id === payFor.trek) : null

  useEffect(() => {
    if (askPay) setOpen(true)
  }, [askPay])

  useEffect(() => {
    if (!open) return undefined
    function onKey(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{member ? 'Membership · Active' : 'Membership'}</p>
          <h1>Treks into the room.</h1>
          <p className="lede tight">
            A day with an employer, or a visit to a graduate program. Small, scheduled, and in person.
            The shortlist does not require this.
          </p>
        </div>
        {!member && (
          <button className="btn solid" type="button" onClick={() => setOpen(true)}>
            See membership
          </button>
        )}
      </header>

      <div className="tickets">
        {treks.map(({ trek, interests }) => {
          const requested = Boolean(rsvps[trek.id])
          return (
            <article className="ticket" key={trek.id}>
              <div className="ticket-main">
                <p className="meta">
                  {trek.kind}
                  {interests.length > 0 && <em className="pill strong">Fits {interests.join(' · ')}</em>}
                </p>
                <h2>{trek.name}</h2>
                <p className="quiet">
                  {trek.host} · {trek.city} · {trek.date} · {trek.seats} seats
                </p>
                <p className="why">{trek.summary}</p>
                <div className={member ? 'itinerary' : 'itinerary locked'} aria-hidden={member ? undefined : true}>
                  <ul>
                    {trek.day.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p>
                    <strong>Bring.</strong> {trek.bring}
                  </p>
                  <p>
                    <strong>Where.</strong> {trek.place}
                  </p>
                </div>
              </div>
              <div className="stub">
                {member ? (
                  <>
                    <p>{requested ? 'Requested' : 'Open'}</p>
                    <button
                      className="btn solid small"
                      type="button"
                      disabled={requested}
                      onClick={() => onRsvp(trek.id)}
                    >
                      {requested ? 'Seat requested' : 'Request a seat'}
                    </button>
                  </>
                ) : (
                  <>
                    <p>Members</p>
                    <button className="btn ghost small" type="button" onClick={() => setOpen(true)}>
                      Unlock
                    </button>
                  </>
                )}
              </div>
            </article>
          )
        })}
      </div>

      {open && !member && (
        <div className="scrim center" role="presentation" onClick={() => setOpen(false)}>
          <div
            className="sheet pay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pay-title"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="eyebrow">Membership · the paid step</p>
            <h2 id="pay-title">
              {hosted
                ? `${payFor.name.split(' ')[0]} is in the room at ${hosted.name}.`
                : 'Notes get you so far. The room is membership.'}
            </h2>
            <div className="plans">
              {PLANS.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`choice ${choice === item.id ? 'selected' : ''}`}
                  onClick={() => setChoice(item.id)}
                >
                  <strong>
                    {item.price} <em>{item.unit}</em>
                  </strong>
                  <span>{item.detail}</span>
                </button>
              ))}
            </div>
            <ul className="includes">
              <li>A seat at employer and graduate-program treks</li>
              <li>The schedule, the address, and the people a note cannot reach</li>
              <li>Your five free introductions stay free. This does not add more of them.</li>
            </ul>
            <div className="sheet-actions">
              <button className="btn ghost" type="button" onClick={() => setOpen(false)}>
                Not now
              </button>
              <button className="btn solid" type="button" onClick={() => onJoin(choice)}>
                Become a member
              </button>
            </div>
            <p className="fine">Preview only. Nothing is charged, and membership stays on this device.</p>
          </div>
        </div>
      )}
    </section>
  )
}
