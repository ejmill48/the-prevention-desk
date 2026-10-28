-- The Prevention Desk — 0040: reviewer program surfaces (The First Seven)
-- STAGED Oct 26, 2026 — NOT APPLIED. Applies at the launch sitting,
-- after 0037 (reviewer-comp). The dev face is fully built and proven
-- (lib/reviewer.server.ts + /api/dev/reviewer + ReviewerSection);
-- this migration is the production half of the same surfaces.
--
-- What it does: adds the four reviewer-program tables keyed to the
-- comp profiles of 0037 —
--   * reviewer_consents: the SEPARATE written consent (§3 of the
--     proposal): attribution fields, the department opt-in, the
--     terms version, and the withdrawal stamp. Nothing prints before
--     a row exists here.
--   * reviewer_instruments: the day-0 / midpoint / exit instruments,
--     payloads as jsonb, one live row per (profile, kind).
--   * reviewer_reviews: the published reviews — body verbatim, the
--     attribution snapshot from the consent at publish time, the
--     disclosure line stored WITH the row (it is part of the
--     artifact's furniture, not a rendering choice), and the
--     withdrawal handling (remove / note).
--   * reviewer_notes: the standing bug channel — program log queue,
--     subject fixed at insert ('REVIEWER — bug / friction note').
--   * reviewer_reminders: the ONE reminder's shown stamp (F-1,
--     added Oct 26, 2026 while this migration is still staged —
--     Eric's seat ruling: build the reminder). One row per profile,
--     EVER: the primary key IS the once-only guarantee — the
--     production seam inserts the stamp at the firing serve and a
--     conflict means it already fired. No other reminder state
--     exists or may be added here.
--
-- Access: RLS enabled with deliberately NO policies (the
-- comp_profiles posture) — service role only, through the reviewer
-- surfaces' production seam.

create table public.reviewer_consents (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  seat            text not null,
  agreed_at       timestamptz not null default now(),
  terms_version   text not null,
  first_name      text not null,
  last_initial    text not null,
  track           text not null,
  exam_date       text not null,
  department_opt_in text,
  withdrawn_at    timestamptz
);

create table public.reviewer_instruments (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  seat            text not null,
  kind            text not null check (kind in ('day0', 'mid', 'exit')),
  payload         jsonb not null,
  submitted_at    timestamptz not null default now(),
  unique (user_id, kind)
);

create table public.reviewer_reviews (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete set null,
  seat            text not null,
  body            text not null,
  first_name      text not null,
  last_initial    text not null,
  track           text not null,
  exam_date       text not null,
  department      text,
  disclosure      text not null,
  published_at    timestamptz not null default now(),
  withdrawal_at   timestamptz,
  withdrawal_choice text check (withdrawal_choice in ('remove', 'note'))
);

create table public.reviewer_notes (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  seat            text not null,
  subject         text not null,
  surface         text not null default '',
  body            text not null,
  created_at      timestamptz not null default now(),
  state           text not null default 'queued' check (state in ('queued', 'answered', 'filed'))
);

create table public.reviewer_reminders (
  user_id         uuid primary key references public.profiles (id) on delete cascade,
  seat            text not null,
  shown_at        timestamptz not null default now()
);

alter table public.reviewer_consents enable row level security;
alter table public.reviewer_instruments enable row level security;
alter table public.reviewer_reviews enable row level security;
alter table public.reviewer_notes enable row level security;
alter table public.reviewer_reminders enable row level security;
