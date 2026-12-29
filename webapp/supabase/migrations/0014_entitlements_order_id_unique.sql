-- The Prevention Desk — 0014: entitlements(order_id) partial unique index
-- (repo custody for the production index applied out-of-band Oct 17, 2026).
--
-- Why: the production database already carries this index — it ran as the
-- final step of the launch sitting's migration run (0001 → 0006) via the
-- Management API, recorded in files/Launch Sitting Checklist.md and the
-- Launch Tap-Through Pack §3 addendum (Webapp Lead cross-verification,
-- Oct 17, 2026), and was verified present as `entitlements_order_id_uniq`.
-- But it existed in NO committed migration (Forensic Sweep, Oct 19, 2026:
-- 0001–0013 searched) — a rebuild from migrations alone would silently
-- lose the database-level backstop against duplicate entitlements. This
-- file is that custody fix ONLY: it records, in the migration chain, the
-- exact definition production already runs. It has not been run against
-- any database as part of this commit; on production it is a no-op by
-- construction (IF NOT EXISTS).
--
-- What it does: at most one entitlement row may carry a given order_id,
-- closing the narrow duplicate-entitlement window if a Supabase grant's
-- order insert fails and Lemon Squeezy retries the delivery (the app
-- layer's dedupe read in lib/store.server.ts is check-then-insert; this
-- index is the backstop behind it). Rows with order_id NULL (ops/admin
-- grants, which carry no processor order) are exempt — the predicate is
-- the exact one production runs.
--
-- Placement: ADDITIVE only — 0001…0013 are untouched. Apply after 0013
-- in any rebuild; on the existing production project it no-ops.

create unique index if not exists entitlements_order_id_uniq
  on public.entitlements (order_id)
  where order_id is not null;
