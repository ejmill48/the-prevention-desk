-- 0044_diagnostic_entitlements.sql
-- Diagnostic Code Enforcement (Oct 26, 2026) — Eric's ruling: "Build
-- the code enforcement — the Diagnostic opens only for accounts
-- holding its grant."
--
-- The defect this serves: entitlements.product_slug is FK-bound to
-- public.products, and no diagnostic product existed in the catalog,
-- the seed, or production — so no grant could bind and every
-- diagnostic route gated on sign-in alone. The app now carries the
-- predicate (lib/entitlements.ts canAccessDiagnostic, route-level:
-- the Sprint Routes ruling + Diagnostic spec §17 — an enrolment
-- opens exactly ONE route) and two catalog entries
-- (lib/products.ts: diagnostic-2021 / diagnostic-2024, kind
-- "diagnostic", gated "pilot-path", non-rendering and non-orderable
-- by construction — no shelf, no cert, no LS variant mapping, not
-- giftable). This migration gives the production products table the
-- rows those slugs bind to.
--
-- Two changes:
--
--   * products.kind widened with 'diagnostic' — the enrolment kind:
--     catalog rows that exist so a grant can reference them, never
--     sold, never priced on a surface.
--   * The two route product rows, price_cents 0 — the NO-SITE-PRICE
--     sentinel of record. The Diagnostic carries NO public price;
--     pilot prices live in the pilot packet and Money's
--     reconciliation ($495 institutional cohort seats · $59
--     individual), never in this table. Nothing may read these rows'
--     price as a price.
--
-- NO dependency on 0036 (diagnostic_sessions): the predicate reads
-- entitlements only, and products/entitlements exist from 0001/0002.
-- Enrolment grants are written by grantDiagnosticEnrollment
-- (lib/store.server.ts) at pilot enrolment time; this migration only
-- makes the slugs grantable.
--
-- SITTING: NOT RUN anywhere as of this writing (Oct 26, 2026 — file
-- only). Production (pxxcdevkijadvrewuqur) runs at the sitting.
-- Run order: after 0043. After it applies, the sitting writes the
-- grants of record: Test 1 + Test 3 ← diagnostic-2021 AND
-- diagnostic-2024 (their markings name the Diagnostic; both routes
-- are the FI-I track), Test 2 ← NOTHING (the negative control), and
-- one scripts/owner-grant.mjs --prod re-run carries both slugs to
-- the owner automatically (the prod face derives its list from this
-- table at runtime).

begin;

-- (a) Widen the catalog kind check with 'diagnostic'.
alter table public.products drop constraint if exists products_kind_check;
alter table public.products add constraint products_kind_check
  check (kind in ('packet', 'bundle', 'plus_term', 'crew', 'sprint', 'tool', 'diagnostic'));

-- (b) The two route rows (mirror lib/products.ts — the catalog's
-- TypeScript face; price 0 = the no-site-price sentinel, no term).
insert into public.products (slug, name, kind, price_cents, term_days)
values (
  'diagnostic-2021',
  'Fire Inspector I Readiness Check — 66 Sprint — 2021 Route (2021 IFC/IBC)',
  'diagnostic',
  0,
  null
),
(
  'diagnostic-2024',
  'Fire Inspector I Readiness Check — 66 Sprint — 2024 Route (2024 IFC/IBC)',
  'diagnostic',
  0,
  null
)
on conflict (slug) do update
  set name = excluded.name,
      kind = excluded.kind,
      price_cents = excluded.price_cents;

commit;
