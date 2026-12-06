// Turns raw events into the numbers on the stats page.

export const GOALS = { clickRate: 0.3, highInterest: 0.5, inPerson: 25 }

function count(list) {
  const totals = {}
  for (const item of list) if (item) totals[item] = (totals[item] || 0) + 1
  return Object.entries(totals).sort((a, b) => b[1] - a[1])
}

// Online is every visit that did not come in through the in-person link,
// including visits with no ?src= tag.
function isOnline(src) {
  return src !== 'inperson'
}

export function computeStats(allEvents, emailsBySource = {}, filter = 'all') {
  const events =
    filter === 'all'
      ? allEvents
      : filter === 'online'
        ? allEvents.filter((event) => isOnline(event.src))
        : allEvents.filter((event) => event.src === filter)
  const sessions = new Map()
  for (const event of events) {
    if (!sessions.has(event.session_id)) sessions.set(event.session_id, [])
    sessions.get(event.session_id).push(event)
  }
  const visitors = sessions.size
  const of = (name) => events.filter((event) => event.event === name)
  const sessionsWith = (name) => new Set(of(name).map((event) => event.session_id)).size
  const share = (part) => (visitors ? part / visitors : 0)

  // Time on site: first to last event in each session.
  const minutes = [...sessions.values()].map((list) => {
    const times = list.map((event) => new Date(event.created_at).getTime())
    return (Math.max(...times) - Math.min(...times)) / 60000
  })

  // Quiz: the first pick on the start screen has no "via"; "not sure" routing adds one with via.
  const firstPicks = of('field_selected').filter((event) => !event.props?.via)
  const started = new Set(firstPicks.map((event) => event.session_id))
  const notSure = new Set(firstPicks.filter((event) => event.props?.field === 'not_sure').map((event) => event.session_id))
  const completed = new Set(of('quiz_completed').map((event) => event.session_id))
  const ofStarted = (set) => (started.size ? [...set].filter((id) => started.has(id)).length / started.size : 0)

  const clicks = of('cohort_join_clicked')
  const clickedSessions = sessionsWith('cohort_join_clicked')

  // One rating per session: the latest one counts.
  const latest = new Map()
  for (const event of of('cohort_interest_submitted')) {
    const rating = Number(event.props?.rating)
    if (rating >= 1 && rating <= 5) latest.set(event.session_id, rating)
  }
  const ratings = [...latest.values()]
  const distribution = [1, 2, 3, 4, 5].map((value) => ratings.filter((rating) => rating === value).length)
  const high = ratings.filter((rating) => rating >= 4).length

  const emails =
    filter === 'all'
      ? Object.values(emailsBySource).reduce((sum, value) => sum + value, 0)
      : filter === 'online'
        ? Object.entries(emailsBySource).reduce((sum, [src, value]) => sum + (isOnline(src) ? value : 0), 0)
        : emailsBySource[filter] || 0

  const inPerson = new Set(allEvents.filter((event) => event.src === 'inperson').map((event) => event.session_id)).size

  return {
    visitors,
    quizStarted: started.size,
    notSureShare: ofStarted(notSure),
    notSureCount: notSure.size,
    completionRate: ofStarted(completed),
    completedCount: [...completed].filter((id) => started.has(id)).length,
    prosPerSession: visitors ? of('professional_viewed').length / visitors : 0,
    padsPerSession: visitors ? of('lily_pad_clicked').length / visitors : 0,
    compareShare: share(sessionsWith('compare_used')),
    avgMinutes: minutes.length ? minutes.reduce((a, b) => a + b, 0) / minutes.length : 0,
    topFields: count(of('field_selected').map((event) => event.props?.field).filter((field) => field !== 'not_sure')),
    topCohorts: count(of('quiz_completed').map((event) => event.props?.cohort)),
    cohortClicks: clicks.length,
    clickedSessions,
    clickRate: share(clickedSessions),
    ratingsCount: ratings.length,
    avgRating: ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0,
    highShare: ratings.length ? high / ratings.length : 0,
    distribution,
    emails,
    inPerson,
  }
}

const COLUMNS = ['created_at', 'session_id', 'src', 'event', 'props']

function cell(value) {
  const text = typeof value === 'string' ? value : JSON.stringify(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

// All events, no emails (emails are never sent to this page).
export function toCsv(events) {
  return [COLUMNS.join(','), ...events.map((event) => COLUMNS.map((key) => cell(event[key])).join(','))].join('\n')
}
