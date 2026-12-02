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
| `track_viewed` | major, track |
| `lily_pad_clicked` | major, track, pad, role |
| `branch_chosen` | major, track, from, to, role |
| `cohort_button_clicked` | where it was clicked (header, home, or a track) |
| `cohort_interest_submitted` | rating 1–5, whether an email was given |

Emails go to a separate `emails` table with no session ID, and the stats page only
ever shows a count.

## Swapping in real career tracks

Edit `src/data/tracks.sample.json`. Each track has `pads`; each pad lists where the frog
can jump next in `next`. `theirPath` is the route the professional actually took.
