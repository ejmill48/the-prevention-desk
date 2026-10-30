-- The Prevention Desk — 0053: F-5 refund-classification record
-- STAGED Oct 27, 2026 — NOT APPLIED. Applies at the launch sitting,
-- in the migration run order after 0052 (0051 field-mode · 0052
-- bureau stage 3 precede it; the 0048 slot is U10's renumber claim
-- and is not this migration's).
--
-- The finding of record: files/D-5 Funnel Dry-Run - App-Side Leg
-- Census - 2026-10-27.md, leg 9 / item F-5. Money's refund
-- definitions keep ordinary refunds (definition 3a — feeding the
-- D-5 falsification read, Site Statistics §12-P3/P4) apart from D-4
-- removal refunds (definition 3b — the D-4 clause of record, passed
-- Oct 26, 2026: removal refunds post on their own Books line and
-- are EXCLUDED from the guardrail's product-failure read). Before
-- this table NO estate data path carried the distinction — the
-- lines were kept apart only by a human pass in the Books — so the
-- P4 guardrail (All-Access ordinary refund rate >10%, rolling 90
-- days) was uncomputable from estate data. Ruled at the seat
-- Oct 27, 2026 (DELEGATED): "the D-4 exclusion is uncomputable
-- without it — the cure fires."
--
-- The model: an APPEND-ONLY classification log. One row per refund
-- act, keyed by order id, carrying the class + the act's provenance
-- (actor · act_ref — the LS refund reference / Finance Ledger line —
-- · created_at). Rows are never updated or deleted: a correction is
-- a LATER row for the same order, and the order's effective class is
-- its latest row's class (lib/refund-class.ts:
-- effectiveClassifications — the discount register's
-- reconciliation-event posture, migration 0038's events table).
-- A refunded order with NO row is UNCLASSIFIED at computation time:
-- it prints as its own line and is never silently ordinary.
--
-- The write point: INSIDE the act's own flow (Money's sharpening,
-- Oct 27, 2026 — the record is written BY the refund act itself,
-- not reconciled after). Every refund the estate records through
-- revokeForOrder (lib/store.server.ts — the dispatcher both
-- webhook refund events run through) captures its row in the same
-- call, UNCLASSIFIED by default; the human hold-closure refund act
-- captures inside its own flow the same way. Eric's determination
-- (ordinary vs d4_removal) lands later as a superseding row through
-- lib/refund-class.server.ts, ops-side with the service role. The
-- dev twin (app/api/dev/refund-class) stands behind the dev-routes
-- fence and 409s in Supabase mode, so it can never write
-- production rows.
--
-- Access: RLS enabled with deliberately NO policies (the orders /
-- discount-register posture) — service role only.

create table public.refund_classifications (
  id         bigint generated always as identity primary key,
  order_id   text not null references public.orders (id),
  class      text not null
             check (class in ('ordinary','d4_removal','unclassified')),
  actor      text not null,   -- 'ops:<name>' — who recorded the act's class
  act_ref    text,            -- LS refund id and/or Finance Ledger line
  note       text,
  created_at timestamptz not null default now()
);
-- refund_classifications is append-only: no update/delete grants,
-- mirroring the discount_code_events discipline (migration 0038).

-- Effective-class resolution reads one order's rows in append order:
create index refund_classifications_by_order
  on public.refund_classifications (order_id, created_at, id);

-- ---------- Row-Level Security ----------
-- Enabled with deliberately NO policies: service role only.
alter table public.refund_classifications enable row level security;
