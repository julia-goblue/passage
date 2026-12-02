import { useMemo, useState } from 'react'
import { GOALS, computeStats, toCsv } from './stats.js'
import { connected, devEvents } from '../tracking.js'
import { MAJORS } from '../data.js'

const URL = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
const SAVED = 'passage.adminPassword'

const FILTERS = [
  ['all', 'All'],
  ['inperson', 'In person'],
  ['online', 'Online'],
]

const pct = (value) => `${Math.round(value * 100)}%`
const num = (value, digits = 1) => value.toFixed(digits)

async function fetchStats(password) {
  const response = await fetch(`${URL}/functions/v1/admin-stats`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: KEY },
    body: JSON.stringify({ password }),
  })
  if (response.status === 401) throw new Error('Wrong password.')
  if (!response.ok) throw new Error(`Couldn’t load stats (error ${response.status}).`)
  return response.json()
}

export default function Admin() {
  const local = !connected && import.meta.env.DEV
  const [password, setPassword] = useState(() => sessionStorage.getItem(SAVED) || '')
  const [data, setData] = useState(() => (local ? { events: devEvents(), emails: {} } : null))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all')

  async function load(event) {
    event?.preventDefault()
    if (local) {
      setData({ events: devEvents(), emails: {} })
      return
    }
    setLoading(true)
    setError('')
    try {
      const next = await fetchStats(password)
      sessionStorage.setItem(SAVED, password)
      setData(next)
    } catch (problem) {
      setError(problem.message)
      if (problem.message === 'Wrong password.') sessionStorage.removeItem(SAVED)
    } finally {
      setLoading(false)
    }
  }

  const stats = useMemo(() => (data ? computeStats(data.events, data.emails, filter) : null), [data, filter])

  if (!connected && !local) {
    return (
      <main className="admin narrow">
        <h1>Demo stats</h1>
        <p className="lede">This site isn’t connected to Supabase yet, so there are no stats to show.</p>
      </main>
    )
  }

  if (!data) {
    return (
      <main className="admin narrow">
        <h1>Demo stats</h1>
        <form onSubmit={load}>
          <label className="field">
            <span>Admin password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
          </label>
          {error && <p className="char hot">{error}</p>}
          <div className="panel-actions">
            <button className="btn solid" type="submit" disabled={!password || loading}>
              {loading ? 'Loading…' : 'See stats'}
            </button>
          </div>
        </form>
      </main>
    )
  }

  function download() {
    const blob = new Blob([toCsv(data.events)], { type: 'text/csv' })
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.download = `passage-events-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    window.URL.revokeObjectURL(link.href)
  }

  const s = stats
  const clickOk = s.clickRate >= GOALS.clickRate
  const interestOk = s.ratingsCount > 0 && s.highShare >= GOALS.highInterest
  const inPersonOk = s.inPerson >= GOALS.inPerson

  return (
    <main className="admin">
      <header className="admin-head">
        <div>
          <p className="eyebrow">Passage · assumption test</p>
          <h1>Demo stats</h1>
          {local && <p className="fine">Local test mode: showing events from this browser only. Not connected to Supabase.</p>}
        </div>
        <div className="admin-actions">
          <div className="seg" role="group" aria-label="Visitor source">
            {FILTERS.map(([id, label]) => (
              <button key={id} type="button" className={filter === id ? 'on' : ''} aria-pressed={filter === id} onClick={() => setFilter(id)}>
                {label}
              </button>
            ))}
          </div>
          <button className="btn ghost small" type="button" onClick={() => load()} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <button className="btn solid small" type="button" onClick={download}>
            Download CSV
          </button>
        </div>
      </header>

      <section className="admin-card assumptions">
        <h2>What this demo is testing</h2>
        <ol>
          <li>
            <strong>“Seniors and early post-grads would use the platform to map out potential careers.”</strong>
            <span>Evidence: do users actually explore tracks? (tracks viewed, lily pads clicked, branches explored, time spent)</span>
          </li>
          <li>
            <strong>“Seniors and early post-grads are interested in joining a cohort program.”</strong>
            <span>Evidence: do users click “Join the cohort,” and how interested are they? (click rate, 1–5 interest rating)</span>
          </li>
        </ol>
        <p className="group-label">Success criteria</p>
        <ul className="criteria">
          <Criterion ok={clickOk} label="At least 30% of visitors click “Join the cohort”" value={`${pct(s.clickRate)} now`} />
          <Criterion
            ok={interestOk}
            label="At least 50% of those who rate their interest give it a 4 or 5"
            value={s.ratingsCount ? `${pct(s.highShare)} now` : 'No ratings yet'}
          />
          <Criterion ok={inPersonOk} label="At least 25 in-person participants (rubric)" value={`${s.inPerson} so far`} />
        </ul>
        {filter !== 'all' && <p className="fine">Showing {FILTERS.find(([id]) => id === filter)[1].toLowerCase()} visitors only.</p>}
      </section>

      <section className="admin-card">
        <h2>Assumption 1 · Use of the platform</h2>
        <div className="tiles">
          <Tile label="Unique visitors" value={s.visitors} />
          <Tile label="Viewed at least 1 track" value={pct(s.viewedTrackShare)} />
          <Tile label="Lily pads clicked per visitor" value={num(s.padsPerSession)} />
          <Tile label="Branches explored per visitor" value={num(s.branchesPerSession)} />
          <Tile label="Avg. time on site" value={`${num(s.avgMinutes)} min`} />
        </div>
        <div className="ranks">
          <Ranking
            title="Most-viewed majors"
            rows={s.topMajors.map(([id, total]) => [MAJORS.find((major) => major.id === id)?.label || id, total])}
          />
          <Ranking title="Most-viewed tracks" rows={s.topTracks} />
        </div>
      </section>

      <section className="admin-card">
        <h2>Assumption 2 · Cohort interest</h2>
        <div className="tiles">
          <Tile label="“Join the cohort” clicks" value={s.cohortClicks} />
          <Tile label="Click rate (visitors who clicked)" value={pct(s.clickRate)} note={`${s.clickedSessions} of ${s.visitors}`} />
          <Tile label="Interest ratings" value={s.ratingsCount} />
          <Tile label="Average rating" value={s.ratingsCount ? `${num(s.avgRating)} / 5` : '–'} />
          <Tile label="Rated 4 or 5" value={s.ratingsCount ? pct(s.highShare) : '–'} />
          <Tile label="Emails collected" value={s.emails} />
        </div>
        <RatingChart distribution={s.distribution} />
      </section>
    </main>
  )
}

function Criterion({ ok, label, value }) {
  return (
    <li className={ok ? 'ok' : 'not'}>
      <span aria-hidden="true">{ok ? '✅' : '❌'}</span>
      <span>
        {label} <em>· {value}</em>
        <span className="sr-only">{ok ? ' Met.' : ' Not met yet.'}</span>
      </span>
    </li>
  )
}

function Tile({ label, value, note }) {
  return (
    <div className="tile">
      <p>{label}</p>
      <strong>{value}</strong>
      {note && <span>{note}</span>}
    </div>
  )
}

function Ranking({ title, rows }) {
  return (
    <div>
      <p className="group-label">{title}</p>
      {rows.length ? (
        <ol className="rank">
          {rows.slice(0, 6).map(([name, total]) => (
            <li key={name}>
              <span>{name}</span>
              <em>{total}</em>
            </li>
          ))}
        </ol>
      ) : (
        <p className="quiet">No tracks viewed yet.</p>
      )}
    </div>
  )
}

function RatingChart({ distribution }) {
  const max = Math.max(1, ...distribution)
  const total = distribution.reduce((a, b) => a + b, 0)
  return (
    <figure className="rating-chart">
      <figcaption className="group-label">Interest ratings, 1 (not interested) to 5 (very interested). Bright bars are 4 and 5.</figcaption>
      <div className="bars" role="table" aria-label="Number of people who gave each rating">
        {distribution.map((value, index) => (
          <div className="bar-col" role="row" key={index} title={`Rating ${index + 1}: ${value} ${value === 1 ? 'person' : 'people'}`}>
            <span className="bar-value" role="cell">{value}</span>
            <div className="bar-track">
              <div className={`bar ${index >= 3 ? 'high' : ''}`} style={{ height: `${(value / max) * 100}%` }} />
            </div>
            <span className="bar-label" role="rowheader">{index + 1}</span>
          </div>
        ))}
      </div>
      {total === 0 && <p className="quiet">No ratings yet.</p>}
    </figure>
  )
}
