-- 0067 — Story + goal entries (the Entries home's accumulation store).
--
-- STAGED Nov 7, 2026 — NOT APPLIED. Like 0065/0066 ahead of it,
-- this migration applies at the Launch Sitting with the staged
-- set, under the sitting's own read-back discipline (migration
-- state is proven by live read-back, never by file headers).
-- Numbered 0067: 0065 is the miss journal's store, 0066 the
-- Notebook's (device-first — never applied), this is the next slot.
--
-- The record of record: Eric's Entries ruling (Nov 7, 2026) —
-- "one Entries home in My Career," with the professional record's
-- Your Story + Your Goal entries recorded there, buildable, and
-- growing with the member: a story that can be added to over a
-- career, goals that accumulate rather than vanish on update.
-- The seam is lib/career-record.server.ts (appendEntries /
-- listStoryEntries / listGoalEntries) over the vocabulary in
-- lib/career-record.ts.
--
-- SHAPE: one row per ENTRY. Every saveStoryGoal whose story or
-- goal arm changes the stored value appends one dated row here;
-- an unchanged re-save appends nothing. The profiles story/goal
-- columns (migration 0025) remain the CURRENT story/goal every
-- existing reader reads — these tables are the growth behind
-- them, never a fork: the newest entry and the columns agree by
-- construction of the seam.
--
-- PRIVACY (ED-10 separation, the 0025/0065 pattern):
--  - owner_id is plain text, deliberately NOT a foreign key —
--    the account-deletion path deletes these rows outright
--    (lib/account.server.ts purges both tables by owner_id).
--  - RLS is enabled with NO policies: the service role (the
--    seam) is the only reader/writer; no client can select.
--  - The content is the member's own declared words — private
--    row data, never read by any entitlement gate, department
--    code, or aggregate.

create table if not exists public.story_entries (
  id uuid primary key,
  owner_id text not null,
  story_started text,
  story_now text,
  story_headed text,
  story_why text,
  service_type text,
  service_years_band text,
  created_at timestamptz not null default now()
);

create index if not exists story_entries_owner_created_idx
  on public.story_entries (owner_id, created_at);

alter table public.story_entries enable row level security;

create table if not exists public.goal_entries (
  id uuid primary key,
  owner_id text not null,
  goal_type text,
  goal_cert text,
  goal_statement text,
  goal_date date,
  goal_state text,
  created_at timestamptz not null default now()
);

create index if not exists goal_entries_owner_created_idx
  on public.goal_entries (owner_id, created_at);

alter table public.goal_entries enable row level security;
