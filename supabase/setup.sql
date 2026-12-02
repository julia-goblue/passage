-- Lilypath demo tracking: run this once in Supabase (SQL Editor -> New query -> paste -> Run).
-- Visitors can only ADD rows. Nobody can read them with the public key.
-- The stats page reads them through the admin-stats function, which checks a password.

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  session_id text not null check (length(session_id) between 8 and 64),
  src text not null default 'direct' check (length(src) <= 32),
  event text not null check (event in (
    'page_view', 'field_selected', 'quiz_answer', 'quiz_completed',
    'cohort_viewed', 'professional_viewed', 'lily_pad_clicked', 'branch_chosen',
    'compare_used', 'cohort_join_clicked', 'cohort_interest_submitted'
  )),
  props jsonb not null default '{}'::jsonb check (pg_column_size(props) < 2000)
);

-- Emails are kept apart from events, with no session ID, so they can't be tied to anyone's clicks.
create table if not exists public.emails (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  src text not null default 'direct' check (length(src) <= 32),
  email text not null check (length(email) between 3 and 254)
);

alter table public.events enable row level security;
alter table public.emails enable row level security;

revoke all on public.events, public.emails from anon, authenticated;
grant insert on public.events, public.emails to anon;

drop policy if exists "Visitors can add events" on public.events;
create policy "Visitors can add events" on public.events for insert to anon with check (true);

drop policy if exists "Visitors can add emails" on public.emails;
create policy "Visitors can add emails" on public.emails for insert to anon with check (true);
