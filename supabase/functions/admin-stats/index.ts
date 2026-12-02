// Supabase Edge Function: returns all events plus an email COUNT (never the emails)
// to the /admin page, but only with the right password.
// The password is the ADMIN_PASSWORD secret set in Supabase, never stored in the website's code.
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return reply({ error: 'Use POST' }, 405)

  const expected = Deno.env.get('ADMIN_PASSWORD')
  if (!expected) return reply({ error: 'ADMIN_PASSWORD is not set' }, 500)

  const { password } = await req.json().catch(() => ({ password: '' }))
  // Compare hashes so the check takes the same time whatever was typed.
  if (typeof password !== 'string' || (await sha256(password)) !== (await sha256(expected))) {
    await new Promise((resolve) => setTimeout(resolve, 400))
    return reply({ error: 'Wrong password' }, 401)
  }

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  const events = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from('events')
      .select('created_at, session_id, src, event, props')
      .order('created_at', { ascending: true })
      .range(from, from + 999)
    if (error) return reply({ error: error.message }, 500)
    events.push(...data)
    if (data.length < 1000) break
  }

  const emails: Record<string, number> = {}
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from('emails').select('src').range(from, from + 999)
    if (error) return reply({ error: error.message }, 500)
    for (const row of data) emails[row.src] = (emails[row.src] || 0) + 1
    if (data.length < 1000) break
  }

  return reply({ events, emails })
})
