-- 0073_products_kind_widening_seed.sql
-- ERIC'S RULING, Nov 12, 2026 (via the seat): "RUN the constraint
-- fix + seed the last 7 NOW."
--
-- The launch re-proof's catalog leg found the products table
-- missing 21 of the catalog's 42 slugs (the orders FK blocked a
-- paid Driver/Operator Guide grant). The seat-ruled seed landed
-- 14; the last 7 were blocked by products_kind_check, whose
-- vocabulary never gained the catalog's newer kinds. This
-- migration widens the check by exactly the three ruled kinds —
-- 'companion' · 'module' · 'retake-reset' — added to the live
-- enforced set as read from the service on Nov 12, 2026
-- (packet · bundle · plus_term · crew · sprint · tool ·
-- diagnostic · field-mode · td_membership), and seeds the seven
-- rows at their lib/products.ts values of record in the same pass.
--
-- RELATION TO 0068: staged 0068_companion_kind.sql (never
-- applied) would widen the check to a set including 'companion'
-- and 'module' but NOT 'retake-reset', from a pre-0062 baseline.
-- This act supersedes 0068's constraint definition; 0068's file
-- stands untouched as a staged record, and any future in-order
-- application of the staged stack must conform 0068's set to
-- this one first (its narrower ADD would fail against the
-- retake-reset row seeded here, not silently narrow). The kinds
-- 'gauge' and 'intro-line' (0068's observed-not-cured note) are
-- NOT added: no unseeded catalog row carries them, and Eric's
-- ruling names three kinds.
--
-- Executed Nov 12, 2026 on Eric's direct ruling — not as part of
-- the staged 0063-0067 sequence, which remains staged.

begin;
alter table public.products drop constraint if exists products_kind_check;
alter table public.products add constraint products_kind_check
  check (kind in ('packet', 'bundle', 'plus_term', 'crew', 'sprint', 'tool', 'diagnostic', 'field-mode', 'td_membership', 'companion', 'module', 'retake-reset'));
insert into public.products (slug, name, kind, price_cents, term_days) values
  ('companions-first', 'Both Companions — First Purchase', 'companion', 3900, NULL),
  ('companions-pair', 'Pre-Academy + Pre-EMT School — Both Companions', 'companion', 4900, NULL),
  ('pre-academy', 'Pre-Academy (Recruit Foundation)', 'companion', 2900, NULL),
  ('pre-emt-school', 'Pre-EMT School', 'companion', 2900, NULL),
  ('read-the-door', 'Read the Door — Forcible-Entry Reading', 'module', 17900, NULL),
  ('reading-smoke', 'Reading Smoke — the Interactive Trainer', 'module', 17900, NULL),
  ('retake-reset', 'Retake Reset', 'retake-reset', 5900, NULL)
on conflict (slug) do nothing;
commit;
