-- The Prevention Desk — POST-SITTING SET — NAMED, NOT APPLIED.
-- Remediation observability (Oct 22, 2026): the durable ops-record
-- tables behind lib/observability.server.ts.
--
-- The number for this migration is assigned at the launch sitting;
-- this file is deliberately UNNUMBERED until then. Do NOT renumber
-- the §5a set (0015-partial · 0016 · 0019-partial · 0021 · 0022 ·
-- 0023 · 0024) to make room for it, and do not apply it before the
-- sitting names its place in the sequence.
--
-- What these tables are:
--   * The server-side record the Desk has been missing: client
--     crashes, auth events, webhook outcomes, and swallowed server
--     errors were console-only (or lost) before this set. Every row
--     is written by lib/observability.server.ts through the service
--     role; recording never throws into the flow it observes.
--   * Privacy-shaped at the schema level, not by caller discipline:
--       - client_errors holds message / stack / route / build id /
--         digest only — there is no column that can hold member
--         free-text, answers, or a request payload.
--       - webhook_events holds event id / type / order ref / outcome
--         / reason only — a raw processor payload cannot be stored
--         here because no column accepts one.
--       - deletion_audit holds COUNTERS ONLY: deliberately NO
--         user_id, NO email, and NO foreign key / cascade to any
--         member table. An audit row must survive account deletion
--         without ever becoming a path back to the deleted account.
--       - auth_events.user_id and ops_errors.user_id are plain
--         nullable uuids with NO foreign key, for the same reason:
--         the audit trail must not cascade away with the account,
--         and gate attempts can carry ids that never became
--         profiles.
--
-- Access: RLS enabled with deliberately NO policies on every table
-- (the ops_grants posture, 0012) — clients get nothing, ever. All
-- reads/writes run through the service role in
-- lib/observability.server.ts.

-- ---------- client_errors ----------
create table public.client_errors (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  message    text not null,
  stack      text,
  route      text,           -- pathname only; query/hash stripped at the seam
  build_id   text,
  digest     text,           -- the error boundary's digest, when it has one
  source     text not null check (source in ('boundary', 'window', 'unhandledrejection', 'global'))
);
create index client_errors_created_at_idx on public.client_errors (created_at);

alter table public.client_errors enable row level security;

-- ---------- auth_events ----------
create table public.auth_events (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event      text not null,  -- sign-in / sign-up / sign-out / password-reset / failed-login / gate-attempt / unlock-grant / unlock-refusal / …
  user_id    uuid,           -- nullable, NO foreign key (see header)
  outcome    text not null check (outcome in ('success', 'failure', 'refused')),
  reason     text,
  tier       text
);
create index auth_events_created_at_idx on public.auth_events (created_at);
create index auth_events_user_idx on public.auth_events (user_id);

alter table public.auth_events enable row level security;

-- ---------- deletion_audit ----------
-- Counters only. NO user_id, NO email, NO foreign key — by design.
create table public.deletion_audit (
  id                         uuid primary key default gen_random_uuid(),
  created_at                 timestamptz not null default now(),
  mode                       text not null,  -- e.g. 'supabase' | 'dev'
  orders_retained_anonymized integer not null,
  vouchers_released          integer not null,
  vouchers_revealed_detached integer not null
);
create index deletion_audit_created_at_idx on public.deletion_audit (created_at);

alter table public.deletion_audit enable row level security;

-- ---------- webhook_events ----------
-- Scrubbed outcomes only; no payload column exists.
create table public.webhook_events (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_id   text,           -- the processor's event id, when it sent one
  event_type text not null,
  order_ref  text,
  outcome    text not null,
  reason     text
);
create index webhook_events_created_at_idx on public.webhook_events (created_at);
create index webhook_events_event_idx on public.webhook_events (event_id);

alter table public.webhook_events enable row level security;

-- ---------- ops_errors ----------
create table public.ops_errors (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  scope      text not null,  -- e.g. 'collections'
  operation  text not null,  -- the function / path that swallowed the error
  detail     text not null,  -- the error message, capped at the seam
  user_id    uuid            -- nullable, NO foreign key (see header)
);
create index ops_errors_created_at_idx on public.ops_errors (created_at);
create index ops_errors_scope_idx on public.ops_errors (scope, created_at);

alter table public.ops_errors enable row level security;
