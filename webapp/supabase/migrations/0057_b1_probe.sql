-- 0057 — B1 probe sessions + uptake events (G-23, Oct 29, 2026).
--
-- STAGED Oct 29, 2026 — NOT APPLIED. Numbered 0057: 0056 is the F-2
-- observability slot on the Launch Sitting list. This migration
-- applies at the Launch Sitting with the rest of the staged set,
-- under the sitting's own read-back discipline (migration state is
-- proven by live read-back, never by file headers).
--
-- The B1 probe is a demand instrument, not a product: fifteen
-- IRC code-fact questions keyed to the candidate's pick of the 2021
-- or 2024 IRC, built in the Diagnostic engine's grammar on the
-- mini-check's posture (lib/b1-probe.ts · lib/b1-probe.server.ts).
-- Sessions are anonymous single-use tokens; grading is server-side
-- and a session grades once. The events table is the probe's whole
-- commercial purpose: the three uptake counters (door_opened ·
-- set_started · set_finished) with metadata only — the edition in
-- play and, where signed in, the member's own account id. No answers,
-- no scores, and no other visitor data are ever written.
--
-- Until this applies, the production writes log and the run still
-- completes (the diagnostic posture) — the probe never takes the
-- estate down, and the rig face counts exactly from its JSON log.
--
-- RLS posture (0039's pattern): RLS enabled with deliberately NO
-- policies — service-role access only; nothing here is anon- or
-- user-readable, because nothing here is a member surface.

create table if not exists public.b1_probe_sessions (
  token text primary key,
  edition integer not null check (edition in (2021, 2024)),
  item_ids jsonb not null default '[]'::jsonb,
  user_id text,
  created_at timestamptz not null default now(),
  graded_at timestamptz
);

create table if not exists public.b1_probe_events (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('door_opened', 'set_started', 'set_finished')),
  edition integer check (edition in (2021, 2024)),
  user_id text,
  at timestamptz not null default now()
);

create index if not exists b1_probe_events_kind_idx on public.b1_probe_events (kind);
create index if not exists b1_probe_events_edition_idx on public.b1_probe_events (edition);

alter table public.b1_probe_sessions enable row level security;
alter table public.b1_probe_events enable row level security;
