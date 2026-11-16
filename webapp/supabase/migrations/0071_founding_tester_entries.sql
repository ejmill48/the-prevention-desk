-- 0071 — Founding Tester entries (the one-step entry store,
-- Nov 11, 2026).
-- STAGED Nov 11, 2026 — NOT APPLIED. Applies on Eric's word
-- with the funnel-cure composition fire, ahead of QA's served
-- test entry (migration state is proven by live read-back,
-- never by file headers).
--
-- Record of record: files/Funnel Cure - One-Step Entry -
-- BUILD FILING (App) - 2026-11-11.md. The store behind
-- /api/public/enter (lib/founding-tester.server.ts): one row
-- per entry act from the public one-step form (name + email),
-- written with the service role. The count of record is this
-- table's row count; an entry's number is the count taken
-- immediately after its insert lands. Duplicate emails stand
-- as separate entries — an entry is a person's act of
-- entering; the pick de-duplicates at pick time, at the Desk.
-- No face reads this table back; the pick works from the
-- store after the window closes (Sun Nov 15, 2026, 10:06 AM
-- PT — the route refuses entries at and after the close
-- server-side, so no row can land late).
--
-- Until this applies, production inserts fail and the route
-- answers 503 honestly — the entry wasn't recorded, and the
-- face says so (the corrections intake's fail-safe posture).
--
-- Posture (the 0060/0070 pattern): RLS enabled with NO
-- policies — service-role access only.

create table if not exists public.founding_tester_entries (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  created_at timestamptz not null default now()
);

create index if not exists founding_tester_entries_email_idx
  on public.founding_tester_entries (email);
create index if not exists founding_tester_entries_created_idx
  on public.founding_tester_entries (created_at);

alter table public.founding_tester_entries enable row level security;
-- No policies: service-role only.
