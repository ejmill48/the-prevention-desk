-- G-13 — PLUS founding-rate renewal locks (RULED, Eric, Oct 24, 2026).
-- Design: files/G-13 PLUS Founding-Rate Renewal - Mechanic Design - 2026-10-24.md
-- Dormant until PLUS_RATE_LOCK_ENABLED=1 and Eric passes the mechanic.
-- One live lock per (user, term): a founding-price PLUS purchase mints it,
-- a redemption order consumes it and never mints, a refund of the minting
-- order voids it while unconsumed.

create table if not exists public.plus_rate_locks (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  term_slug text not null,
  locked_price_cents integer not null check (locked_price_cents > 0),
  minted_order_id text not null,
  minted_at timestamptz not null default now(),
  consumed_order_id text,
  consumed_at timestamptz,
  voided_at timestamptz,
  void_reason text
);

create unique index if not exists plus_rate_locks_one_live_per_term
  on public.plus_rate_locks (user_id, term_slug)
  where consumed_order_id is null and voided_at is null;

alter table public.plus_rate_locks enable row level security;

-- Members may read their own locks; writes are service-role only
-- (webhook mint/consume, admin void).
create policy "members read own rate locks"
  on public.plus_rate_locks for select
  using (auth.uid() = user_id);
