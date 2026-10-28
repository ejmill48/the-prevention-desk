-- 0047_bureau_stage2.sql — Bureau Console Stage 2 (STAGED, unapplied).
-- Stage 2: roster/seat administration shapes. Applied only by a
-- seat-authorized sitting, in numeric order after 0046.
--
-- Carried law:
--  · D-2 / R-1 (seat, Oct 27, 2026): the consent instrument is the
--    member's own recorded act of acceptance at invite
--    (console_acceptance on bureau_consents, migration 0042's
--    instrument-neutral column carries it — NO schema change to
--    the consent tables is needed or made here).
--  · C-III-1: rank + shift on the seat — department vocabulary,
--    free text, deliberately NO check constraints.
--  · C-II-3: the jurisdiction profile (one row per org).
--  · C-II-2 design home: org-scoped amendment registrations —
--    the department's own text, attributed to the department.
--  · R-2 / Branch B (records-keeper): deliberately NO
--    signoff-shaped table or column anywhere in this migration —
--    the Desk records the department evaluator's act; it never
--    signs. The signoff record shape is C-I-1's design; capture
--    is Stage 4, export Stage 5.
--  · R-3: deliberately NO plan/assignment columns anywhere —
--    assignable plans are the first post-v1 layer (Stage 6).
--    bureau_seats.plan_label is R-6/STOP-3a's member FACT (a
--    framing key), not assignment machinery: no assigner, no
--    state, no template hangs off it.
--  · R-4/R-5/R-6 (fieldlist_v3): the version is DATA on the
--    consent record (0042's field_list_version column); the v3
--    data (test date · aggregate completion · plan identity /
--    completion · assignment completion · section completion ·
--    drift basis) ride member records and read-time gates in
--    lib/bureau.ts — nothing schema-forced here. Per R-7, NO
--    cohort-aggregate table exists: aggregates are computed at
--    read time under the threshold discipline, never stored.
--  · No credit/compliance-verdict field exists anywhere: the
--    ledger is a records system, not credit.
-- RLS: enabled with ZERO policies on every new table, matching
-- 0042 — access is service-role seam + code discipline only.

alter table public.bureau_seats add column if not exists rank text;
alter table public.bureau_seats add column if not exists shift text;
alter table public.bureau_seats add column if not exists plan_label text;

create table if not exists public.bureau_org_profiles (
  org_id text primary key references public.bureau_orgs(id),
  jurisdiction_name text,
  jurisdiction_level text,
  adopted_codes jsonb not null default '[]'::jsonb,
  training_matrix jsonb,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bureau_org_amendments (
  id text primary key,
  org_id text not null references public.bureau_orgs(id),
  kind text not null,
  title text not null,
  body text not null,
  applies_to text,
  status text not null default 'active',
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bureau_invites (
  id text primary key,
  org_id text not null references public.bureau_orgs(id),
  seat_id text not null references public.bureau_seats(id),
  token_hash text not null unique,
  member_email text not null,
  field_list_version text not null,
  to_name_shown text not null,
  to_org_shown text not null,
  status text not null default 'sent',
  sent_at timestamptz not null default now(),
  expires_at timestamptz not null,
  resent_count integer not null default 0,
  last_reminded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bureau_roster_events (
  id text primary key,
  org_id text not null references public.bureau_orgs(id),
  seat_id text references public.bureau_seats(id),
  event_type text not null,
  actor text not null,
  channel text,
  detail jsonb,
  created_at timestamptz not null default now()
);

alter table public.bureau_org_profiles enable row level security;
alter table public.bureau_org_amendments enable row level security;
alter table public.bureau_invites enable row level security;
alter table public.bureau_roster_events enable row level security;
