-- The Prevention Desk — 0037: reviewer-comp program (The First Seven)
-- STAGED Oct 26, 2026 — NOT APPLIED. Applies at the launch sitting,
-- AFTER 0012 (ops_grants) and in the migration run order after 0036.
-- The dev face is fully built and proven (lib/comp.server.ts); this
-- migration is the production half of the same mechanic.
--
-- What it does:
--   * Widens ops_grants.source to admit 'reviewer-comp' alongside
--     'owner-comp', so a comp arming appends its audit row through
--     the same table Finance already reads to prove comps are never
--     revenue (the grant still writes NO orders row).
--   * Adds comp_profiles: one lifecycle record per Desk-issued Test
--     profile (seat label, the account it keys on, dormant/armed/
--     expired/deleted state, activation + expiry stamps, and the
--     deletion's verification) — the database face of the comp log.
--     Personas are the tester's own in-app test data and live with
--     the account's data, deleted with it; they are NOT recorded
--     here (never counted as users, orders, or revenue).
--
-- Access: RLS enabled with deliberately NO policies on comp_profiles
-- (the ops_grants posture) — service role only, through the ops
-- script's --prod variant and the arming hook beside
-- maybeClaimUnmatched in getServerAccess.

alter table public.ops_grants drop constraint if exists ops_grants_source_check;
alter table public.ops_grants
  add constraint ops_grants_source_check check (source in ('owner-comp', 'reviewer-comp'));

create table public.comp_profiles (
  id                    uuid primary key default gen_random_uuid(),
  seat                  text not null unique,   -- 'Test 1' · 'Test 2' · 'Test 3'
  user_id               uuid references public.profiles (id) on delete set null,
  email                 text not null,          -- the account email the profile keys on
  state                 text not null default 'dormant'
                          check (state in ('dormant', 'armed', 'expired', 'deleted')),
  created_at            timestamptz not null default now(),
  activated_at          timestamptz,            -- first sign-on (the arming moment)
  expires_at            timestamptz,            -- activated_at + 7 days
  deleted_at            timestamptz,
  deletion_verified     boolean not null default false,
  personas_cleared      integer,                -- fake personas removed with the profile
  grant_record_id       uuid references public.ops_grants (id) on delete set null
);
create index comp_profiles_user_idx on public.comp_profiles (user_id);
create index comp_profiles_state_idx on public.comp_profiles (state);

-- ---------- Row-Level Security ----------
-- Enabled with deliberately NO policies: service role only.
alter table public.comp_profiles enable row level security;
