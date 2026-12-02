import { useState } from 'react'
import {
  ACROSS,
  AIMS,
  CITIES,
  DEGREES,
  EXPERIENCE,
  INTERESTS,
  PROOF_LIMIT,
  SKILL_GROUPS,
  STUDIES,
  TIMING,
  YEARS,
} from '../data.js'

const EMPTY = {
  name: '',
  email: '',
  city: 'New York',
  school: '',
  degree: "Bachelor's",
  study: 'Economics',
  year: '2026',
  interests: [],
  skills: [],
  experience: '',
  proof: '',
  pressure: '',
  across: '',
  timing: '',
  aim: '',
}

const STEPS = 7

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export default function Apply({ initial, onCancel, onDone }) {
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState(() => ({ ...EMPTY, ...initial }))

  function patch(partial) {
    setDraft((current) => ({ ...current, ...partial }))
  }

  function toggle(key, value) {
    setDraft((current) => {
      const list = current[key]
      return {
        ...current,
        [key]: list.includes(value) ? list.filter((item) => item !== value) : [...list, value],
      }
    })
  }

  const proof = draft.proof.trim()
  const ready = [
    draft.name.trim().length > 1 && validEmail(draft.email),
    draft.school.trim().length > 1,
    draft.interests.length > 0,
    draft.skills.length >= 2,
    Boolean(draft.experience) && proof.length >= 40 && proof.length <= PROOF_LIMIT,
    Boolean(draft.pressure && draft.across && draft.timing),
    Boolean(draft.aim),
  ][step]

  function next() {
    if (!ready) return
    if (step < STEPS - 1) {
      setStep((current) => current + 1)
      return
    }
    const skills = draft.skills.includes(draft.pressure) ? draft.skills : [...draft.skills, draft.pressure]
    onDone({
      ...draft,
      skills,
      name: draft.name.trim(),
      email: draft.email.trim(),
      school: draft.school.trim(),
      proof,
    })
  }

  return (
    <div className="apply">
      <div className="panel">
        <header className="panel-head">
          <button className="text-btn" onClick={step === 0 ? onCancel : () => setStep((current) => current - 1)}>
            Back
          </button>
          <p className="eyebrow">
            Application 0{step + 1} / 0{STEPS}
          </p>
        </header>
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${((step + 1) / STEPS) * 100}%` }} />
        </div>

        {step === 0 && (
          <section>
            <h1>Who is applying?</h1>
            <p className="lede tight">City narrows the rooms. The rest of this decides who is worth a note.</p>
            <label className="field">
              <span>Name</span>
              <input value={draft.name} onChange={(event) => patch({ name: event.target.value })} placeholder="Julia Huth" autoComplete="name" />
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
            <h1>Where did you study?</h1>
            <p className="lede tight">A program, a bootcamp, or a degree still in progress.</p>
            <label className="field">
              <span>School or program</span>
              <input value={draft.school} onChange={(event) => patch({ school: event.target.value })} placeholder="University of Chicago" />
            </label>
            <div className="split">
              <label className="field">
                <span>Degree</span>
                <select value={draft.degree} onChange={(event) => patch({ degree: event.target.value })}>
                  {DEGREES.map((degree) => (
                    <option key={degree}>{degree}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Year</span>
                <select value={draft.year} onChange={(event) => patch({ year: event.target.value })}>
                  {YEARS.map((year) => (
                    <option key={year}>{year}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field">
              <span>Field of study</span>
              <select value={draft.study} onChange={(event) => patch({ study: event.target.value })}>
                {STUDIES.map((study) => (
                  <option key={study}>{study}</option>
                ))}
              </select>
            </label>
          </section>
        )}

        {step === 2 && (
          <section>
            <h1>Which work are you aiming toward?</h1>
            <p className="lede tight">Every area you want the shortlist, and the trek, to take seriously.</p>
            <div className="chips">
              {INTERESTS.map((interest) => (
                <button
                  type="button"
                  key={interest}
                  className={`chip ${draft.interests.includes(interest) ? 'on' : ''}`}
                  aria-pressed={draft.interests.includes(interest)}
                  onClick={() => toggle('interests', interest)}
                >
                  {interest}
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 3 && (
          <section>
            <h1>What can you already do?</h1>
            <p className="lede tight">At least two. Tools are not the same thing as judgment.</p>
            {SKILL_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="group-label">{group.label}</p>
                <div className="chips tight">
                  {group.items.map((skill) => (
                    <button
                      type="button"
                      key={skill}
                      className={`chip ${draft.skills.includes(skill) ? 'on' : ''}`}
                      aria-pressed={draft.skills.includes(skill)}
                      onClick={() => toggle('skills', skill)}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {step === 4 && (
          <section>
            <h1>What have you done with it?</h1>
            <p className="lede tight">Not a résumé. One piece of work, and the setting it happened in.</p>
            <div className="chips">
              {EXPERIENCE.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`chip ${draft.experience === item ? 'on' : ''}`}
                  aria-pressed={draft.experience === item}
                  onClick={() => patch({ experience: item })}
                >
                  {item}
                </button>
              ))}
            </div>
            <label className="field">
              <span>The work</span>
              <textarea
                rows={5}
                maxLength={PROOF_LIMIT}
                value={draft.proof}
                onChange={(event) => patch({ proof: event.target.value })}
                placeholder="What you made or argued, who it was for, and what you decided when you didn't have the full picture."
              />
            </label>
            <p className={`char ${proof.length > PROOF_LIMIT - 40 ? 'hot' : ''}`}>
              {proof.length} / {PROOF_LIMIT}
              {proof.length < 40 ? ' · at least a few sentences' : ''}
            </p>
          </section>
        )}

        {step === 5 && (
          <section>
            <h1>Where do you want pressure?</h1>
            <p className="lede tight">The skill you want tested, who should be across the table, and when you can actually show up.</p>
            <label className="field">
              <span>Pressure on</span>
              <select value={draft.pressure} onChange={(event) => patch({ pressure: event.target.value })}>
                <option value="">Choose a skill</option>
                {draft.skills.map((skill) => (
                  <option key={skill}>{skill}</option>
                ))}
              </select>
            </label>
            <p className="group-label">Across the table</p>
            <div className="choices">
              {ACROSS.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`choice ${draft.across === item.id ? 'selected' : ''}`}
                  onClick={() => patch({ across: item.id })}
                >
                  <strong>{item.id}</strong>
                  <span>{item.note}</span>
                </button>
              ))}
            </div>
            <p className="group-label">When you can be in the room</p>
            <div className="chips">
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

        {step === 6 && (
          <section>
            <h1>What should this lead to?</h1>
            <p className="lede tight">One aim. It decides who is a fit to hear from you, and which trek is the paid step.</p>
            <div className="choices">
              {AIMS.map((aim) => (
                <button
                  type="button"
                  key={aim.id}
                  className={`choice ${draft.aim === aim.id ? 'selected' : ''}`}
                  onClick={() => patch({ aim: aim.id })}
                >
                  <strong>{aim.label}</strong>
                  <span>{aim.note}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="panel-actions">
          <button className="btn solid" type="button" disabled={!ready} onClick={next}>
            {step === STEPS - 1 ? 'See who fits' : 'Continue'}
          </button>
          {!ready && step === 3 && <p className="quiet">Choose at least two.</p>}
          {!ready && step === 2 && <p className="quiet">Choose at least one.</p>}
        </div>
      </div>
    </div>
  )
}
