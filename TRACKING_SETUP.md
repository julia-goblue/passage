# Demo tracking and stats: setup

The demo logs anonymous events to Supabase and shows the results at `/admin/`.
The website stays on GitHub Pages; Supabase only stores the data.

## One-time Supabase setup (about 10 minutes)

1. **Create the tables.** In Supabase, open **SQL Editor → New query**, paste all of
   `supabase/setup.sql`, and click **Run**. Visitors can only add rows; nobody can read
   them with the public key.
2. **Add the stats function.** Open **Edge Functions → Deploy a new function → Via editor**.
   Name it exactly `admin-stats`, paste all of `supabase/functions/admin-stats/index.ts`,
   and deploy. Then open the function's settings and turn **off** "Verify JWT"
   (the function checks the admin password itself).
3. **Set the admin password.** Open **Edge Functions → Secrets** and add
   `ADMIN_PASSWORD` with a password of your choice. It never goes in the code.
4. **Connect the website.** Copy `.env.example` to `.env` and fill in the project URL and
   the publishable (or anon) key from **Project Settings → API**. Both are safe to make
   public: the database only accepts new rows from visitors. Commit `.env`: the GitHub
   Pages build reads it, so without it the live site tracks nothing.

## Run it locally

```
npm install
npm run dev
```

- Site: http://localhost:5173/?src=inperson
- Stats: http://localhost:5173/admin/

Without a `.env`, the site still works and the stats page shows test events from your
own browser only.

## Deploy

The site is called Lilypath; the GitHub repo is still named `passage`, so the links keep that name.
Merging into `main` publishes to GitHub Pages automatically (see `.github/workflows/pages.yml`).

- In-person link: https://julia-goblue.github.io/passage/?src=inperson
- Online link: https://julia-goblue.github.io/passage/?src=online
- Stats: https://julia-goblue.github.io/passage/admin/

## What gets logged

Every event has a timestamp, an anonymous session ID (random, kept in the visitor's
browser) and the `src` tag from the link.

| Event | Extra details |
| --- | --- |
| `page_view` | page |
| `field_selected` | field (`not_sure` for "I'm not sure yet"; `via: not_sure` when the mini-quiz routes to a field) |
| `quiz_answer` | question, answer |
| `quiz_completed` | cohort, field |
| `cohort_viewed` | cohort |
| `professional_viewed` | cohort, professional |
| `lily_pad_clicked` | cohort, professional, pad |
| `compare_used` | cohort, professionals compared |
| `cohort_join_clicked` | where it was clicked, cohort if known |
| `cohort_interest_submitted` | rating 1–5, cohort if known, whether an email was given |

Emails go to a separate `emails` table with no session ID, and the stats page only
ever shows a count.

## Swapping in real data

All three files in `src/data/` are sample data:

- `quiz.sample.json`: the questions. Each answer either leads to another question
  (`next`) or lands on a cohort (`cohort`).
- `cohorts.sample.json`: the niche cohorts, each tied to a field.
- `professionals.sample.json`: the people. Each has a `path` of steps (role, company
  type, years, `hop`, skills, how they got there, advice). A `hop` of "Switched fields",
  "Back to school", "Moved sideways" or "Changed companies" makes the path zigzag.
