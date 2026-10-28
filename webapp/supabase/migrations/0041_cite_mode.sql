-- The Prevention Desk — 0041: Code-Lookup Timed Run mode ("cite")
-- STAGED Oct 26, 2026 — NOT APPLIED. Applies at the launch sitting,
-- before the wave that first serves /practice/<cert>/cite in
-- production. The dev face is fully built and proven (lib/questions.ts
-- bankForMode "cite" + assembleCiteDraw · lib/grading.ts F-1 fence ·
-- /api/grade mode "cite" · QuizEngine readout).
--
-- What it does: widens the two mode CHECKs the drill's records pass
-- through, adding 'cite' — nothing else moves.
--   * attempts.mode (constraint of record from 0003): a graded cite
--     run records its attempt with mode 'cite'. The persisted
--     'Exam Sim' value ("sim") is untouched.
--   * grade_marks.mode (inline check from 0010): the TDOC-2
--     no-double-grade claim stores the cite result under mode 'cite'.
--     Postgres names the inline check grade_marks_mode_check.
--
-- exam_run_state.mode is deliberately NOT widened: the drill carries
-- no saved run by design (one sitting, no resume), so no run-state
-- row can ever carry 'cite'.

alter table public.attempts drop constraint if exists attempts_mode_check;
alter table public.attempts add constraint attempts_mode_check
  check (mode in ('sample', 'system', 'sim', 'sprint', 'mini', 'game', 'drill', 'cite'));

alter table public.grade_marks drop constraint if exists grade_marks_mode_check;
alter table public.grade_marks add constraint grade_marks_mode_check
  check (mode in ('system', 'sim', 'cite'));
