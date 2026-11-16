-- 0059 — Skills Check rep events (CURE-08, Oct 30, 2026).
--
-- STAGED Oct 30, 2026 — NOT APPLIED. Numbered 0059: 0056 is the
-- F-2 observability slot on the Launch Sitting list; 0057 (B1
-- probe) and 0058 (Gauge) stand staged ahead of this one. This
-- migration applies at the Launch Sitting with the rest of the
-- staged set, under the sitting's own read-back discipline
-- (migration state is proven by live read-back, never by file
-- headers).
--
-- The production face of the Stage B instrument's rep log
-- (lib/rep-log.ts · lib/rep-log.server.ts; spec: R&I's
-- requirements note in the R-12 record, Oct 27, 2026). Three
-- server-recorded events in the order of a rep's life —
-- rep_opened · rep_completed · drill_prescribed — carrying rep
-- METADATA only: the member key (the account's pseudonymous auth
-- id), the sheet id, the pathway, the rep mode (partner · station
-- · mental — only physical modes count; mental reps are recorded,
-- labeled, never counted), the structured outcome, and the
-- break-point step numbers as numbers. The insider flag is
-- stamped server-side from the account at record time; the pool
-- (Stage B's first 30 non-insider openers) excludes insiders.
--
-- Bounds carried in the schema itself: no free-text column exists
-- — the member's self-critique text has no column to land in
-- (F-1 doctrine: the critique is private; the instrument measures
-- behavior, not content). No device data, no email, no name.
--
-- Until this applies, production inserts log their failure and
-- the API reports not-recorded (the caller hears the truth); the
-- rig face counts exactly from its JSON log, and Stage B — a
-- post-launch instrument — does not open until the log exists.
--
-- RLS posture (0039's pattern): RLS enabled with deliberately NO
-- policies — service-role access only. A member's read-back of
-- their own events is served by the API through the service role,
-- keyed to the caller's own account id; nothing here is anon- or
-- user-readable directly.

create table if not exists public.rep_events (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('rep_opened', 'rep_completed', 'drill_prescribed')),
  member_key text not null,
  sheet_id text not null,
  pathway text not null,
  mode text check (mode in ('partner', 'station', 'mental')),
  outcome text check (outcome in ('clean', 'not-clean')),
  break_steps jsonb not null default '[]'::jsonb,
  drill_id text,
  insider boolean not null default false,
  at timestamptz not null default now()
);

create index if not exists rep_events_kind_idx on public.rep_events (kind);
create index if not exists rep_events_sheet_idx on public.rep_events (sheet_id);
create index if not exists rep_events_member_idx on public.rep_events (member_key);
create index if not exists rep_events_insider_idx on public.rep_events (insider);

alter table public.rep_events enable row level security;
