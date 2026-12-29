-- 0051_field_mode_kind.sql
-- Field Mode kind widening (Oct 27, 2026) — the products kind check
-- learns 'field-mode', so the Field Mode grant row can seed.
--
-- The defect this serves: the compiled catalog carries the
-- field-mode entry (lib/products.ts — slug 'field-mode', kind
-- "field-mode", price 0, gated "pilot-path"; Run #5, Oct 27, 2026)
-- so a Field Mode grant has a slug the entitlement FK can bind to
-- and canFieldMode has something to resolve. But the production
-- products table's kind check — last set by 0044 at
-- ('packet', 'bundle', 'plus_term', 'crew', 'sprint', 'tool',
-- 'diagnostic') — does not admit 'field-mode', so the seed row the
-- Launch Sitting Checklist's FIELD MODE — PRODUCTION SEED annex
-- requires cannot be inserted (General Wave Re-Fire finding (a),
-- Oct 27, 2026: the annex's "no migration is owed" is incomplete on
-- exactly this point). This migration is that owed widening — the
-- minimal delta: the check gains 'field-mode' and nothing else
-- moves. No rows are inserted here; the seed is its own sitting
-- act, read back before the first field-mode grant write.
--
-- SITTING: STAGED — NOT APPLIED anywhere as of this writing
-- (Oct 27, 2026 — file only). Applies ONLY at a seat-authorized
-- sitting, in numeric order after its predecessors. The staged
-- sequence as it will stand:
--   0045 kids consent · 0046 mobile session tokens · 0047 Bureau
--   Stage 2 · 0048 (U10's claim — the Panel C-11 renumber, another
--   lane's merge act; THIS FILE IS NOT 0048 and must never be
--   renumbered into it) · 0049 inspection mode · 0050 EMT pilot
--   items (staged in the EMT Pilot Items build's isolated copy;
--   merges in queue order before this file) · 0051 this widening.
-- Content-wise this migration touches ONLY products_kind_check and
-- depends on no predecessor's payload — but sitting order is
-- numeric, so it runs after 0045–0050 as they stand at the sitting.
--
-- LINEAGE WARNING (carried from the wave record): migration 0019
-- must never be applied — whole or its clause (a) — after 0044 or
-- after this file. Its kind set predates both 'diagnostic' and
-- 'field-mode' and would fail against any row carrying either kind.
--
-- Form: mirrors 0044 clause (a) exactly — drop-if-exists + add with
-- the full set printed, so the enforced set after application is
-- the union below and a re-run converges to the same state.

begin;

-- Widen the catalog kind check with 'field-mode'.
alter table public.products drop constraint if exists products_kind_check;
alter table public.products add constraint products_kind_check
  check (kind in ('packet', 'bundle', 'plus_term', 'crew', 'sprint', 'tool', 'diagnostic', 'field-mode'));

commit;
