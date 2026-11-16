-- 0057_gauge_kind_and_sessions.sql
-- The Gauge (adopted at the seat, Oct 29, 2026, on Money's
-- scoping — Offer 2 of files/New-Product Scoping - Two Fresh Shelf
-- Offers - Money - 2026-10-29.md): two production-side limbs.
--
-- (1) KIND WIDENING: the products kind check learns 'gauge', so the
-- five Gauge door rows can seed. The compiled catalog carries the
-- Gauge line (lib/products.ts — slugs '{ff1,ff2,emt,fi1,fi2}-gauge',
-- kind "gauge", $29; and the '{cert}-gauge-upgrade' completion
-- rungs, kind "packet", $70/list $99, which need no widening). The
-- products table's kind check — as it will stand after staged 0055
-- at ('packet', 'bundle', 'plus_term', 'crew', 'sprint', 'tool',
-- 'diagnostic', 'field-mode', 'td_membership') — does not admit
-- 'gauge', so the door rows cannot be inserted. This migration is
-- that owed widening — the minimal delta: the check gains 'gauge'
-- and nothing else moves. No rows are inserted here; the seed is
-- its own sitting act.
--
-- OBSERVED, NOT CURED (carried from 0055's own note): the enforced
-- set as it stands omits 'retake-reset' (U10 Rescue Door, Oct 27,
-- 2026), though the compiled catalog carries that kind. The
-- omission is recorded, not silently cured — a widening for it is
-- its own lane's act; the set below prints the enforced set exactly
-- as it stands after 0055, plus 'gauge', nothing more.
--
-- (2) GAUGE SESSIONS: the account-bound run store behind
-- lib/gauge.server.ts — a session is a random token bound to the
-- account that holds the track's Gauge (user_id + cert), its fifty
-- item ids and domain mix, and its graded result as the report of
-- record. Mirrors 0039's mini_sessions shape, account-bound where
-- the mini is anonymous. RLS enabled with deliberately NO policies
-- (the estate's service-role-only posture) — all reads/writes run
-- through the service role in lib/gauge.server.ts.
--
-- SITTING: STAGED — NOT APPLIED anywhere as of this writing
-- (Oct 29, 2026 — file only). Applies ONLY at a seat-authorized
-- sitting, in numeric order after its predecessors (0055 and 0056
-- as they stand at the sitting). The app degrades honestly without
-- it: lib/gauge.server.ts logs a failed production write and the
-- run still completes (the mini-diagnostic posture).
--
-- LINEAGE WARNING (carried from 0051/0055): migration 0019 must
-- never be applied — whole or its clause (a) — after 0044, 0055,
-- or this file. Its kind set predates 'diagnostic', 'field-mode',
-- 'td_membership', and 'gauge' and would fail against any row
-- carrying any of them.
--
-- Form: mirrors 0055 exactly for the widening (drop-if-exists +
-- add with the full set printed, so the enforced set after
-- application is the union below and a re-run converges to the
-- same state); mirrors 0039 for the session table.

begin;

-- (1) Widen the catalog kind check with 'gauge'.
alter table public.products drop constraint if exists products_kind_check;
alter table public.products add constraint products_kind_check
  check (kind in ('packet', 'bundle', 'plus_term', 'crew', 'sprint', 'tool', 'diagnostic', 'field-mode', 'td_membership', 'gauge'));

-- (2) The Gauge's account-bound session store.
-- Annex #11 re-cut (Nov 1, 2026): the `basis` column carries the
-- draw basis counted at mint (unseen / reserve / seen — the
-- measurement-integrity record the results face prints). Added to
-- the create below AND as an add-if-missing after it, so a
-- database that already ran the original 0058 converges on re-run
-- exactly as this file's idempotence note promises.
create table if not exists public.gauge_sessions (
  token      text primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  cert       text not null,
  item_ids   jsonb not null default '[]',
  mix        jsonb not null default '{}',
  created_at timestamptz not null default now(),
  graded_at  timestamptz,
  result     jsonb,
  basis      jsonb
);
alter table public.gauge_sessions add column if not exists basis jsonb;
create index if not exists gauge_sessions_user_cert_idx
  on public.gauge_sessions (user_id, cert, created_at desc);

-- ---------- Row-Level Security ----------
-- Enabled with deliberately NO policies: service role only.
alter table public.gauge_sessions enable row level security;

commit;
