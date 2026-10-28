-- The Prevention Desk — 0025: professional record (Profile Enrichment
-- Exploration, 2026-10-18; Package 5, Phase P2 "Your professional
-- record").
-- ADDITIVE ONLY — 0001–0024 are untouched.
--
-- NAMED / STAGED, NOT APPLIED to production. The sitting set runs
-- through 0024 (0023 written; 0024 named-not-written); this is the
-- POST-SITTING set. It does not run at the launch sitting. Run order:
-- after 0024, in a later sitting, when the Professional Record wave
-- is released. Until it applies, production reads degrade empty and
-- writes report failure in lib/career-record.server.ts (the house
-- failure posture) — no surface claims a save the store didn't keep.
--
-- What this adds, per the exploration's plug-in contract:
--
-- 1) profiles story + goal columns (E2 + E3). The story is four
--    prompted short fields plus two pick-list snapshot lines, all
--    member-declared plain text on the member's own profile row. The
--    goal is one structured, member-declared goal: type, optional
--    linked cert, one-line statement, optional target date, and a
--    member-controlled state. These are PRIVATE row data under
--    ED-10 separation: never read by any entitlement gate, never in
--    the Bridge whitelist, never visible to any officer or
--    department, and included in the member's own by-request export.
--    The goal's linked cert / date for a pass-certification goal are
--    the SAME facts as profiles.target_certs / profiles.exam_date —
--    the server seam writes both faces from one save; there is no
--    forked precursor field.
--
-- 2) member_dates wallet columns (E6). The Cert Wallet is an
--    additive extension of the member_dates foundation (0009), whose
--    header already writes the wallet's labeling law: the Desk never
--    asserts these dates, they are member-supplied and labeled
--    self-reported everywhere they print, and no verification or
--    completion claim ever attaches. The new columns add structure:
--    issuing body, credential number, issued date, and a structured
--    credential key from the known-credentials pick-list (or 'other').
--
-- 3) member_applications (E7(a)): the private application tracker —
--    one row per application, status from the real hiring-process
--    vocabulary. An application log is among the most sensitive data
--    on the record; Bridge exclusion is absolute and structural, in
--    the same code posture as ED-10's.
--
-- Access posture for the new table: server-mediated only, identical
-- to member_dates (0009) — RLS enabled with NO policies; every
-- read/write goes through the /api/member routes with the service
-- role, and the routes take the caller's identity from the server
-- access seam, never from the payload.
--
-- Deletion: member_applications.user_id cascades from auth.users, so
-- the auth-user delete in lib/account.server.ts removes a member's
-- applications with the rest of their data. Story and goal columns
-- live on profiles and go with the profile row; wallet rows are
-- member_dates rows and cascade the same way.

begin;

alter table public.profiles
  add column if not exists story_started text,
  add column if not exists story_now text,
  add column if not exists story_headed text,
  add column if not exists story_why text,
  add column if not exists service_type text,
  add column if not exists service_years_band text;

alter table public.profiles
  add column if not exists goal_type text,
  add column if not exists goal_cert text,
  add column if not exists goal_statement text,
  add column if not exists goal_date date,
  add column if not exists goal_state text;

alter table public.member_dates
  add column if not exists issuer text,
  add column if not exists credential_number text,
  add column if not exists issued_date date,
  add column if not exists credential_key text;

create table if not exists public.member_applications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  department  text not null,
  position    text,
  applied_date date,
  status      text not null check (status in (
    'applied', 'written-test', 'cpat-physical', 'panel-interview',
    'chiefs-interview', 'conditional-offer', 'medical-psych',
    'hired', 'not-selected', 'withdrew', 'watching'
  )),
  next_step   text,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.member_applications enable row level security;

create index if not exists member_applications_user_idx
  on public.member_applications (user_id);

comment on table public.member_applications is
  'Private application tracker (E7(a)): the member''s own career log. Service-role only (RLS on, no policies); never read by entitlement gates, Bridge, or any department visibility; joins the member''s own by-request export and account deletion (cascade).';

commit;
