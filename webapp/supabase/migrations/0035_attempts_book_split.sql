-- 0035 — attempts.book_split (IBC Fork 2, Q1)
--
-- Ruled (Eric, Oct 25, 2026, via the seat): the by-book split of a
-- graded run (2021 IBC vs IFC/other, lib/ibc.ts's classification) is
-- RECORDED AT GRADE TIME as an additive attempt field. New attempts
-- carry it natively; older attempts have no split until they age out.
-- No aggregation path: nothing reconstructs splits from per-answer
-- rows, so this column is the field's only source.
--
-- Shape: the BookSplit vocabulary of lib/types.ts —
--   {"ibc": {"total": n, "correct": n}, "other": {"total": n, "correct": n}}
-- NULL when the run carried no IBC items (and on every pre-0035 row).
--
-- STAGED, NOT APPLIED. Precondition of record: the wave that carries
-- the attempts insert naming this column deploys only AFTER this
-- migration applies (an insert against a missing column fails whole).
-- Apply at the sitting, in order, like 0034 before MD11's route.

alter table public.attempts
  add column if not exists book_split jsonb;
