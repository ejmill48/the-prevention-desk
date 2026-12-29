-- 0017_career_tools.sql
-- Career Path Deep Build (Oct 19, 2026) — the member-private career
-- tools behind My Career's Resume Builder + Practice Application doors
-- (design: profile-enrichment exploration E4 vault privacy / E5 resume
-- review / Eric's practice-application ladder, Oct 19, 2026).
--
-- Three tables, all member-private career content:
--
--   * career_resumes — ONE row per member: the guided outline + pasted
--     draft + E5(c) self-check state, as a single jsonb document. This
--     is the "turn it in" store: the member's own document, in their
--     own account space, read back only by them (and by the E5(b) review
--     at their explicit per-review request).
--   * career_resume_reviews — the saved E5(b) review outputs (findings
--     jsonb). Findings are validated server-side before storage: every
--     content finding quotes the member's own text verbatim, and any
--     hiring-prediction language is dropped before it can land here.
--   * career_practice_applications — submitted PRACTICE applications
--     with the deterministic rubric's verdict (band + corrections).
--     The band is set only by lib/career.ts's judge — never by AI.
--
-- Access posture (house pattern, 0009/0016 lineage): RLS ENABLED with
-- owner-only SELECT policies ONLY. There are deliberately NO insert,
-- update, or delete policies: a signed-in member can read their own
-- rows, but can NEVER write through PostgREST. Every write rides the
-- service role through lib/career.server.ts, which takes the caller's
-- identity from the server access seam (lib/entitlements.server.ts),
-- never from the request payload.
--
-- Privacy law for these tables: resume/application content is the
-- member's private career material. It is never shared, never shown to
-- another user, never read by any entitlement gate (ED-10 separation),
-- and never logged. Export includes it (the member's own data, TDOC-9
-- pattern); account deletion removes it via the cascades below.
--
-- SITTING: NOT RUN anywhere as of this writing (Career Path Deep Build,
-- Oct 19, 2026 — file only). Rehearsal on the DEV project
-- (imautqjkwvabsmsvovqa) is PENDING. Production
-- (pxxcdevkijadvrewuqur) runs at the sitting. Run order: after 0016.
-- Until it runs, production reads/writes fail soft in
-- lib/career.server.ts (reads degrade to the honest empty state;
-- writes report failure — fail-closed by construction).

begin;

create table if not exists public.career_resumes (
  user_id    uuid not null references auth.users (id) on delete cascade,
  doc        jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id)
);

comment on table public.career_resumes is
  'Career tools: one row per member — the guided resume outline + pasted draft + E5(c) self-check state as one jsonb document. Member-private: never shared, never entitlement-read, never logged. RLS: owner SELECT only — all writes ride the service role via lib/career.server.ts.';

create table if not exists public.career_resume_reviews (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  provider   text not null,
  source     text not null constraint career_resume_reviews_source_check
               check (source in ('draft', 'outline')),
  findings   jsonb not null,
  dropped    int not null default 0
               constraint career_resume_reviews_dropped_nonneg check (dropped >= 0),
  created_at timestamptz not null default now()
);

comment on table public.career_resume_reviews is
  'Career tools: saved E5(b) resume-review outputs. Findings were validated server-side (verbatim-quote rule + banned-outcome-language drop) before storage; dropped counts rejected findings — their text is never stored. RLS: owner SELECT only.';

create index if not exists career_resume_reviews_user_created_idx
  on public.career_resume_reviews (user_id, created_at desc);

create table if not exists public.career_practice_applications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  answers    jsonb not null,
  band       text not null constraint career_practice_applications_band_check
               check (band in ('missed', 'waitlist', 'interview')),
  verdict    jsonb not null,
  created_at timestamptz not null default now()
);

comment on table public.career_practice_applications is
  'Career tools: submitted PRACTICE applications and the deterministic rubric verdict (lib/career.ts). The band is practice feedback on the practice artifact — never a prediction about a real process. RLS: owner SELECT only.';

create index if not exists career_practice_applications_user_created_idx
  on public.career_practice_applications (user_id, created_at desc);

alter table public.career_resumes enable row level security;
alter table public.career_resume_reviews enable row level security;
alter table public.career_practice_applications enable row level security;

-- SELECT-own ONLY on all three. No insert/update/delete policies exist
-- on purpose: PostgREST writes by a signed-in user are denied outright,
-- so career content can only change through the service role in
-- lib/career.server.ts.
drop policy if exists career_resumes_select_own on public.career_resumes;
create policy career_resumes_select_own on public.career_resumes
  for select using (auth.uid() = user_id);

drop policy if exists career_resume_reviews_select_own on public.career_resume_reviews;
create policy career_resume_reviews_select_own on public.career_resume_reviews
  for select using (auth.uid() = user_id);

drop policy if exists career_practice_applications_select_own on public.career_practice_applications;
create policy career_practice_applications_select_own on public.career_practice_applications
  for select using (auth.uid() = user_id);

commit;
