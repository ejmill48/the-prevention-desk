-- The Prevention Desk — 0046: mobile bearer-token store
-- STAGED Oct 27, 2026 — NOT APPLIED. Applies at the launch sitting, in
-- the migration run order after 0045.
--
-- The record of record: files/Mobile Bearer-Token Session Bridge -
-- Build Record - 2026-10-27.md. The bridge: a signed-in member
-- exchanges their existing session for an opaque bearer token at
-- POST /api/mobile/session; the access seam
-- (lib/entitlements.server.ts) accepts the token as a second
-- transport for the same identity and derives the identical access
-- shape — one entitlement truth, two transports.
--
-- The table holds ONLY the token's SHA-256 hash — the raw token is
-- never stored, so a read of this table yields nothing usable.
-- Rows are credentials of the account, not ledger history: unlike
-- the discount register's bindings (0038, kept anonymized), a
-- mobile token row has no value once dead, so user_id carries
-- ON DELETE CASCADE against public.profiles (id) (0001_init.sql).
-- The deletion flow (lib/account.server.ts) still revokes the
-- account's live tokens in its prep phase, before the identity
-- delete — this cascade is the backstop, not the mechanism.
--
-- Access: RLS enabled with deliberately NO policies (the orders /
-- launch_list / 0038 posture) — service role only. Members never
-- read the store directly; a token resolves server-side, keyed by
-- its hash, inside lib/mobile-tokens.server.ts.
--
-- Expiry is absolute (30 days from mint, set by the application —
-- no default here, so a row can never be born without one) and
-- revocation is a timestamp, never a delete: a revoked row is how
-- "logout refuses this token afterward" is proven, and dead rows
-- are ops evidence, prunable by hand long after expiry.

create table public.mobile_session_tokens (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  token_hash text not null unique,          -- SHA-256 hex of 'pdmt_' + 32 CSPRNG bytes, base64url
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,           -- absolute; minted + 30 days
  revoked_at timestamptz                     -- null = live
);

-- Resolution is a hash lookup; the partial index keeps the
-- revoke-all / deletion-prep scans to live rows.
create index mobile_session_tokens_hash_idx
  on public.mobile_session_tokens (token_hash);
create index mobile_session_tokens_live_user_idx
  on public.mobile_session_tokens (user_id)
  where revoked_at is null;

alter table public.mobile_session_tokens enable row level security;
