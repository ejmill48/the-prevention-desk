-- The Prevention Desk — 0010: durable grade marks (RC-1, Oct 18, 2026).
-- ADDITIVE ONLY — 0001–0009 are untouched. Apply after 0009 at the
-- launch sitting (it joins the sitting run list, AFTER 0009).
--
-- Why this table exists: TDOC-2's F2 fix made /api/grade idempotent
-- per submission — the engine mints one submission identity per run
-- (seed | startedAt) and reuses it across retries, and the server
-- kept the "already graded" mark INSIDE the exam_run_state record
-- (a __gradeMark key in the state JSONB). The finder recheck's
-- composed cell (b)×(c) broke it: the anchored past-deadline grade
-- records the attempt, writes the mark, and then CONSUMES the run
-- (clearRunState) in the same request — the mark died with the row.
-- A retry of that same submission (the ordinary path: late submit
-- past deadline + grace, grade response lost, student retries) found
-- no mark and no saved run, graded the POSTed answers as-sent, and
-- recorded a SECOND attempt. The pass bar forbids any double-grade.
--
-- The mark therefore lives here, in its own table, keyed by
-- submission identity, holding the RECORDED GradeResult. Its lifetime
-- is independent of the run row: consumption, deletion, or
-- replacement of the run can never burn it. A replay of a graded
-- submission is answered with the recorded result verbatim and
-- records no new attempt. Keying is PER SUBMISSION, not one mark per
-- user/run — a stale identity replayed after a newer run was graded
-- still resolves to its own mark (the old single-slot limit is gone).
--
-- Access posture: server-mediated only, identical to exam_run_state
-- (0008) — RLS enabled with NO policies; every read/write goes
-- through /api/grade with the service role, and the route takes the
-- caller's identity from the server access seam, never the payload.
-- The stored result is the student's own graded output (scores,
-- domain breakdown, review) — the same payload the grade response
-- already returned to them; no bank material beyond what grading
-- itself discloses to the entitled caller.
--
-- Deletion: user_id cascades from auth.users, so the auth-user
-- delete in lib/account.server.ts removes a member's grade marks
-- with the rest of their data — no code-side detach needed (same
-- posture as exam_run_state, 0008).
--
-- Until this migration is applied, the production grade-mark reads
-- degrade to null and writes log-and-skip (lib/grademarks.server.ts):
-- grading itself never fails, but submission dedupe is unavailable.
-- The sitting order (…0009 → 0010) is therefore part of the fix.

create table public.grade_marks (
  user_id       uuid not null references auth.users (id) on delete cascade,
  submission_id text not null,
  cert          text not null,
  mode          text not null check (mode in ('system', 'sim')),
  result        jsonb not null,
  created_at    timestamptz not null default now(),
  primary key (user_id, submission_id)
);

alter table public.grade_marks enable row level security;
