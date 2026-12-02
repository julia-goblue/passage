import { useState } from 'react'
import { PadSteps } from './Pads.jsx'
import { CITIES, COHORTS, GOALS, MAJORS, TIMING, YEARS } from '../data.js'

const EMPTY = {
  name: '',
  email: '',
  city: 'New York',
  school: '',
  major: 'Business',
  year: '2026',
  cohort: COHORTS[0].id,
  goal: '',
  timing: '',
}

const STEPS = ['You', 'School', 'Trek']

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export default function Apply({ initial, answers, onCancel, onDone }) {
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState(() => {
    const major = MAJORS.includes(answers?.major) ? answers.major : EMPTY.major
    const cohort = COHORTS.some((item) => item.id === answers?.cohort) ? answers.cohort : EMPTY.cohort
    return { ...EMPTY, major, cohort, ...initial }
  })

  function patch(partial) {
    setDraft((current) => ({ ...current, ...partial }))
  }

  const ready = [
    draft.name.trim().length > 1 && validEmail(draft.email),
    draft.school.trim().length > 1 && Boolean(draft.cohort),
    Boolean(draft.goal && draft.timing),
  ][step]

  function next() {
    if (!ready) return
    if (step < STEPS.length - 1) {
      setStep((current) => current + 1)
      return
    }
    onDone({ ...draft, name: draft.name.trim(), email: draft.email.trim(), school: draft.school.trim() })
  }

  return (
    <div className="apply">
      <div className="panel">
        <header className="panel-head">
          <button className="link-btn" type="button" onClick={step === 0 ? onCancel : () => setStep((current) => current - 1)}>
            ← Back
          </button>
          <PadSteps steps={STEPS} current={step} small />
        </header>

        {step === 0 && (
          <section>
            <h1>Who’s applying?</h1>
            <label className="field">
              <span>Name</span>
              <input value={draft.name} onChange={(event) => patch({ name: event.target.value })} placeholder="Your name" autoComplete="name" />
            </label>
            <label className="field">
              <span>Email</span>
              <input value={draft.email} onChange={(event) => patch({ email: event.target.value })} placeholder="you@school.edu" autoComplete="email" inputMode="email" />
            </label>
            <label className="field">
              <span>City</span>
              <select value={draft.city} onChange={(event) => patch({ city: event.target.value })}>
                {CITIES.map((city) => (
                  <option key={city}>{city}</option>
                ))}
              </select>
            </label>
          </section>
        )}

        {step === 1 && (
          <section>
            <h1>Your school and cohort</h1>
            <label className="field">
              <span>School</span>
              <input value={draft.school} onChange={(event) => patch({ school: event.target.value })} placeholder="Your college or university" />
            </label>
            <div className="split">
              <label className="field">
                <span>Major</span>
                <select value={draft.major} onChange={(event) => patch({ major: event.target.value })}>
                  {MAJORS.map((major) => (
                    <option key={major}>{major}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Grad year</span>
                <select value={draft.year} onChange={(event) => patch({ year: event.target.value })}>
                  {YEARS.map((year) => (
                    <option key={year}>{year}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field">
              <span>Cohort{answers?.cohort === draft.cohort ? ' · from your Explorer path' : ''}</span>
              <select value={draft.cohort} onChange={(event) => patch({ cohort: event.target.value })}>
                {COHORTS.map((cohort) => (
                  <option key={cohort.id} value={cohort.id}>
                    {cohort.name}
                  </option>
                ))}
              </select>
            </label>
          </section>
        )}

        {step === 2 && (
          <section>
            <h1>What do you want from a trek?</h1>
            <div className="chips roomy">
              {GOALS.map((goal) => (
                <button
                  type="button"
                  key={goal.id}
                  className={`chip ${draft.goal === goal.id ? 'on' : ''}`}
                  aria-pressed={draft.goal === goal.id}
                  onClick={() => patch({ goal: goal.id })}
                >
                  {goal.label}
                </button>
              ))}
            </div>
            <p className="group-label">When can you go?</p>
            <div className="chips roomy">
              {TIMING.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`chip ${draft.timing === item ? 'on' : ''}`}
                  aria-pressed={draft.timing === item}
                  onClick={() => patch({ timing: item })}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="panel-actions">
          <button className="btn solid" type="button" disabled={!ready} onClick={next}>
            {step === STEPS.length - 1 ? 'Submit application' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  )
}
