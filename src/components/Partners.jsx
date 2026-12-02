import { useState } from 'react'
import { COHORTS } from '../data.js'

export default function Partners({ partner, onSubmit }) {
  return (
    <section className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">For companies & professionals</p>
          <h1>Meet future hires on your terms.</h1>
          <p className="lede tight">
            Passage brings small, pre-screened cohorts of grads to you. It’s more targeted than a
            career fair, and your team only gives the time it chooses to.
          </p>
        </div>
      </header>

      <div className="partner-grid">
        <article className="dossier">
          <p className="eyebrow">Companies</p>
          <h2>Host a trek</h2>
          <ul className="includes">
            <li>We bring 8 to 12 grads who applied and were accepted into a cohort in your field.</li>
            <li>Your employees one to four years in lead the day. Grads relate to them most.</li>
            <li>You build a pipeline of people you’ve already met in person.</li>
            <li>Companies pay a hosting fee. We handle applications, scheduling, and travel.</li>
          </ul>
          <HostForm saved={partner.company} onSubmit={(form) => onSubmit('company', form)} />
        </article>

        <article className="dossier">
          <p className="eyebrow">Early-career professionals</p>
          <h2>Share your path</h2>
          <ul className="includes">
            <li>Tell students what your job really involves and how you got there.</li>
            <li>Choose how many requests you’ll take each week. We never send more than that.</li>
            <li>Help people who are where you were a few years ago.</li>
          </ul>
          <MentorForm saved={partner.mentor} onSubmit={(form) => onSubmit('mentor', form)} />
        </article>
      </div>
    </section>
  )
}

function HostForm({ saved, onSubmit }) {
  const [form, setForm] = useState({ company: '', email: '', cohort: COHORTS[0].id })
  if (saved) {
    return <p className="sent">Thanks, {saved.company}. We’ll be in touch about hosting a trek.</p>
  }
  const ready = form.company.trim().length > 1 && /\S+@\S+\.\S+/.test(form.email)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (ready) onSubmit({ ...form, company: form.company.trim() })
      }}
    >
      <label className="field">
        <span>Company</span>
        <input value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} />
      </label>
      <label className="field">
        <span>Work email</span>
        <input value={form.email} inputMode="email" onChange={(event) => setForm({ ...form, email: event.target.value })} />
      </label>
      <label className="field">
        <span>Which cohort fits your team?</span>
        <select value={form.cohort} onChange={(event) => setForm({ ...form, cohort: event.target.value })}>
          {COHORTS.map((cohort) => (
            <option key={cohort.id} value={cohort.id}>
              {cohort.name}
            </option>
          ))}
        </select>
      </label>
      <button className="btn solid form-btn" type="submit" disabled={!ready}>
        I’m interested in hosting
      </button>
    </form>
  )
}

function MentorForm({ saved, onSubmit }) {
  const [form, setForm] = useState({ name: '', role: '', cap: 3 })
  if (saved) {
    return (
      <p className="sent">
        Thanks, {saved.name}. You’ll get at most {saved.cap} {saved.cap === 1 ? 'request' : 'requests'} a week.
      </p>
    )
  }
  const ready = form.name.trim().length > 1 && form.role.trim().length > 1
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (ready) onSubmit({ ...form, name: form.name.trim(), role: form.role.trim() })
      }}
    >
      <label className="field">
        <span>Name</span>
        <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
      </label>
      <label className="field">
        <span>Your role and company</span>
        <input value={form.role} placeholder="e.g. Analyst at Fieldwork" onChange={(event) => setForm({ ...form, role: event.target.value })} />
      </label>
      <p className="group-label">Most requests per week</p>
      <div className="chips tight">
        {[1, 2, 3, 5].map((cap) => (
          <button
            type="button"
            key={cap}
            className={`chip ${form.cap === cap ? 'on' : ''}`}
            aria-pressed={form.cap === cap}
            onClick={() => setForm({ ...form, cap })}
          >
            {cap}
          </button>
        ))}
      </div>
      <button className="btn solid form-btn" type="submit" disabled={!ready}>
        Share my path
      </button>
    </form>
  )
}
