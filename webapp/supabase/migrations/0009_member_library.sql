-- The Prevention Desk — 0009: member library wave (Next Cycle rank 8,
-- Oct 18, 2026): practice-time basis (VDOC-1), per-account library
-- favorites (VDOC-2), and member-entered career dates (MDOC-8).
-- ADDITIVE ONLY — 0001–0008 are untouched. Apply after 0008 at the
-- launch sitting (it joins the sitting run list).
--
-- 1) attempts.duration_seconds: the graded run's measured practice
--    time — the sum of the engine's per-question dwell (seconds a
--    question was on screen), computed server-side at grade time from
--    the dwell map the engine already tracks for the Run Autopsy.
--    NULL on every row graded before this column existed and on any
--    run that carried no dwell: the profile's practice-time figure
--    sums only rows that carry a real measurement and never backfills
--    or estimates (VDOC-1's honesty constraint).
--
-- 2) member_favorites: the member's private library favorites
--    (VDOC-2). item_key is a key into the library catalog the webapp
--    renders (lib/library.ts) — a presentation pointer, not content:
--    no question text, no keys, nothing bank-shaped can live here.
--
-- 3) member_dates: certifications held + renewal dates and training
--    dates the MEMBER enters about themselves (MDOC-8). The Desk
--    never asserts these dates — they are member-supplied data,
--    labeled as such everywhere they print, and no CE or completion
--    claim ever attaches to them. They feed the in-product Training
--    Calendar view (VDOC-5) and its date-keyed reminders.
--
-- Access posture for both new tables: server-mediated only, identical
-- to exam_run_state (0008) — RLS enabled with NO policies; every
-- read/write goes through the /api/member routes with the service
-- role, and the routes take the caller's identity from the server
-- access seam, never from the payload.
--
-- Deletion: user_id cascades from auth.users, so the auth-user delete
-- in lib/account.server.ts removes a member's favorites and dates
-- with the rest of their data — no code-side detach needed.

alter table public.attempts add column if not exists duration_seconds integer;

create table public.member_favorites (
  user_id    uuid not null references auth.users (id) on delete cascade,
  item_key   text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_key)
);

alter table public.member_favorites enable row level security;

create table public.member_dates (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null,
  kind       text not null check (kind in ('certification', 'training')),
  date       date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.member_dates enable row level security;

create index member_dates_user_idx on public.member_dates (user_id, date);
