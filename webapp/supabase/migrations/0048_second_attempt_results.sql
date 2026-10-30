-- The Prevention Desk — 0048: entered-result store (U10 Rescue Door)
-- STAGED Oct 27, 2026 — NOT APPLIED. Applies at the launch sitting, in
-- the migration run order after 0047 (Bureau Stage 2) and before 0049.
-- RENUMBERED 0047 → 0048 at this build's merge staging (Fork 4 of the
-- Re-Spec build record): 0047 is Bureau Stage 2's of record; the
-- renumber is a filename + header act only — the content below carries
-- no cross-references and no proof depends on its number.
--
-- The record of record: files/U10 Rescue Door - Build Record -
-- Re-Spec - 2026-10-27.md. The door: a member who did not pass enters
-- their own result (keyed to what their regulator's report actually
-- prints — lib/second-attempt.ts's validator is the only shape), and
-- the entry lives in the member's own record, read back ONLY to that
-- account through lib/second-attempt.server.ts via
-- app/api/second-attempt/route.ts.
--
-- R-4 (the proposal's absolute) is this table's design constraint:
-- result data lives only in the member's own record — no public
-- scores, no failure leaderboards, no cohort or department read.
-- Accordingly the payload is opaque jsonb owned by exactly one
-- user_id, there is no aggregate view, no reporting function, and no
-- second reader anywhere in the codebase: the store module offers
-- record + list-own and nothing else.
--
-- user_id carries ON DELETE CASCADE against public.profiles (id)
-- (0001_init.sql): an entered result is the member's own data, not
-- legal evidence — when the account is deleted, the results die with
-- it. (Contrast 0045's consent records, retained under their own
-- policy: a consent record is the Desk's legal evidence; a score a
-- member typed in is not.)
--
-- Access: RLS enabled with deliberately NO policies (the orders /
-- launch_list / 0038 / 0046 posture) — service role only. Members
-- never read the store directly; the API route resolves the verified
-- session server-side and keys every read and write to that user id.

create table public.second_attempt_results (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  cert       text not null,                  -- CertSlug, denormalized for ops census by desk
  payload    jsonb not null,                 -- the validated EnteredResult (lib/second-attempt.ts), incl. enteredAt
  created_at timestamptz not null default now()
);

create index second_attempt_results_user_idx
  on public.second_attempt_results (user_id, created_at);

alter table public.second_attempt_results enable row level security;
