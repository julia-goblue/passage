import { useEffect, useState } from 'react'
import { PadSteps } from './Pads.jsx'
import { PROGRAM_FEE } from '../data.js'
import { cohortById, treksFor } from '../logic.js'

const STAGES = ['Apply', 'Accepted', 'Confirm', 'Go on treks']

export default function Program({ answers, profile, paid, rsvps, onApply, onExplore, onPay, onRsvp }) {
  const [paying, setPaying] = useState(false)
  const cohort = cohortById(profile?.cohort) || cohortById(answers?.cohort)
  const treks = cohort ? treksFor(cohort.id) : []
  const stage = !profile ? 0 : !paid ? 2 : 3

  useEffect(() => {
    if (!paying) return undefined
    function onKey(event) {
      if (event.key === 'Escape') setPaying(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paying])

  return (
    <section className="page">
      <header className="result-head">
        <p className="eyebrow">Cohort Program</p>
        <h1>
          {stage === 0 && (cohort ? `Join ${cohort.name}.` : 'Meet them where they work.')}
          {stage === 2 && `You’re accepted into ${cohort.name}.`}
          {stage === 3 && `You’re in ${cohort.name}.`}
        </h1>
        <p className="lede tight">
          {stage === 0 && 'A small cohort visits companies in your field to meet the people there.'}
          {stage === 2 && 'Confirm your seat to join this season’s treks.'}
          {stage === 3 && 'Request a seat on any of your cohort’s treks.'}
        </p>
        <PadSteps steps={STAGES} current={stage} small />
        <div className="hero-actions">
          {stage === 0 && (
            <button className="btn solid big" type="button" onClick={onApply}>
              Apply. It’s free
            </button>
          )}
          {stage === 0 && !cohort && (
            <button className="link-btn" type="button" onClick={onExplore}>
              Not sure which cohort? Find your path →
            </button>
          )}
          {stage === 2 && (
            <button className="btn solid big" type="button" onClick={() => setPaying(true)}>
              Confirm my seat
            </button>
          )}
        </div>
        {stage === 2 && <p className="fine">Preview only. Real applications are reviewed by a person.</p>}
      </header>

      {treks.length > 0 && (
        <div className="cards">
          {treks.map((trek) => {
            const requested = Boolean(rsvps[trek.id])
            return (
              <article className="card trek" key={trek.id}>
                <div className="card-body">
                  <p className="meta">
                    {trek.city} · {trek.date}
                  </p>
                  <h2>{trek.host}</h2>
                  <ul className="agenda">
                    {trek.agenda.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="card-action">
                  <button
                    className="btn ghost"
                    type="button"
                    disabled={!paid || requested}
                    onClick={() => onRsvp(trek.id)}
                  >
                    {requested ? 'Seat requested' : 'Request a seat'}
                  </button>
                  {!paid && <p className="spots">Opens once you confirm</p>}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {paying && (
        <div className="scrim center" role="presentation" onClick={() => setPaying(false)}>
          <div
            className="sheet pay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pay-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="pay-title">
              {PROGRAM_FEE.price} <em>/ {PROGRAM_FEE.unit}</em>
            </h2>
            <ul className="includes">
              <li>Every {cohort.name} trek this season</li>
              <li>Meet employees 1–4 years in</li>
              <li>The Explorer stays free</li>
            </ul>
            <div className="sheet-actions">
              <button className="btn ghost" type="button" onClick={() => setPaying(false)}>
                Not now
              </button>
              <button
                className="btn solid"
                type="button"
                onClick={() => {
                  onPay()
                  setPaying(false)
                }}
              >
                Confirm my seat
              </button>
            </div>
            <p className="fine">Preview only. Nothing is charged.</p>
          </div>
        </div>
      )}
    </section>
  )
}
