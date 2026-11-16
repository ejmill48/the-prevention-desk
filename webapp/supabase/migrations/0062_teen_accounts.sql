-- The Prevention Desk — 0062: teen accounts (13–17) — the age
-- record, the parent NOTIFICATION record, and the purchase-block
-- log. STAGED Nov 1, 2026 — NOT APPLIED. Applies at the Launch
-- Sitting with the Sitting's account work, in run order after
-- 0061. (lib/teen-account.ts · lib/teen-account.server.ts ·
-- lib/teen-account-notice.ts · app/api/teen-account · app/signup
-- · app/teen-manage.)
--
-- Design of record: files/Teen Account Model - Spec (Design
-- Phase, Assembly Draft) - 2026-11-01.md — App's machinery limb
-- (§§1–8), PLI's text limb (§9), QA's verification design (§10),
-- AS RECALIBRATED by Eric, Nov 1, 2026, 12:16 PST ("I dont want
-- to make a teen getting access difficult. This is educational
-- resource."): the account is LIVE AT SIGNUP; the parent named
-- at signup is NOTIFIED at signup and holds standing rights
-- (review · full export · close at any time). This file was
-- re-cut in place for the recalibration before it ever applied
-- (no new migration number): the original consent-record table
-- (confirm token · attested name · affirmation · consented_at ·
-- a 30-day pending sweep) never existed in any database.
-- Shape carried: Q1 birth month+year · Q2 full record export ·
-- Q3 email-token manage links only · the misrepresentation
-- clause in its misuse-restated governing form (§9 addendum).
-- Seat amendments carried: A1 (cadet/explorer primary use case ·
-- neutral screen · revocation on discovery of misuse · NO ID
-- uploads) · A2 (no wall from the Academy material; records
-- never merge — no schema here touches the Academy, by design)
-- · A3 (the entitlement fence is an invariant — enforced in the
-- access/checkout seams, not by any teen-specific entitlement
-- shape; this schema adds NO entitlement columns).
--
-- ANNEX #12 RE-CUT (Nov 1, 2026, in place — the file has still
-- never applied): the authority conforms. (1) The notification
-- record gains the SPLIT-closing columns (closing_due_at ·
-- pre_closing_status) and the self-confirmed-conversion channel
-- (limb (7)). (2) Four new objects: teen_action_tokens (limb
-- (1): action-scoped, single-use, short-lived — hashes only),
-- teen_incidents + teen_review_flags (limb (4): the
-- actual-knowledge protocol's record — enums and counts, never
-- a child's content; there is no free-text column on either),
-- teen_deletion_requests (limb (6): the teen's own request,
-- recorded). (3) teen_tutor_progress (limb (3)): the ONLY tutor
-- trace a teen account leaves — item ids · outcomes · metering
-- · timestamps. There is deliberately NO content column on it:
-- the absence is the retention posture, enforced here the same
-- way §2's minimum is enforced above.
--
-- ABSOLUTES carried in this schema:
--   * The age record is birth MONTH + YEAR — two small integers
--     on profiles. There is NO day column anywhere in the teen
--     model, and no column that could hold a phone, an address,
--     a school, or an identity document (§2's minimum, enforced
--     here by absence).
--   * Account KIND IS DERIVED, never stored (spec §1): no kind
--     column exists. The derivation reads profiles.birth_month/
--     birth_year + teen_notification_records.status at the
--     access layer; conversion at 18 is that read flipping, so
--     this schema needs no conversion job, flag, or trigger.
--   * The notification record proves the parent WAS TOLD, not
--     age: it holds the account id, the parent's email + the
--     teen's email as given at signup, the notice told, when,
--     and whether the telling landed (delivery_state +
--     delivery_error class). A failed telling is a ROW STATE,
--     not a missing row — the census reads it. It holds no age
--     datum of the teen's.
--   * Token SECRETS are never stored: the manage token exists
--     only as a SHA-256 hash.
--   * All three objects: RLS enabled, NO public policies — the
--     service-role seam (lib/teen-account.server.ts) is the only
--     path, matching the estate posture.
--   * There is NO pending state and NO pending sweep: signup is
--     the activation. Closed/revoked notification rows are
--     retained on the DP-9 schedule (3 years from closure,
--     spec §4) as proof-of-notification, then deleted by the
--     sweep discipline. No trigger deletes here: retention is a
--     notice-stated policy, and policy belongs to the notice.

-- ── 1. The age record (spec §2 — on the profile) ─────────────────

alter table public.profiles
  add column if not exists birth_month smallint,
  add column if not exists birth_year smallint;

-- Both-or-neither, and a real month when present. (Guarded so a
-- re-read of this file's DDL stays honest; migrations run once.)
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_birth_pair_check'
  ) then
    alter table public.profiles
      add constraint profiles_birth_pair_check
      check ((birth_month is null) = (birth_year is null));
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_birth_month_check'
  ) then
    alter table public.profiles
      add constraint profiles_birth_month_check
      check (birth_month is null or birth_month between 1 and 12);
  end if;
end $$;

-- ── 2. The parent's notification record (spec §3, recalibrated) ──

create table if not exists public.teen_notification_records (
  notification_id text primary key,
  -- The teen account's user id. The account deletion cascade
  -- takes its LIVE record with it; closed records are kept on
  -- the retention schedule by the sweep, not by this cascade —
  -- see the retention note above (the seam deletes the account
  -- only after the record's closure is stamped).
  account_id uuid not null references public.profiles (id) on delete cascade,
  -- The parent's email — the notification's address, held under
  -- the adult privacy terms.
  parent_email text not null,
  -- The teen account's email, as given at signup (the record's
  -- second address: revocation is told to both).
  teen_email text not null,
  notice_version text not null,
  notice_hash text not null,
  scope text not null
    check (scope in ('teen-account-v1')),
  -- When the notification was attempted (the signup moment).
  notified_at timestamptz not null,
  -- Whether the telling landed. A failed delivery is recorded
  -- here (with delivery_error's CLASS below), never silently
  -- lost — QA §10 Amendment Note 4's named requirement.
  delivery_state text not null
    check (delivery_state in ('delivered', 'failed')),
  delivery_error text,
  status text not null
    check (status in ('notified', 'notice-failed', 'revoked', 'closed')),
  status_changed_at timestamptz not null,
  revocation_channel text
    check (revocation_channel in ('email-link', 'conversion', 'account-deletion', 'misrepresentation', 'self-confirmed-conversion')),
  -- ANNEX #12 limb (2) — the split closing: when a parent's
  -- closing act has suspended the account, the instant the
  -- deletion falls due (the recovery window's end); null when
  -- no closing is in flight.
  closing_due_at timestamptz,
  -- The live status held when the split closing began — what a
  -- cancellation inside the window restores.
  pre_closing_status text
    check (pre_closing_status in ('notified', 'notice-failed')),
  -- MECHANISM: record creation (server clock) — the signup moment.
  created_at timestamptz not null,
  -- MECHANISM: sha256 of the parent's manage credential, issued
  -- at signup and riding the notification; burned at closure.
  manage_token_hash text
);

create index if not exists teen_notification_records_account_idx
  on public.teen_notification_records (account_id);
create unique index if not exists teen_notification_records_manage_token_idx
  on public.teen_notification_records (manage_token_hash)
  where manage_token_hash is not null;
create index if not exists teen_notification_records_delivery_idx
  on public.teen_notification_records (delivery_state)
  where delivery_state = 'failed';

alter table public.teen_notification_records enable row level security;
-- No policies: service role only (estate posture).

-- ── 3. The purchase-block log (spec §5) ──────────────────────────
-- One row per blocked attempt: the account, the surface that
-- refused, the moment. Nothing else — no cart, no product, no
-- price. The log proves the fence was met; it is the audit
-- surface QA's §10(ii) reads.

create table if not exists public.teen_purchase_blocks (
  block_id text primary key,
  account_id uuid not null references public.profiles (id) on delete cascade,
  surface text not null,
  attempted_at timestamptz not null
);

create index if not exists teen_purchase_blocks_account_idx
  on public.teen_purchase_blocks (account_id);

alter table public.teen_purchase_blocks enable row level security;
-- No policies: service role only (estate posture).

-- ── 4. Action tokens (ANNEX #12 limb (1)) ────────────────────────
-- The parent-claim verification step, and the holder's
-- self-confirm (limb (7)), as rows: one token, one named scope,
-- one account, minutes to live, redeemable once. Only the
-- SHA-256 hash is stored — the plain value exists once, in the
-- email that delivers it. Possession of the manage link alone
-- authorizes NEITHER export NOR closing: those acts redeem a
-- row here first.

create table if not exists public.teen_action_tokens (
  token_id text primary key,
  notification_id text not null
    references public.teen_notification_records (notification_id) on delete cascade,
  account_id uuid not null references public.profiles (id) on delete cascade,
  scope text not null
    check (scope in ('export', 'close-account', 'self-confirm')),
  token_hash text not null,
  issued_at timestamptz not null,
  expires_at timestamptz not null,
  used_at timestamptz
);

create unique index if not exists teen_action_tokens_hash_idx
  on public.teen_action_tokens (token_hash);
create index if not exists teen_action_tokens_account_idx
  on public.teen_action_tokens (account_id);

alter table public.teen_action_tokens enable row level security;
-- No policies: service role only (estate posture).

-- ── 5. The incident record (ANNEX #12 limb (4)) ──────────────────
-- PLI's actual-knowledge protocol, persisted: the trigger is an
-- ENUM (a named source, never a narrative), the assessment is
-- counts in a jsonb of four named numbers, the vendor ledger is
-- a jsonb of enum states. There is NO free-text column on this
-- table — the record can evidence the run and can never hold
-- the child's content. Retained on the notification record's
-- schedule by the sweep, then deleted.

create table if not exists public.teen_incidents (
  incident_id text primary key,
  account_id uuid not null references public.profiles (id) on delete cascade,
  trigger text not null
    check (trigger in ('parent-report', 'holder-statement', 'support-contents', 'credible-signal')),
  basis text not null
    check (basis in ('under-13', 'misrepresentation')),
  status text not null
    check (status in ('open', 'closed')),
  opened_at timestamptz not null,
  collection_suspended_at timestamptz,
  restricted_at timestamptz,
  assessed_at timestamptz,
  assessment jsonb,
  deleted_at timestamptz,
  vendor_deletions jsonb not null default '[]'::jsonb,
  closed_at timestamptz,
  reentry_path text
    check (reentry_path in ('academy-device-only', 'fresh-truthful-signup'))
);

create index if not exists teen_incidents_account_idx
  on public.teen_incidents (account_id);
create index if not exists teen_incidents_open_idx
  on public.teen_incidents (status)
  where status = 'open';

alter table public.teen_incidents enable row level security;
-- No policies: service role only (estate posture).

-- ── 6. Review flags (ANNEX #12 limb (4), suspicion half) ─────────
-- Suspicion short of knowledge: a flag restricts new sensitive
-- actions and nothing else — the account stays live, nothing
-- deletes on a flag.

create table if not exists public.teen_review_flags (
  flag_id text primary key,
  account_id uuid not null references public.profiles (id) on delete cascade,
  trigger text not null
    check (trigger in ('parent-report', 'holder-statement', 'support-contents', 'credible-signal')),
  flagged_at timestamptz not null,
  state text not null
    check (state in ('open', 'cleared')),
  cleared_at timestamptz
);

create index if not exists teen_review_flags_account_idx
  on public.teen_review_flags (account_id);

alter table public.teen_review_flags enable row level security;
-- No policies: service role only (estate posture).

-- ── 7. The teen's deletion requests (ANNEX #12 limb (6)) ─────────
-- The teen's own request-deletion act, recorded: the fact, the
-- account, the moment, the state. The deletion itself runs the
-- estate's one path; this table never becomes a second deleter.

create table if not exists public.teen_deletion_requests (
  request_id text primary key,
  account_id uuid not null references public.profiles (id) on delete cascade,
  requested_at timestamptz not null,
  state text not null
    check (state in ('open', 'completed'))
);

create index if not exists teen_deletion_requests_account_idx
  on public.teen_deletion_requests (account_id);

alter table public.teen_deletion_requests enable row level security;
-- No policies: service role only (estate posture).

-- ── 8. Tutor progress (ANNEX #12 limb (3)) ───────────────────────
-- The ONLY tutor trace a teen account leaves: one row per turn
-- holding the conversation's ID (never its words), the cert
-- desk, the bank item the turn was anchored to, the surface
-- kind, the outcome class, the edition-ask fact, and — for 30
-- days, operations only — the metering trio the budget meter
-- reads. NO content column exists on this table, and none may
-- be added: raw teen tutor conversations are not retained by
-- default, and this schema is where that posture is enforced.

create table if not exists public.teen_tutor_progress (
  progress_id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  conversation_id text,
  cert_scope text,
  question_id text,
  kind text not null
    check (kind in ('chat', 'sitehelp', 'explain', 'plan', 'reeval')),
  outcome text not null,
  edition_ask_served boolean not null default false,
  input_tokens integer,
  output_tokens integer,
  cost_microcents integer,
  created_at timestamptz not null
);

create index if not exists teen_tutor_progress_user_idx
  on public.teen_tutor_progress (user_id, created_at);

alter table public.teen_tutor_progress enable row level security;
-- No policies: service role only (estate posture).
