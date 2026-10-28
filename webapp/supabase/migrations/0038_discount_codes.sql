-- The Prevention Desk — 0038: PLUS10 discount-code pool & binding register
-- STAGED Oct 26, 2026 — NOT APPLIED. Applies at the launch sitting, in
-- the migration run order after 0037. (This slot was reserved for the
-- PLUS10 storage migration — see 0039_mini_diagnostic.sql:3.)
--
-- The design of record: files/Discount Code Integrity - Pool and
-- Binding Register Design - 2026-10-26.md (adopted whole at the seat,
-- Oct 26, 2026; issuance trigger = the PLUS term grant). The schema
-- below transcribes that design's §1.4 EXACTLY — fields, checks,
-- indexes, and the append-only events table are the design's, not a
-- re-derivation. Conformance notes (references resolved against the
-- estate's existing tables, per the design's own FKs):
--   * discount_codes.bound_user_id → public.profiles (id) — uuid ✓
--     (0001_init.sql:13).
--   * discount_codes.redeemed_order_id → public.orders (id) — text ✓
--     (0001_init.sql:75, processor order id).
--
-- AMENDMENT (audit S-1 cure, Oct 26, 2026 — in-file, still staged):
-- bound_user_id carries ON DELETE SET NULL. Bindings live on
-- terminal rows by design (a redeemed code keeps its binding as
-- ledger history), so the bare FK would have blocked self-serve
-- account deletion for every member who ever held a code. The
-- deletion flow (lib/account.server.ts) does the real work BEFORE
-- the identity delete — void the live code, anonymize bound_email,
-- detach bound_user_id, scrub the account's emails from event
-- details — and this SET NULL is the backstop that keeps a missed
-- row from ever bricking a member's deletion right. The events
-- ledger rows themselves are never deleted; they survive as the
-- anonymized record the flow leaves behind.
--
-- The model: every discount code ties to ONE account · one-time use ·
-- inactive the moment it's redeemed · a fresh code is formed for the
-- next issuance · a ready pool of pre-minted codes exists so issuance
-- is a register write, never an LS call at grant time. Binding is
-- OURS, not Lemon Squeezy's: LS burns a code on first redemption
-- (max_redemptions = 1, set at mint); the webhook reconciles each
-- redemption against this register (lib/discount-codes.server.ts).
--
-- Access: RLS enabled with deliberately NO policies on all three
-- tables (the orders / launch_list posture) — service role only.
-- Members never read the register directly; their one issued code
-- reaches their surfaces through server reads keyed to their session
-- account (/api/plus-code, the /library gate).

create table public.discount_code_batches (
  id           uuid primary key default gen_random_uuid(),
  scope        text not null,              -- 'plus10' (the only scope at v1)
  minted_by    text not null,              -- ops actor of record
  minted_count integer not null,
  created_at   timestamptz not null default now()
);

create table public.discount_codes (
  id                uuid primary key default gen_random_uuid(),
  batch_id          uuid not null references public.discount_code_batches (id),
  scope             text not null,               -- 'plus10'
  code              text not null unique,        -- 'PLUS10' + 8 alphanumerics
  ls_discount_id    text not null unique,        -- LS discount object id
  state             text not null default 'pooled'
                    check (state in ('pooled','issued','redeemed','expired','void')),
  bound_user_id     uuid references public.profiles (id) on delete set null,
  bound_email       text,                        -- email of record at issuance
  context           text,                        -- e.g. 'plus_term:plus-1yr' — the grant that issued it
  issued_at         timestamptz,
  redeemed_at       timestamptz,
  redeemed_order_id text references public.orders (id),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- The one-live-code invariant, enforced by the database, not by convention:
create unique index discount_codes_one_live_per_account
  on public.discount_codes (scope, bound_user_id)
  where state = 'issued';

create index discount_codes_pool_draw
  on public.discount_codes (scope, state, created_at);   -- FIFO pool draws + counts
create index discount_codes_by_account
  on public.discount_codes (bound_user_id);

create table public.discount_code_events (
  id         bigint generated always as identity primary key,
  code_id    uuid not null references public.discount_codes (id),
  event      text not null,   -- minted | bound | redeemed | held_binding |
                              -- reconciled_grant | reconciled_refund | voided | expired
  actor      text not null,   -- 'webhook' | 'ops:<name>' | 'system:term-end'
  order_id   text,            -- LS order id when the event rides an order
  detail     jsonb,           -- scrubbed shape, per the observability precedent
  created_at timestamptz not null default now()
);
-- discount_code_events is append-only: no update/delete grants, mirroring
-- the webhook_events discipline (lib/observability.server.ts).

-- ---------- Row-Level Security ----------
-- Enabled with deliberately NO policies: service role only.
alter table public.discount_code_batches enable row level security;
alter table public.discount_codes enable row level security;
alter table public.discount_code_events enable row level security;
