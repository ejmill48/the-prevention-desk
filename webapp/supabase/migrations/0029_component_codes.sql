-- The Prevention Desk — 0029: component codes (material + shirt bundles)
-- Ruling Sheet — Material Plus Shirt Bundle (Oct 21, 2026); OPTION A
-- ADOPTED at the seat Oct 22, 2026. ADDITIVE ONLY — 0001–0028 untouched.
--
-- NAMED / STAGED, NOT APPLIED to production. Post-sitting set: run
-- AFTER the launch sitting's §5a set and after 0028, in a later sitting,
-- when the shirt-bundle gate opens. Until it applies, the new SKUs are
-- gated in lib/products.ts (render nowhere), checkout has no variants
-- for them, and the component reads degrade to the honest "preparing"
-- state — no surface claims a code the store doesn't hold.
--
-- What this adds:
--   1) The three catalog rows (mirror lib/products.ts — prices are Eric's
--      ruled figures: A1 tee $139 · A1 crewneck $149 · A2 $249).
--   2) public.component_codes — the pool of pre-generated, single-use
--      Shopify discount codes for physical bundle components, on the
--      0005 voucher pattern generalized by component: RLS enabled with
--      NO policies (service role only); assignment idempotent per grant;
--      reveal stamps once; redemption is its own state (the shirt leg's
--      point of no return — NOT reveal); refund of an order releases an
--      unrevealed code to stock and VOIDS a revealed-unredeemed one.
--   3) voucher_assign widened: the Full Boat Bundle (emt-full-boat-bundle)
--      also carries the NREMT voucher leg, so the 0005 guard accepts
--      both granting slugs (the function body is otherwise 0005's,
--      verbatim).
--   4) The "questions by access" RLS policy re-issued in 0013's exact
--      text with the EMT clause extended to the three new bundle slugs
--      (their packet pair is EMT Guide + System). The deliberate
--      systems-bundle / career-track scoping divergence documented in
--      lib/entitlements.ts is NOT touched here — it is the sitting set's
--      own item (0024), and this file preserves 0013's text outside the
--      EMT clause character-for-character.
--
-- Loading a code pool (NO admin UI exists — this is the process):
--   Codes are created ON SHOPIFY first (each code: fixed-amount =
--   the component's anchor — tee $29.99 / crewneck $39.99 — single-use,
--   scoped to the EMT-1 product, 90-day expiry; see the build record,
--   "Material Plus Shirt Bundle - Build Record - 2026-10-22.md" §3) and
--   loaded with the service role / SQL editor, one row per code:
--
--     insert into public.component_codes (code, component, pool_note, code_expires_at) values
--       ('PDTEE-XXXXXX', 'emt-shirt-tee', 'Pool 2026-__-A · Shopify discount ref <ref> · 10 codes', '<iso>');
--
--   Never paste code values into chat, tickets, or commit messages —
--   the ledger and this table are the only two places a code may exist.

begin;

-- (1) The catalog rows.
insert into public.products (slug, name, kind, price_cents, term_days) values
  ('emt-material-tee-bundle', 'NREMT EMT — Material + Student Tee Bundle (Guide + Exam System + EMT-1 Tee)', 'bundle', 13900, null),
  ('emt-material-crew-bundle', 'NREMT EMT — Material + Student Crewneck Bundle (Guide + Exam System + EMT-1 Crewneck)', 'bundle', 14900, null),
  ('emt-full-boat-bundle', 'NREMT EMT — Full Boat Bundle (Guide + Exam System + Exam Voucher + Student Tee)', 'bundle', 24900, null)
on conflict (slug) do update
  set name = excluded.name,
      kind = excluded.kind,
      price_cents = excluded.price_cents;

-- (2) The component-code inventory.
create table public.component_codes (
  id                uuid primary key default gen_random_uuid(),
  -- The Shopify discount code — value-bearing ($29.99 / $39.99). Never log it.
  code              text not null unique,
  component         text not null check (component in ('emt-shirt-tee','emt-shirt-crew')),
  status            text not null default 'in_stock'
                    check (status in ('in_stock','assigned','revealed','redeemed','voided')),
  assigned_user_id  uuid references public.profiles (id),
  -- The grant this code is drawn against: the Lemon Squeezy order id
  -- for purchases; 'ent:<entitlement id>' for grants without one.
  assigned_order_id text,
  -- Pool / source note from loading day (pool label + Shopify ref).
  pool_note         text not null default '',
  -- The Shopify discount's own expiry (printed to the buyer).
  code_expires_at   timestamptz,
  assigned_at       timestamptz,
  revealed_at       timestamptz,                   -- stamped once, first reveal only
  redeemed_at       timestamptz,                   -- the store order exists — the point of no return
  shopify_order_ref text,
  created_at        timestamptz not null default now()
);

-- One code per (grant, component).
create unique index component_codes_grant_uniq
  on public.component_codes (assigned_order_id, component)
  where assigned_order_id is not null;
-- Oldest-first draw per component + per-buyer lookups.
create index component_codes_stock_idx on public.component_codes (component, status, created_at);
create index component_codes_user_idx on public.component_codes (assigned_user_id);

-- RLS enabled with deliberately NO policies: clients get nothing, ever.
-- All reads/writes run through the service role in server routes, which
-- have already verified the caller's session + entitlement.
alter table public.component_codes enable row level security;

-- ---------- assignment: draw the oldest in-stock code for one grant ----------
-- Idempotent per (assigned_order_id, component). Returns the row id, or
-- null when the pool is empty (the buyer then sees "being prepared").
-- The guard re-checks an ACTIVE entitlement for one of the component's
-- granting slugs (lib/components.ts COMPONENT_SPECS, mirrored here).
create or replace function public.component_assign(p_user_id uuid, p_order_id text, p_component text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  drawn_id uuid;
  granting text[];
begin
  if p_order_id is null or p_order_id = '' then
    return null;
  end if;

  granting := case p_component
    when 'emt-shirt-tee' then array['emt-material-tee-bundle','emt-full-boat-bundle']
    when 'emt-shirt-crew' then array['emt-material-crew-bundle']
    else null
  end;
  if granting is null then
    return null;
  end if;

  -- Already drawn for this grant + component? Return it (idempotent).
  select id into drawn_id
    from public.component_codes
    where assigned_order_id = p_order_id and component = p_component;
  if drawn_id is not null then
    return drawn_id;
  end if;

  -- Guard: an active granting entitlement must exist for this user.
  if not exists (
    select 1 from public.entitlements e
    where e.user_id = p_user_id
      and e.product_slug = any (granting)
      and e.starts_at <= now()
      and (e.expires_at is null or e.expires_at > now())
  ) then
    return null;
  end if;

  -- Draw the oldest in-stock code for the component (SKIP LOCKED + the
  -- partial unique index make concurrent draws safe, as in 0005).
  update public.component_codes
    set status = 'assigned',
        assigned_user_id = p_user_id,
        assigned_order_id = p_order_id,
        assigned_at = now()
    where id = (
      select id from public.component_codes
      where component = p_component and status = 'in_stock'
      order by created_at asc, id asc
      limit 1
      for update skip locked
    )
    returning id into drawn_id;
  return drawn_id;  -- null = pool empty
end $$;

-- ---------- reveal: stamp once, return the buyer's own code ----------
create or replace function public.component_reveal(p_user_id uuid, p_component text)
returns table (code text, revealed_at timestamptz, assigned_order_id text)
language plpgsql security definer set search_path = public as $$
declare
  target_id uuid;
begin
  select id into target_id
    from public.component_codes
    where assigned_user_id = p_user_id
      and component = p_component
      and status in ('assigned','revealed','redeemed')
    order by assigned_at asc, created_at asc
    limit 1
    for update;
  if target_id is null then
    return;  -- nothing assigned: no rows, no code
  end if;

  update public.component_codes c
    set status = case when c.status = 'assigned' then 'revealed' else c.status end,
        revealed_at = coalesce(c.revealed_at, now())
    where c.id = target_id;

  return query
    select c.code, c.revealed_at, c.assigned_order_id
      from public.component_codes c
      where c.id = target_id;
end $$;

-- ---------- release: an order's refund/dispute path ----------
-- UNREVEALED assignments return to stock. REVEALED-but-unredeemed codes
-- are VOIDED (value seen; never re-sold, never redeemable — the
-- Shopify-side code is deactivated by the ops sweep, and the voided row
-- is the sweep's flag). REDEEMED codes are untouched: the shirt exists,
-- and lib/bundle-refunds.ts governs the money.
create or replace function public.component_release_for_order(p_order_id text)
returns table (released integer, voided integer)
language plpgsql security definer set search_path = public as $$
declare
  rel integer;
  voi integer;
begin
  update public.component_codes
    set status = 'in_stock',
        assigned_user_id = null,
        assigned_order_id = null,
        assigned_at = null
    where assigned_order_id = p_order_id
      and status = 'assigned';
  get diagnostics rel = row_count;

  update public.component_codes
    set status = 'voided'
    where assigned_order_id = p_order_id
      and status = 'revealed';
  get diagnostics voi = row_count;

  return query select rel, voi;
end $$;

-- (3) voucher_assign, widened to the voucher leg's granting slugs.
-- Body is 0005's verbatim; the ONLY change is the guard's slug list.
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

  -- Guard: an active voucher-granting entitlement must exist (the
  -- Voucher Bundle, or the Full Boat Bundle whose voucher leg this is).
  if not exists (
    select 1 from public.entitlements e
    where e.user_id = p_user_id
      and e.product_slug in ('emt-voucher-bundle', 'emt-full-boat-bundle')
      and e.starts_at <= now()
      and (e.expires_at is null or e.expires_at > now())
  ) then
    return null;
  end if;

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

-- (4) The questions policy, 0013's text + the extended EMT clause.
drop policy "questions by access" on public.questions;
create policy "questions by access" on public.questions for select using (
  access = 'free'
  or (access = 'member' and auth.uid() is not null)
  or (access = 'paid' and (public.is_plus(auth.uid())
        or public.has_product(auth.uid(), cert || '-system')
        or public.has_product(auth.uid(), cert || '-system-upgrade')
        or public.has_product(auth.uid(), cert || '-exam-room-kit')
        or (cert = 'emt' and (public.has_product(auth.uid(), 'emt-voucher-bundle')
              or public.has_product(auth.uid(), 'emt-material-tee-bundle')
              or public.has_product(auth.uid(), 'emt-material-crew-bundle')
              or public.has_product(auth.uid(), 'emt-full-boat-bundle')))
        or public.has_product(auth.uid(), 'systems-bundle')
        or public.has_product(auth.uid(), 'all-access')
        or public.has_product(auth.uid(), 'career-track')))
);

commit;
