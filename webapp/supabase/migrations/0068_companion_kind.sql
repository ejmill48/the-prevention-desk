-- 0068_companion_kind.sql
-- The companions (Eric's ruling, Nov 8, 2026 — the companion
-- sale forms, Forms 1-3): Pre-Academy (Recruit Foundation) and
-- Pre-EMT School, the funnel-head pair. One production-side
-- limb.
--
-- KIND WIDENING: the products kind check learns 'companion',
-- so the companion rows can seed. The compiled catalog carries
-- the rows (lib/products.ts — slugs 'pre-academy',
-- 'pre-emt-school', 'companions-pair', 'companions-first',
-- kind "companion"). The products table's kind check — as it
-- will stand after staged 0061 at ('packet', 'bundle',
-- 'plus_term', 'crew', 'sprint', 'tool', 'diagnostic',
-- 'field-mode', 'td_membership', 'gauge', 'module') — does not
-- admit 'companion', so the rows cannot be inserted. This
-- migration is that owed widening — the minimal delta: the
-- check gains 'companion' and nothing else moves. No rows are
-- inserted here; the seed is its own sitting act.
--
-- OBSERVED, NOT CURED (carried from 0061's own note): the
-- enforced set omits 'retake-reset' (U10 Rescue Door, Oct 27,
-- 2026) and 'intro-line' (Pathway Simplification, Nov 4,
-- 2026), though the compiled catalog carries both kinds. The
-- omissions are recorded, not silently cured — a widening for
-- each is its own lane's act; the set below prints the
-- enforced set exactly as it stands after 0061, plus
-- 'companion', nothing more.
--
-- SITTING: STAGED — NOT APPLIED anywhere as of this writing
-- (Nov 8, 2026 — file only). Applies ONLY at a seat-authorized
-- sitting, in numeric order after its predecessors (0063-0067
-- as they stand at the sitting). The app degrades honestly
-- without it: the catalog compiles and every surface renders;
-- only the rows' seed waits.
--
-- KIND-SET CONFORM (Eric's ruling, Nov 12, 2026, executed at
-- the stack position between 0067 and 0069 on the day the six
-- staged migrations applied): this file's check list below is
-- conformed to 0073's APPLIED set exactly — 'gauge' removed,
-- 'retake-reset' admitted — because 0073 (applied Nov 12,
-- 2026) superseded this file's constraint definition when it
-- widened the check and seeded under the wider set. As staged
-- originally, this file would have NARROWED the standing
-- constraint (dropping 'retake-reset', under which rows now
-- exist) if ever applied. Conformed, its list is identical to
-- the standing constraint: a future application re-asserts the
-- same set and narrows nothing. THIS FILE REMAINS UNAPPLIED;
-- only its text was conformed.

begin;
alter table public.products drop constraint if exists products_kind_check;
alter table public.products add constraint products_kind_check
  check (kind in ('packet', 'bundle', 'plus_term', 'crew', 'sprint', 'tool', 'diagnostic', 'field-mode', 'td_membership', 'companion', 'module', 'retake-reset'));
commit;
