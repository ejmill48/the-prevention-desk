-- The Prevention Desk — 0049: Walk the Inspection mode ("inspection")
-- STAGED Oct 27, 2026 — NOT APPLIED. Applies at the launch sitting,
-- before the wave that first serves /inspection in production. The
-- dev face is fully built and proven (data/inspections/scenario-1.json
-- · lib/inspection.ts gradeInspection · /api/grade mode "inspection"
-- · /inspection door + run page).
--
-- What it does: widens the two mode CHECKs the simulator's records
-- pass through, adding 'inspection' — nothing else moves.
--   * attempts.mode (constraint of record from 0003, last widened by
--     0041): a filed inspection report records its attempt with mode
--     'inspection'.
--   * grade_marks.mode (inline check from 0010, last widened by
--     0041): the TDOC-2 no-double-grade claim stores the inspection
--     result under mode 'inspection'. Postgres names the inline check
--     grade_marks_mode_check.
--
-- exam_run_state.mode is deliberately NOT widened: the walk carries
-- no saved run by design (one sitting, no resume), so no run-state
-- row can ever carry 'inspection'.

alter table public.attempts drop constraint if exists attempts_mode_check;
alter table public.attempts add constraint attempts_mode_check
  check (mode in ('sample', 'system', 'sim', 'sprint', 'mini', 'game', 'drill', 'cite', 'inspection'));

alter table public.grade_marks drop constraint if exists grade_marks_mode_check;
alter table public.grade_marks add constraint grade_marks_mode_check
  check (mode in ('system', 'sim', 'cite', 'inspection'));
