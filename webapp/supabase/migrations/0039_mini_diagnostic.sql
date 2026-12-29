-- The Prevention Desk — 0039: mini-diagnostic (Idea Run #1)
-- STAGED Oct 26, 2026 — NOT APPLIED. (Numbered 0039, not 0038:
-- 0038 is reserved for the PLUS10 storage migration per the
-- coordinator's numbering correction, Oct 26, 2026.) Applies when
-- the mini-check's production face is wired at the launch sitting.
-- Eric ruled the mini-check's free door CREATE (Oct 26, 2026),
-- which is what moves this face from speculative to
-- staged-of-record (the design held it until the door was ruled).
--
-- The mini-check is anonymous: a session is a single-use random
-- token, no account, no identity, no IP-derived fields. Graded
-- telemetry pends on the session ONLY until the visitor's consent
-- decision resolves it (consent writes the benchmark row, then the
-- telemetry purges; decline or expiry purges without writing).
-- Benchmark rows are anonymous aggregates' raw material —
-- publication is aggregate-only, n labeled, n<10 suppressed
-- (ring item 7's brief, separately gated).
--
-- Access: RLS enabled with deliberately NO policies on both tables
-- (the estate's service-role-only posture) — all reads/writes run
-- through the service role in lib/mini-diagnostic.server.ts.

create table public.mini_sessions (
  token             text primary key,
  item_ids          jsonb not null default '[]',
  mix               jsonb not null default '{}',
  created_at        timestamptz not null default now(),
  graded_at         timestamptz,
  pending_telemetry jsonb
);
create index mini_sessions_created_idx on public.mini_sessions (created_at);

create table public.mini_benchmarks (
  id                     uuid primary key default gen_random_uuid(),
  at                     timestamptz not null default now(),
  items                  jsonb not null default '[]',
  quadrant               text not null,
  median_time_correct_sec numeric,
  correct                integer not null,
  total                  integer not null
);
create index mini_benchmarks_at_idx on public.mini_benchmarks (at);

-- ---------- Row-Level Security ----------
-- Enabled with deliberately NO policies: service role only.
alter table public.mini_sessions enable row level security;
alter table public.mini_benchmarks enable row level security;
