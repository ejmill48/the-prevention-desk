-- 0016_procedure_progress.sql
-- Fix the Work (NGR-02) — the server-side prior-knowledge + mastery gate
-- record (Tranche Gold T4, Oct 19, 2026; gate hardening W7, same day).
--
-- Fix the Work serves an authored worked chain with planted errors ONLY
-- after the student has (a) seen the same procedure worked correctly and
-- (b) passed a server-graded mastery check for it (digestion §A1: the
-- high-prior-knowledge gate is a hard build condition, and QA's condition
-- is law — the gate is enforced SERVER-SIDE; a client-side gate is
-- decoration). This table is the durable record both halves of that gate
-- read from:
--
--   * viewed_worked_correct_at — when the procedure's worked-correct
--     surface (Watch Me First, NGR-03) was viewed. Written through the
--     POST {action:"viewed"} seam in /api/lab/fixwork today (against the
--     synthetic TEST-ONLY procedure while WMF is unbuilt); Watch Me First
--     calls the same seam when its scripts land.
--   * mastery_passed_at / mastery_score — the server-graded mastery
--     result. The route grades answers server-side (keys never ship to
--     the client) and stamps mastery_passed_at only on a pass;
--     mastery_score keeps the most recent graded score either way.
--   * mastery_attempts / last_mastery_attempt_at — the mastery cooldown
--     accounting (W7): the number of graded attempts in the current
--     burst window and when the most recent graded attempt landed.
--     After 8 graded attempts the route refuses further mastery POSTs
--     (HTTP 429) until 10 minutes have passed since the last graded
--     attempt; a pass clears the counter. Written only through the
--     same service-role path as every other column here.
--
-- One row per (user, procedure): procedure_id is the procedure's stable
-- slug (text — procedures are content slugs, not catalog rows, so there
-- is deliberately no FK to products).
--
-- Access posture (W7 hardening — play-test finding F1): RLS ENABLED
-- with an owner-only SELECT policy ONLY (auth.uid() = user_id). There
-- are deliberately NO insert, update, or delete policies: a signed-in
-- member can read their own gate state directly, but can NEVER write
-- any column of it through PostgREST — no self-stamping
-- mastery_passed_at / viewed_worked_correct_at, ever. Every write
-- rides the service role (which bypasses RLS) through
-- lib/fixwork.server.ts, the 0001 entitlements/orders pattern, and that
-- module takes the caller's identity from the server access seam
-- (lib/entitlements.server.ts), never from the request payload. Gate
-- records are removed only by the auth.users cascade below.
--
-- Deletion: user_id cascades from auth.users, so the account-deletion
-- path (lib/account.server.ts) removes a member's gate records with the
-- rest of their data — no code-side detach needed.
--
-- SITTING: NOT RUN anywhere as of this writing (written in the Tranche
-- Gold T4 pass, Oct 19, 2026 — file only). Rehearsal on the DEV project
-- (imautqjkwvabsmsvovqa) is PENDING — see the rehearsal script at
-- hidden_files/build-tooling/tg_fixwork_rehearse_0016.mjs. Production
-- (pxxcdevkijadvrewuqur) runs at the sitting. Run order: after 0015.
-- Until it runs, production reads/writes of procedure_progress fail
-- soft in lib/fixwork.server.ts (gate reads degrade to "no progress",
-- i.e. the gate stays CLOSED — fail-closed by construction).

begin;

create table if not exists public.procedure_progress (
  user_id                 uuid not null references auth.users (id) on delete cascade,
  procedure_id            text not null,
  viewed_worked_correct_at timestamptz,
  mastery_passed_at       timestamptz,
  mastery_score           int constraint procedure_progress_mastery_score_range
                            check (mastery_score between 0 and 3),
  mastery_attempts        int not null default 0
                            constraint procedure_progress_mastery_attempts_nonneg
                            check (mastery_attempts >= 0),
  last_mastery_attempt_at timestamptz,
  updated_at              timestamptz not null default now(),
  primary key (user_id, procedure_id)
);

comment on table public.procedure_progress is
  'Fix the Work (NGR-02) gate record: one row per (user, procedure). viewed_worked_correct_at = the procedure was seen worked correctly (Watch Me First seam); mastery_passed_at + mastery_score = the server-graded mastery result; mastery_attempts + last_mastery_attempt_at = the mastery cooldown accounting. The chain API serves a payload only when both gate halves are present. RLS: owner SELECT only — all writes ride the service role.';
comment on column public.procedure_progress.procedure_id is
  'Stable procedure slug (e.g. the synthetic TEST-ONLY procedure while real chains are held for Watch Me First scripts + Eric''s accuracy pass).';
comment on column public.procedure_progress.mastery_score is
  'Most recent server-graded mastery score (correct answers, 0-3) for this procedure, pass or fail. NULL = never attempted.';
comment on column public.procedure_progress.mastery_attempts is
  'Graded mastery attempts in the current cooldown burst window (W7). Reset to 0 by a pass, and restarted at 1 by the first graded attempt after the window clears.';
comment on column public.procedure_progress.last_mastery_attempt_at is
  'When the most recent graded mastery attempt landed (W7). The cooldown clears 10 minutes after this timestamp. NULL = no graded attempt in the current window.';

alter table public.procedure_progress enable row level security;

-- SELECT-own ONLY. No insert/update/delete policies exist on purpose
-- (W7 / F1): with no policy for a verb, PostgREST writes by a signed-in
-- user are denied outright, so gate state can only change through the
-- service role in lib/fixwork.server.ts.
drop policy if exists procedure_progress_select_own on public.procedure_progress;
create policy procedure_progress_select_own on public.procedure_progress
  for select using (auth.uid() = user_id);

commit;
