-- 0061_reading_smoke_module_kind.sql
-- Reading Smoke (ruled at the seat, Oct 31, 2026, 16:06 PDT —
-- Eric adopted Money's priced recommendation whole: $179
-- standalone · included in the Training Division membership ·
-- the facilitated department form on the Facilitated Cohort's
-- ruled terms): one production-side limb.
--
-- KIND WIDENING: the products kind check learns 'module', so the
-- training-module family's first row can seed. The compiled
-- catalog carries the module line (lib/products.ts — slug
-- 'reading-smoke', kind "module", $179). The products table's
-- kind check — as it will stand after staged 0058 at ('packet',
-- 'bundle', 'plus_term', 'crew', 'sprint', 'tool', 'diagnostic',
-- 'field-mode', 'td_membership', 'gauge') — does not admit
-- 'module', so the row cannot be inserted. This migration is
-- that owed widening — the minimal delta: the check gains
-- 'module' and nothing else moves. No rows are inserted here;
-- the seed is its own sitting act.
--
-- OBSERVED, NOT CURED (carried from 0058's own note): the
-- enforced set omits 'retake-reset' (U10 Rescue Door, Oct 27,
-- 2026), though the compiled catalog carries that kind. The
-- omission is recorded, not silently cured — a widening for it
-- is its own lane's act; the set below prints the enforced set
-- exactly as it stands after 0058, plus 'module', nothing more.
--
-- SITTING: STAGED — NOT APPLIED anywhere as of this writing
-- (Oct 31, 2026 — file only). Applies ONLY at a seat-authorized
-- sitting, in numeric order after its predecessors (0055 and
-- 0058 as they stand at the sitting). The app degrades honestly
-- without it: the catalog compiles and every surface renders;
-- only the row's seed waits.

begin;
alter table public.products drop constraint if exists products_kind_check;
alter table public.products add constraint products_kind_check
  check (kind in ('packet', 'bundle', 'plus_term', 'crew', 'sprint', 'tool', 'diagnostic', 'field-mode', 'td_membership', 'gauge', 'module'));
commit;
