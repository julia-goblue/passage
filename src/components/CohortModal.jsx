import { useEffect, useState } from 'react'
import { COHORT_PITCH } from '../data.js'
import { track as log, saveEmail } from '../tracking.js'

const SCALE = [1, 2, 3, 4, 5]

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

// Fake-door test: measures interest in a cohort program. No payment, no pricing.
export default function CohortModal({ from, cohort, onClose }) {
  const [rating, setRating] = useState(null)
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const emailOk = !email.trim() || validEmail(email)

  function submit(event) {
    event.preventDefault()
    if (!rating || !emailOk) return
    const given = Boolean(email.trim())
    log('cohort_interest_submitted', { rating, email_given: given, from, cohort: cohort?.id || null })
    if (given) saveEmail(email)
    setDone(true)
  }

  return (
    <div className="scrim center" role="presentation" onClick={onClose}>
      <div
        className="sheet cohort"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cohort-title"
        onClick={(event) => event.stopPropagation()}
      >
        {done ? (
          <>
            <h2 id="cohort-title">Thanks!</h2>
            <p className="lede tight">The cohort is coming soon. {email.trim() ? 'We’ll email you when it opens.' : ''}</p>
            <div className="sheet-actions">
              <button className="btn solid" type="button" onClick={onClose}>
                Back to exploring
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={submit}>
            <h2 id="cohort-title">{cohort ? `Join ${cohort.name}` : 'Join a cohort'}</h2>
            <p className="quiet">{COHORT_PITCH}</p>

            <fieldset className="rating">
              <legend>How interested are you in joining {cohort ? 'this cohort' : 'a cohort like this'}?</legend>
              <div className="scale">
                {SCALE.map((value) => (
                  <button
                    type="button"
                    key={value}
                    className={rating === value ? 'on' : ''}
                    aria-pressed={rating === value}
                    onClick={() => setRating(value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <div className="scale-ends" aria-hidden="true">
                <span>Not interested</span>
                <span>Very interested</span>
              </div>
            </fieldset>

            <label className="field">
              <span>Email for updates (optional)</span>
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@school.edu"
                autoComplete="email"
                inputMode="email"
              />
            </label>
            {!emailOk && <p className="char hot">That email doesn’t look right.</p>}

            <div className="sheet-actions">
              <button className="btn ghost" type="button" onClick={onClose}>
                Not now
              </button>
              <button className="btn solid" type="submit" disabled={!rating || !emailOk}>
                Submit
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
