-- 0052_bureau_stage3.sql — Bureau Console Stage 3 (STAGED, unapplied).
-- Stage 3: cohort assignment + the Class Pass cohort variant + the
-- C-II-2 ingestion/slotting home's Stage 3 shapes + the C-III-3
-- drill-session machinery. Applied only by a seat-authorized
-- sitting, in numeric order after 0051.
--
-- Carried law:
--  · F-A (packet §7, fork open at build): ACTS, NO COHORT ENTITY —
--    this migration deliberately contains NO cohort table and NO
--    group table. A cohort is an order's seat set (0042's tables);
--    formation is acts over bureau_stations / bureau_crews /
--    bureau_seats placement; groups are specs evaluated at
--    assignment time in lib/bureau.ts (evaluateGroup), never
--    stored. If the seat rules an entity into existence, it lands
--    in a later migration, not by amending this one silently.
--  · Class Pass (S0-2 §2.6 · S0-3): the class list is NOT seats —
--    bureau_class_entries carries no title, no consent columns, no
--    placement, no progress fields (none exist for Class Pass).
--    The instructor of record rides the class_list_imported roster
--    event's detail (append-only record), not a column here; the
--    instructor grant is 0042's bureau_officer_grants with role
--    class_pass_instructor, expiring via the officer_expired event.
--  · F-B: the drill-session object + attendance are built now;
--    completions are captured against the session in the
--    department's own record-keeping form (who · what content ·
--    when). The completion record's final SHAPE waits on C-I-1's
--    unfiled data-model design; these rows are keyed
--    (org · session · seat) so Stage 4's C-I-2 landing lifts them
--    verbatim. Nothing past that seam is in this migration.
--  · R-2 / Branch B: deliberately NO signoff, evaluator, score,
--    grade, or judgment column or table anywhere — the Desk
--    records the department's acts; it never signs.
--  · R-3: deliberately NO plan or assignment-machinery column
--    anywhere — Stage 3's group assignment assigns SEATS to
--    groups; assignable plans are Stage 6 (post-v1). No Stage 3
--    write path sets bureau_seats.plan_label.
--  · R-7: NO materialized cohort-aggregate table — aggregates
--    (formation counts · session counts) are computed at read
--    time, never stored.
--  · D-9: NO credit field of any kind, anywhere (Crew→Bureau
--    credit is NO PROMISE — designed out, not merely unbuilt).
--  · NO consent-table DDL: the F-1 flip (FIELD_LIST_VERSION) is
--    Stage 4's and is not pre-staged here; the consent tables are
--    untouched by this migration.
--  · bureau_roster_events.event_type carries NO check constraint
--    (0047) — Stage 3's event types need no constraint surgery.
-- RLS: enabled with ZERO policies on every new table, matching
-- 0042/0047 — access is service-role seam + code discipline only.

-- ── 1. Class Pass entries (S0-2 §2.6) ────────────────────────────

create table if not exists public.bureau_class_entries (
  id text primary key,
  org_id text not null references public.bureau_orgs (id) on delete cascade,
  order_ref text not null references public.bureau_orders (order_ref),
  member_name text not null,
  member_email text not null,
  -- Redemption is the entry's only lifecycle fact, recorded by the
  -- redeeming member's own act. SET NULL on account deletion: the
  -- entry is cohort history and survives anonymized (the seats
  -- rule). Redemption mints no entitlement row from this table —
  -- §F's arithmetic keys admin rows to activated seats only.
  redeemed_by_user_id uuid references public.profiles (id) on delete set null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_ref, member_email)
);

create index if not exists bureau_class_entries_org_idx on public.bureau_class_entries (org_id);
create index if not exists bureau_class_entries_order_idx on public.bureau_class_entries (order_ref);

alter table public.bureau_class_entries enable row level security;

-- ── 2. Drill sessions (C-III-3 machinery) ────────────────────────
-- Content is REFERENCED (content_family + content_ref name an item
-- in the content lane's families), never authored here. The group
-- spec is stored AS EVALUATED AT OPEN for the record; the session's
-- roster itself freezes onto bureau_session_attendance at open.

create table if not exists public.bureau_sessions (
  id text primary key,
  org_id text not null references public.bureau_orgs (id) on delete cascade,
  order_ref text references public.bureau_orders (order_ref),
  station_id text references public.bureau_stations (id),
  crew_id text references public.bureau_crews (id),
  scheduled_for date not null,
  content_family text not null,
  content_ref text not null,
  group_spec jsonb not null default '{}'::jsonb,
  status text not null check (status in ('open', 'closed')),
  opened_by text not null,
  opened_at timestamptz not null,
  closed_by text,
  closed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists bureau_sessions_org_idx on public.bureau_sessions (org_id);

alter table public.bureau_sessions enable row level security;

-- ── 3. Session attendance ────────────────────────────────────────
-- present is NULL until the night is recorded; an unrecorded roster
-- is what blocks close (a session closes with a complete record or
-- not at all — enforced in lib/bureau.server.ts, stated here so
-- the schema reader sees the rule where the data lives).

create table if not exists public.bureau_session_attendance (
  id text primary key,
  session_id text not null references public.bureau_sessions (id) on delete cascade,
  org_id text not null references public.bureau_orgs (id) on delete cascade,
  seat_id text not null references public.bureau_seats (id),
  present boolean,
  recorded_by text,
  recorded_at timestamptz,
  created_at timestamptz not null default now(),
  unique (session_id, seat_id)
);

create index if not exists bureau_session_attendance_session_idx
  on public.bureau_session_attendance (session_id);

alter table public.bureau_session_attendance enable row level security;

-- ── 4. Session completions (F-B's captured form) ─────────────────
-- The department's own record-keeping: who completed what content,
-- when, recorded by whom. NO evaluator / signoff / score column
-- exists by design (R-2); the C-I-2 ledger landing (Stage 4) keys
-- on (org_id · session_id · seat_id).

create table if not exists public.bureau_session_completions (
  id text primary key,
  session_id text not null references public.bureau_sessions (id) on delete cascade,
  org_id text not null references public.bureau_orgs (id) on delete cascade,
  seat_id text not null references public.bureau_seats (id),
  content_ref text not null,
  recorded_by text not null,
  recorded_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (session_id, seat_id)
);

create index if not exists bureau_session_completions_session_idx
  on public.bureau_session_completions (session_id);

alter table public.bureau_session_completions enable row level security;
