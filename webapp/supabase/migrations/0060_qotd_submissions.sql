-- 0060 — Daily Size-Up graded submissions (QOTD gate-at-submit
-- conform, Oct 30, 2026).
--
-- STAGED Oct 30, 2026 — NOT APPLIED. Numbered 0060: 0056 is the
-- F-2 observability slot on the Launch Sitting list; 0057 (B1
-- probe), 0058 (Gauge), and 0059 (rep events) stand staged ahead
-- of this one. This migration applies at the Launch Sitting with
-- the rest of the staged set, under the sitting's own read-back
-- discipline (migration state is proven by live read-back, never
-- by file headers).
--
-- The production face of the Daily Size-Up's graded-submission log
-- (lib/qotd-submit.ts · lib/qotd-submit.server.ts; ruling: Eric,
-- via the seat, Oct 30, 2026 — REQUIRE SIGN-IN TO SUBMIT on the
-- Daily Size-Up). One row per graded submission act: the member
-- key (the account's pseudonymous auth id), the canonical QOTD day
-- number, the question's id, the pick, and the server's grade.
-- A member's first row for a day is that day's graded submission
-- of record; later rows for the same day stand as attempts in the
-- log and never overwrite it.
--
-- Bounds carried in the schema itself: submission METADATA only —
-- no free-text column exists, no device data, no email, no name.
-- The streak itself does NOT move here: it stays in the device
-- store (lib/retention) under the standing per-device design; this
-- log is the account-side record the sign-in gate rules over.
--
-- Until this applies, production inserts log their failure and
-- the API reports not-recorded (the caller hears the truth); the
-- rig face counts exactly from its JSON log.
--
-- RLS posture (0039's pattern): RLS enabled with deliberately NO
-- policies — service-role access only. A member's read-back of
-- their own submissions is served by the API through the service
-- role, keyed to the caller's own account id; nothing here is
-- anon- or user-readable directly.

create table if not exists public.qotd_submissions (
  id bigint generated always as identity primary key,
  member_key text not null,
  day_number integer not null,
  question_id text not null,
  picked integer not null,
  correct boolean not null,
  at timestamptz not null default now()
);

create index if not exists qotd_submissions_member_idx on public.qotd_submissions (member_key);
create index if not exists qotd_submissions_day_idx on public.qotd_submissions (day_number);

alter table public.qotd_submissions enable row level security;
