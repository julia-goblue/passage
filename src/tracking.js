// Anonymous event tracking for the demo. Events go to the Supabase "events" table.
// Emails go to a separate "emails" table and are never stored with events.
//
// Every event carries: an anonymous session ID (random, kept in this browser),
// the source tag from the link (?src=inperson, otherwise online), and a timestamp
// that the database adds.

const URL = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
export const connected = Boolean(URL && KEY)

const SESSION_KEY = 'passage.session'
const SRC_KEY = 'passage.src'
const DEV_LOG = 'passage.devEvents'

function randomId() {
  if (crypto.randomUUID) return crypto.randomUUID()
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
}

function stored(key, make) {
  try {
    let value = localStorage.getItem(key)
    if (!value) {
      value = make()
      localStorage.setItem(key, value)
    }
    return value
  } catch {
    return make()
  }
}

export const sessionId = stored(SESSION_KEY, randomId)

// The link's ?src= tag wins; otherwise keep the last one this browser came in with.
function readSource() {
  const fromLink = new URLSearchParams(window.location.search).get('src')
  const clean = fromLink && fromLink.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32)
  try {
    if (clean) localStorage.setItem(SRC_KEY, clean)
    return clean || localStorage.getItem(SRC_KEY) || 'online'
  } catch {
    return clean || 'online'
  }
}

export const source = readSource()

function post(table, row) {
  if (!connected) {
    // Not connected to Supabase (local testing): keep events in this browser only.
    if (import.meta.env.DEV && table === 'events') {
      const log = JSON.parse(localStorage.getItem(DEV_LOG) || '[]')
      log.push({ ...row, created_at: new Date().toISOString() })
      localStorage.setItem(DEV_LOG, JSON.stringify(log))
    }
    return Promise.resolve()
  }
  return fetch(`${URL}/rest/v1/${table}`, {
    method: 'POST',
    keepalive: true,
    headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(row),
  }).catch(() => {})
}

export function track(event, props = {}) {
  return post('events', { session_id: sessionId, src: source, event, props })
}

export function saveEmail(email) {
  return post('emails', { email: email.trim().slice(0, 254), src: source })
}

export function devEvents() {
  try {
    return JSON.parse(localStorage.getItem(DEV_LOG) || '[]')
  } catch {
    return []
  }
}
