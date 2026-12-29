-- The Prevention Desk — 0042: Bureau Console Stage 1 (data model +
-- the two gates: consent build + attempt-tagging firewall)
-- STAGED Oct 26, 2026 — NOT APPLIED. Applies at the launch sitting,
-- in run order after 0041 (and after 0036, whose diagnostic_sessions
-- table §7 below extends). The dev faces are fully built and proven
-- (lib/bureau.ts · lib/bureau.server.ts · lib/attempts.server.ts
-- tagging · app/api/bureau/seam).
--
-- Design of record: files/Bureau Console - Design Pass Scope of
-- Record - 2026-10-24.md §§3–6 · files/Bureau Console - Stage 0
-- Design Closure - 2026-10-26.md (S0-1 census + F-1 rules · S0-2
-- import contract · S0-3 role matrix) · files/Bureau Console -
-- Build Plan - 2026-10-26.md §3. D-4 CONFIRMED at the seat
-- (Oct 26, 2026): hierarchy IN the schema now (Option 1) — org →
-- station → crew; v1 surfaces stay single-level.
--
-- ABSOLUTES carried in this schema:
--   * NO credit fields of any kind, anywhere (D-9: Crew→Bureau
--     credit is NO PROMISE — designed out, not merely unbuilt).
--   * NO field beyond the signed six (fieldlist_v1) in any named
--     reporting projection. The named-row projection is defined over
--     the consent-joined relation in §8 — a member absent from that
--     relation does not exist to a report.
--   * Consent is DATA: the field-list version rides every consent
--     record; the event log is append-only; the instrument column
--     carries BOTH instruments (D-2 is tabled — the schema forecloses
--     neither).
--   * IBS-1 two-grant split: officer grants (§5) and member seats
--     (§3) are separate objects with separate lifecycles.
--   * Every bureau table: RLS enabled, NO public policies — the
--     service-role seam is the only path (estate posture). The seam
--     holds no grant path to attempt_answers or tutor tables; named
--     reads touch only these tables + the tag columns of §7.

-- ── 1. Organizations + hierarchy (D-4 Option 1) ────────────────────

create table if not exists public.bureau_orgs (
  id text primary key,
  name text not null,
  org_type text not null
    check (org_type in ('career', 'volunteer', 'combination', 'industrial', 'academy_program', 'other')),
  -- Consent-incident pause (Scope §3.5): the seam checks this flag on
  -- every named read; a paused org degrades to counts-only.
  paused boolean not null default false,
  pause_reason text,
  paused_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.bureau_stations (
  id text primary key,
  org_id text not null references public.bureau_orgs (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.bureau_crews (
  id text primary key,
  org_id text not null references public.bureau_orgs (id) on delete cascade,
  station_id text not null references public.bureau_stations (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create index if not exists bureau_stations_org_idx on public.bureau_stations (org_id);
create index if not exists bureau_crews_org_idx on public.bureau_crews (org_id);
create index if not exists bureau_crews_station_idx on public.bureau_crews (station_id);

-- ── 2. Orders (Bridge ledger §A/§B, kept flat for the import) ──────
-- The ledger was specced flat/denormalized for exactly this import:
-- one orders row per order_ref + one seat row per seat (§3), cohort
-- facts repeated, no joins needed at import time.

create table if not exists public.bureau_orders (
  order_ref text primary key,
  org_id text not null references public.bureau_orgs (id),
  order_date date not null,
  product_family text not null
    check (product_family in ('crew_pack', 'guide_crew_quote', 'class_pass', 'quote_pack')),
  product_detail text not null,
  seats_purchased integer not null check (seats_purchased >= 0),
  amount_charged numeric(12, 2) not null,
  payment_path text not null
    check (payment_path in ('lemonsqueezy_card', 'invoice_check', 'invoice_ach')),
  payment_status text not null
    check (payment_status in ('reserved_po', 'awaiting_payment', 'cleared', 'refunded_partial', 'refunded_full')),
  payment_cleared_date date,
  tax_exempt boolean not null default false,
  exemption_cert_on_file text not null default 'n/a' check (exemption_cert_on_file in ('yes', 'no', 'n/a')),
  buyer_name text not null,
  buyer_email text not null,
  buyer_role text not null,
  authorizing_officer_name text not null,
  authorizing_officer_role text not null,
  authorization_date date,
  ap_contact text,
  created_at timestamptz not null default now()
);

-- ── 3. Seats (Bridge ledger §C — the member grant objects) ─────────

create table if not exists public.bureau_seats (
  id text primary key,
  org_id text not null references public.bureau_orgs (id),
  station_id text references public.bureau_stations (id),
  crew_id text references public.bureau_crews (id),
  order_ref text not null references public.bureau_orders (order_ref),
  seat_no integer not null check (seat_no >= 1),
  status text not null
    check (status in ('unassigned', 'assigned_unactivated', 'activated', 'revoked', 'refunded')),
  -- The member's account. SET NULL on account deletion: the seat is
  -- ledger history and survives anonymized (the orders rule).
  member_user_id uuid references public.profiles (id) on delete set null,
  member_name text,
  member_email text,
  -- The ONE title this seat covers + the cert it keys to.
  title text,
  cert text check (cert in ('fi1', 'fi2', 'cfi', 'ff1', 'ff2', 'emt')),
  -- Seat-level source tag (mirrors the order's product family).
  entitlement_source text
    check (entitlement_source in ('crew_pack', 'guide_crew_quote', 'class_pass', 'quote_pack')),
  assigned_at timestamptz,
  activation_at timestamptz,
  disclosure_delivered_at timestamptz,
  first_access_at timestamptz,
  revoked_at timestamptz,
  revoke_reason text,
  created_at timestamptz not null default now(),
  unique (order_ref, seat_no)
);

create index if not exists bureau_seats_org_idx on public.bureau_seats (org_id);
create index if not exists bureau_seats_member_idx on public.bureau_seats (member_user_id);
create index if not exists bureau_seats_order_idx on public.bureau_seats (order_ref);

-- ── 4. Consent-as-data (Scope §3.1) ────────────────────────────────

create table if not exists public.bureau_consent_records (
  id text primary key,
  seat_id text not null references public.bureau_seats (id),
  member_user_id uuid references public.profiles (id) on delete set null,
  org_id text not null references public.bureau_orgs (id),
  cert text not null check (cert in ('fi1', 'fi2', 'cfi', 'ff1', 'ff2', 'emt')),
  -- The field list is versioned DATA. 'fieldlist_v1' is the list
  -- signed Oct 21, 2026 (D-7 residue rides the Stage 1 record).
  field_list_version text not null,
  -- BOTH instruments carried; D-2 decides which Stage 2 uses.
  instrument text not null check (instrument in ('bridge_delivery', 'console_acceptance')),
  -- TO name + org exactly as shown to the member.
  to_name_shown text not null,
  to_org_shown text not null,
  delivered_at timestamptz,
  accepted_at timestamptz,
  status text not null
    check (status in ('active', 'left', 'revoked', 'superseded_by_new_version')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One ACTIVE consent record per seat: a new version supersedes the
-- old row's status in the same act that inserts its successor.
create unique index if not exists bureau_consent_one_active_per_seat
  on public.bureau_consent_records (seat_id) where status = 'active';
create index if not exists bureau_consent_member_idx
  on public.bureau_consent_records (member_user_id);
create index if not exists bureau_consent_org_idx
  on public.bureau_consent_records (org_id);

-- Append-only consent event log (Scope §3.1 + ledger §D). No update
-- or delete path exists in the seam for this table.
create table if not exists public.bureau_consent_events (
  id text primary key,
  org_id text not null references public.bureau_orgs (id),
  seat_id text references public.bureau_seats (id),
  event_type text not null check (event_type in (
    'consent_delivered', 'consent_accepted', 'consent_version_superseded',
    'member_left', 'seat_revoked', 'consent_incident', 'rollup_sent', 'refund'
  )),
  reason text,
  -- seat_revoked: who asked + by what channel (IBS-1: the same
  -- written channel that added the member).
  requested_by text,
  channel text,
  created_at timestamptz not null default now()
);

create index if not exists bureau_consent_events_org_idx
  on public.bureau_consent_events (org_id, created_at);

-- ── 5. Officer grants + events (S0-3 · IBS-1 two-grant split) ──────
-- Separate objects from member seats, separate lifecycles: revoking
-- an officer grant never touches a seat; revoking a seat never
-- touches a grant. The no-orphaned-org rule (an org may not revoke
-- its last TO without a successor or Desk-admin handoff in the same
-- act) is enforced by Stage 2's admin writes.

create table if not exists public.bureau_officer_grants (
  id text primary key,
  org_id text not null references public.bureau_orgs (id),
  officer_user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null
    check (role in ('training_officer', 'chief', 'class_pass_instructor', 'desk_admin')),
  status text not null check (status in ('active', 'revoked', 'expired')),
  granted_by text not null,
  granted_at timestamptz not null default now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists bureau_officer_grants_lookup_idx
  on public.bureau_officer_grants (officer_user_id, org_id, status);

-- Append-only officer event log (S0-3).
create table if not exists public.bureau_officer_events (
  id text primary key,
  org_id text not null references public.bureau_orgs (id),
  officer_user_id uuid not null,
  event_type text not null check (event_type in (
    'officer_granted', 'officer_delegated', 'officer_role_changed',
    'officer_revoked', 'officer_expired'
  )),
  actor text not null,
  detail text,
  created_at timestamptz not null default now()
);

create index if not exists bureau_officer_events_org_idx
  on public.bureau_officer_events (org_id, created_at);

-- ── 6. Suppression log (Scope §6.5) ────────────────────────────────
-- Gate names + counts ONLY — never a suppressed value. Desk-internal.

create table if not exists public.bureau_suppression_log (
  id text primary key,
  org_id text not null references public.bureau_orgs (id),
  gate text not null check (gate in (
    'pause_counts_only', 'threshold_n_lt_5',
    'threshold_n_lt_10_domain_blocked', 'churn_lt_3_delta_nulled',
    'benchmark_lt_10_peers'
  )),
  count integer not null,
  period_start timestamptz not null,
  period_end timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists bureau_suppression_org_idx
  on public.bureau_suppression_log (org_id, created_at);

-- ── 7. Tagging columns (the firewall's write side, S0-1 F-1) ───────
-- Written ONCE at creation by the one seam (attempts) / at enrolment
-- (diagnostic_sessions). Null = pre-tagging history: aggregate-only
-- in named reporting forever, never retro-attributed. Denormalized
-- stamps (no FK): the join at read time is application-side, and a
-- stamp must survive exactly as written.

alter table public.attempts
  add column if not exists entitlement_source text
    check (entitlement_source in ('seat', 'personal', 'ambiguous')),
  add column if not exists seat_id text,
  add column if not exists org_id text,
  add column if not exists order_ref text;

create index if not exists attempts_seat_period_idx
  on public.attempts (seat_id, finished_at) where entitlement_source = 'seat';

alter table public.diagnostic_sessions
  add column if not exists entitlement_source text
    check (entitlement_source in ('seat', 'personal', 'ambiguous')),
  add column if not exists seat_id text,
  add column if not exists org_id text,
  add column if not exists order_ref text;

create index if not exists diagnostic_sessions_seat_idx
  on public.diagnostic_sessions (seat_id) where entitlement_source = 'seat';

-- ── 8. RLS posture ─────────────────────────────────────────────────
-- Enabled, no public policies: the service-role seam is the only
-- path, and named reads are defined over the consent-joined
-- relation the seam queries (bureau_seats ⋈ bureau_consent_records
-- on status 'active' at the current field-list version).

alter table public.bureau_orgs enable row level security;
alter table public.bureau_stations enable row level security;
alter table public.bureau_crews enable row level security;
alter table public.bureau_orders enable row level security;
alter table public.bureau_seats enable row level security;
alter table public.bureau_consent_records enable row level security;
alter table public.bureau_consent_events enable row level security;
alter table public.bureau_officer_grants enable row level security;
alter table public.bureau_officer_events enable row level security;
alter table public.bureau_suppression_log enable row level security;
