-- The Prevention Desk — 0012: ops grant records (owner-comp audit trail)
-- Owner Account build (Oct 19, 2026). ADDITIVE ONLY — 0001…0011 are
-- untouched. Apply AFTER 0011, at the point in the sitting the Launch
-- Sitting Checklist's OWNER GRANT step names (after the hard gate's
-- purchase proofs and the test-order sweep, before the owner's first
-- walk) — it is deliberately NOT part of the pre-deploy run
-- 0007 → 0011: nothing before go-live needs this table, and the grant
-- it audits must not exist before the paid path's evidence is clean.
--
-- Why a table of its own:
--   * A non-purchase grant (the owner's full-access comp) writes
--     ordinary entitlement rows with source 'admin' and order_id NULL —
--     the same rows every access predicate already reads.
--   * It writes NO orders row: orders mirror the payment processor, and
--     the sales ledger counts revenue from them. A comp recorded there
--     would be countable as a sale; recorded here, it is countable only
--     as what it is — a grant, $0.
--   * Each grant run appends ONE row naming the grantor, the time, and
--     the exact slugs granted vs already active, so Finance can prove
--     the exclusion from revenue and an auditor can replay the run.
--     An idempotent re-run appends a row with slugs_granted = {} —
--     the trail shows the re-run happened and changed nothing.
--
-- Access: RLS enabled with deliberately NO policies (the voucher_codes
-- posture, 0005) — clients get nothing, ever. All reads/writes run
-- through the service role in scripts/owner-grant.mjs --prod, which is
-- the production grant's only path.

create table public.ops_grants (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid references public.profiles (id) on delete set null,
  email                 text not null,          -- the account email the grant keyed on, at grant time
  source                text not null check (source in ('owner-comp')),
  granted_by            text not null,          -- who ran the grant (named operator), never blank
  granted_at            timestamptz not null default now(),
  slugs_granted         text[] not null default '{}',
  slugs_already_active  text[] not null default '{}'
);
create index ops_grants_user_idx on public.ops_grants (user_id);
create index ops_grants_granted_at_idx on public.ops_grants (granted_at);

-- ---------- Row-Level Security ----------
-- Enabled with deliberately NO policies: service role only.
alter table public.ops_grants enable row level security;
