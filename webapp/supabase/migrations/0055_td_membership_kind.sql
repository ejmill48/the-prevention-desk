-- 0055_td_membership_kind.sql
-- Training Division membership kind widening (Oct 28, 2026) — the
-- products kind check learns 'td_membership', so the membership row
-- can seed.
--
-- The defect this serves: the compiled catalog carries the
-- Training Division membership entry (lib/products.ts — slug
-- 'training-division-membership', kind "td_membership", $199,
-- termDays 365; Commerce Wiring Batch, Oct 28, 2026, under the
-- seat's ruling adopting Money's Terms Posture: a separate SKU
-- containing PLUS itself, charter A-13/A-14/A-17/A-18) so a
-- membership purchase has a slug the entitlement FK can bind to
-- and the entitlement layer's composition (isPlusCarryingSlug /
-- hasTrainingDivisionMembership, lib/entitlements.ts) has something
-- to resolve. But the production products table's kind check — as
-- last widened by staged 0051 at ('packet', 'bundle', 'plus_term',
-- 'crew', 'sprint', 'tool', 'diagnostic', 'field-mode') — does not
-- admit 'td_membership', so the seed row cannot be inserted. This
-- migration is that owed widening — the minimal delta: the check
-- gains 'td_membership' and nothing else moves. No rows are
-- inserted here; the seed is its own sitting act.
--
-- OBSERVED, NOT CURED (flagged by this batch's census, Oct 28,
-- 2026): no migration in the sequence widens the check for the
-- 'retake-reset' kind (U10 Rescue Door, Oct 27, 2026) — the
-- compiled catalog carries that kind, and the enforced set as it
-- truly stands omits it. The omission is recorded here rather than
-- silently cured: a widening for it is its own lane's act, and this
-- file's set below prints the enforced set exactly as it stands
-- plus 'td_membership', nothing more.
--
-- SITTING: STAGED — NOT APPLIED anywhere as of this writing
-- (Oct 28, 2026 — file only). Applies ONLY at a seat-authorized
-- sitting, in numeric order after its predecessors (0045–0054 as
-- they stand at the sitting, including staged 0047/0052).
--
-- LINEAGE WARNING (carried from 0051): migration 0019 must never be
-- applied — whole or its clause (a) — after 0044 or after this
-- file. Its kind set predates 'diagnostic', 'field-mode', and
-- 'td_membership' and would fail against any row carrying any of
-- them.
--
-- Form: mirrors 0051 exactly — drop-if-exists + add with the full
-- set printed, so the enforced set after application is the union
-- below and a re-run converges to the same state.

begin;

-- Widen the catalog kind check with 'td_membership'.
alter table public.products drop constraint if exists products_kind_check;
alter table public.products add constraint products_kind_check
  check (kind in ('packet', 'bundle', 'plus_term', 'crew', 'sprint', 'tool', 'diagnostic', 'field-mode', 'td_membership'));

commit;
