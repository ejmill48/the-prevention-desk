-- The Prevention Desk — 0005: EMT Voucher Bundle — voucher code inventory
-- Refund Ops Runbook, "Voucher fulfillment" (Oct 17, 2026). ADDITIVE ONLY —
-- 0001/0002/0003/0004 are untouched. Apply after 0004 at the launch sitting.
--
-- The EMT Voucher Bundle (emt-voucher-bundle, $229) includes a genuine
-- NREMT EMT exam voucher ($104, prepaid, never expires). NREMT cannot
-- replace a lost or stolen code, so EVERY CODE IS TREATED AS CASH:
--
--   * Code values live in this table and are read ONLY by the service role
--     (routes in lib/vouchers.server.ts). RLS is enabled with NO policies —
--     no anon or authenticated client can select/insert/update/delete a
--     single row, so a code can never ride a browser query. The only code
--     value that ever reaches a browser is the owning buyer's own code,
--     returned by POST /api/vouchers/reveal (and, after reveal, by the
--     owner's library status read — the runbook's "permanent display").
--   * A code leaves inventory exactly once, against one order. Assignment
--     and reveal are Postgres functions (below) so the draw + the stamp
--     are single statements — two racing webhook retries or two racing
--     reveal clicks can never draw two codes or stamp two timestamps.
--   * Reveal is the delivery record: revealed_at is stamped on FIRST
--     reveal only and never moves. Once revealed, the $104 voucher
--     portion is non-refundable (runbook carve-out) and the code is NEVER
--     re-sold or re-issued. An UNREVEALED code whose order is refunded
--     returns to inventory (voucher_release_for_order).
--
-- Loading a purchased batch (NO admin UI exists — this is the process):
--   Codes are bought from NREMT only under Eric's ruling, in small batches
--   (<= 5), and logged in the sales ledger the day they arrive
--   (code <-> batch <-> NREMT order reference). Load them with the service
--   role / SQL editor, one row per code, e.g.:
--
--     insert into public.voucher_codes (code, batch_note) values
--       ('XXXX-XXXX-XXXX', 'Batch 2026-10-A · NREMT order ref <ref> · 5 codes · ledger 2026-10-__');
--
--   Never paste code values into chat, tickets, or commit messages — the
--   ledger and this table are the only two places a code may exist.
--   See hidden_files/Voucher Inventory Loading - Runbook Addendum - 2026-10-17.md.

create table public.voucher_codes (
  id                uuid primary key default gen_random_uuid(),
  code              text not null unique,          -- the NREMT voucher code — CASH. Never log it.
  status            text not null default 'in_stock'
                    check (status in ('in_stock','assigned','revealed')),
  assigned_user_id  uuid references public.profiles (id),
  -- The grant this code is drawn against: the Lemon Squeezy order id for
  -- purchases; 'ent:<entitlement id>' for admin/promo grants that carry
  -- no processor order id. One code per grant, enforced by the index.
  assigned_order_id text,
  -- Batch / source note from loading day (batch label + NREMT order ref).
  batch_note        text not null default '',
  assigned_at       timestamptz,
  revealed_at       timestamptz,                   -- the delivery record; stamped once, first reveal only
  created_at        timestamptz not null default now()
);

-- One code per order/grant (mirrors the entitlements(order_id) addendum).
create unique index voucher_codes_order_uniq
  on public.voucher_codes (assigned_order_id)
  where assigned_order_id is not null;
-- Oldest-first draw + per-buyer lookups.
create index voucher_codes_stock_idx on public.voucher_codes (status, created_at);
create index voucher_codes_user_idx on public.voucher_codes (assigned_user_id);

-- ---------- Row-Level Security ----------
-- Enabled with deliberately NO policies: clients get nothing, ever. All
-- reads/writes run through the service role in server routes, which have
-- already verified the caller's session + entitlement (the access seam).
alter table public.voucher_codes enable row level security;

-- ---------- assignment: draw the oldest in-stock code for one grant ----------
-- Idempotent per (assigned_order_id): a repeat call for the same grant
-- returns the code row already drawn for it — LS webhook retries and the
-- library's lazy assign-on-read can both call this safely. Returns the
-- voucher_codes row id, or null when inventory is empty (the buyer then
-- sees the honest "being prepared" state — never a fake code).
-- The caller (webhook grant path / reveal route) has already verified the
-- buyer's entitlement; the guard below re-checks that an ACTIVE
-- emt-voucher-bundle entitlement exists for the user before drawing.
create or replace function public.voucher_assign(p_user_id uuid, p_order_id text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  drawn_id uuid;
begin
  if p_order_id is null or p_order_id = '' then
    return null;
  end if;

  -- Already drawn for this grant? Return it (idempotent).
  select id into drawn_id
    from public.voucher_codes
    where assigned_order_id = p_order_id;
  if drawn_id is not null then
    return drawn_id;
  end if;

  -- Guard: an active voucher-bundle entitlement must exist for this user.
  if not exists (
    select 1 from public.entitlements e
    where e.user_id = p_user_id
      and e.product_slug = 'emt-voucher-bundle'
      and e.starts_at <= now()
      and (e.expires_at is null or e.expires_at > now())
  ) then
    return null;
  end if;

  -- Draw the oldest in-stock code. SKIP LOCKED + the partial unique index
  -- on assigned_order_id make concurrent draws safe: a loser on the index
  -- raises unique_violation, which the route treats as "already assigned"
  -- and re-reads — it can never double-draw.
  update public.voucher_codes
    set status = 'assigned',
        assigned_user_id = p_user_id,
        assigned_order_id = p_order_id,
        assigned_at = now()
    where id = (
      select id from public.voucher_codes
      where status = 'in_stock'
      order by created_at asc, id asc
      limit 1
      for update skip locked
    )
    returning id into drawn_id;
  return drawn_id;  -- null = inventory empty
end $$;

-- ---------- reveal: stamp once, return the buyer's own code ----------
-- Returns the code ONLY for the row assigned to p_user_id. First reveal
-- flips assigned -> revealed and stamps revealed_at; every later call
-- returns the same code with the ORIGINAL timestamp (the delivery record
-- never moves, and no second code is ever drawn here).
create or replace function public.voucher_reveal(p_user_id uuid)
returns table (code text, revealed_at timestamptz, assigned_order_id text)
language plpgsql security definer set search_path = public as $$
declare
  target_id uuid;
begin
  select id into target_id
    from public.voucher_codes
    where assigned_user_id = p_user_id
      and status in ('assigned','revealed')
    order by assigned_at asc, created_at asc
    limit 1
    for update;
  if target_id is null then
    return;  -- nothing assigned: no rows, no code
  end if;

  update public.voucher_codes v
    set status = 'revealed',
        revealed_at = coalesce(v.revealed_at, now())
    where v.id = target_id;

  return query
    select v.code, v.revealed_at, v.assigned_order_id
      from public.voucher_codes v
      where v.id = target_id;
end $$;

-- ---------- release: an unrevealed code returns to inventory on refund ----------
-- Called by the refund/revocation path for the refunded order. Revealed
-- rows are untouched by design (the code stays the buyer's permanently and
-- is never re-sold). Returns true when a code went back to stock.
create or replace function public.voucher_release_for_order(p_order_id text)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  released integer;
begin
  update public.voucher_codes
    set status = 'in_stock',
        assigned_user_id = null,
        assigned_order_id = null,
        assigned_at = null
    where assigned_order_id = p_order_id
      and status = 'assigned';
  get diagnostics released = row_count;
  return released > 0;
end $$;
