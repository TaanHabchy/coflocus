# cofocus

Shared focus rooms. Everyone in a room follows one Pomodoro-style flow timer, sees who else is focusing, and shares the room's look (background, accent, theme, font).

## Run it

```bash
npm install
npm run dev
```

Without Supabase keys the app runs in **demo mode**: rooms sync between tabs of the same browser, which is handy for trying it out. To share rooms with coworkers, connect Supabase:

1. Create a project at supabase.com.
2. **Authentication → Sign In / Providers → enable "Anonymous sign-ins".**
3. **SQL editor →** paste and run each file in `supabase/migrations/` in order (`001_init.sql`, then `002_weight_and_50mb.sql`). It creates the `rooms` table, realtime, the `server_now()` clock RPC and the `backgrounds` storage bucket.
4. `cp .env.example .env.local` and fill in the project URL and anon key from **Project Settings → API**.
5. `npm run dev`.

## Deploy

Push to GitHub, import it into Vercel, and add the same two `VITE_SUPABASE_*` env vars. `vercel.json` already rewrites `/r/:id` to the SPA.

## How syncing works

- The server never ticks. A running timer is stored as `ends_at`, and each client counts down locally, corrected by its measured offset to the server clock.
- Every change is an `UPDATE … WHERE version = n` that bumps `version`, so if two people click Start at the same moment, exactly one wins. When the clock hits 0, every open client tries to advance the phase, and only one succeeds.
- Presence (avatars plus "working on…") uses Supabase Realtime presence.

## Shortcuts

`Space` start/pause · `S` skip · `R` reset · `F` fullscreen · `,` settings

## Security note

There are no accounts, so a room is only as private as its link. RLS lets any signed-in (anonymous) visitor read and update rooms, which means someone holding the anon key could list room names. That's fine for an internal team tool. If you need more, add an org email login and restrict the policies.
