-- 0031 — Career interview recordings (AI Oral Board, practice door).
-- NAMED / STAGED, NOT APPLIED. Joins the post-sitting set; runs only in
-- its sitting, after 0026/0028 (and after 0029/0030). Additive-only.
-- Source of record: files/My Career - Oral Board Recordings - Design -
-- 2026-10-23.md §3.3 (the design named this migration 0030; 0030 was
-- taken by the PLUS rate locks on Oct 24, 2026, so the build stages
-- as 0031 — renumber recorded in the Oral Board Readiness Pack).
-- Build fires only on Eric's D-OB rulings (D-OB-1 above all).
--
-- AMENDED at the D-OB-1 merge (Oct 27, 2026; Audit Record SF-2): the
-- bucket insert below was added IN-MIGRATION on the 0028 pattern. As
-- first staged, this file deferred bucket creation to "the build's
-- storage step" — a step that existed nowhere in the build's
-- manifest — so applying 0031 alone would have left the first
-- production save with no bucket to write to. The amended sha is
-- recorded in files/Interview Practice (D-OB-1) - Merge Landing
-- Record - 2026-10-27.md. Still STAGED, NOT APPLIED.

-- The bucket, created here (private, NO storage policies — every
-- read/write is service-role mediated, the 0028 discipline).
insert into storage.buckets (id, name, public)
values ('career-recordings', 'career-recordings', false)
on conflict (id) do nothing;

-- One row per recording. Audio objects live in the separate private
-- bucket `career-recordings` at <user_id>/recordings/<recording_id>.<ext>
-- (bucket created by THIS migration above, no storage policies —
-- every read/write is service-role mediated, the 0028 discipline).
create table if not exists public.career_interview_recordings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null unique,
  created_at timestamptz not null default now(),

  -- provenance: 'practice' or 'game_run:<run id>' (the 0026
  -- discriminator pattern — a scored-run recording, if D-OB-4 ever
  -- rules one in, is this same table, never a second store)
  context text not null,
  run_id text,
  interview_id text,
  question_id text,
  question_prompt text, -- snapshot: the bank may grow; the view shows what was asked

  -- the take (content_type is the SNIFFED type, never the claimed one;
  -- duration_sec is client-reported and stored labeled as reported)
  content_type text not null,
  size_bytes bigint not null,
  duration_sec numeric,

  -- the words
  transcript_text text,
  transcript_source text check (transcript_source in ('on_device', 'cloud_opt_in', 'none')),
  transcript_state text check (transcript_state in ('corrected', 'declined', 'pending')),
  coaching_json jsonb,

  -- the gate: the consent text version this recording was made under.
  -- A recording under a retired version stays valid; NEW recordings
  -- require the current version.
  consent_version text not null
);

create index if not exists career_interview_recordings_user_idx
  on public.career_interview_recordings (user_id, created_at desc);

alter table public.career_interview_recordings enable row level security;

-- House pattern (0026/0028): owner-only SELECT, NO write policies —
-- all writes ride the service role through the server seam, identity
-- from the session, never from a payload.
drop policy if exists career_interview_recordings_owner_select
  on public.career_interview_recordings;
create policy career_interview_recordings_owner_select
  on public.career_interview_recordings
  for select
  using (auth.uid() = user_id);

-- The consent stamp store: the member's current-version consent,
-- checked before the record control exists (design §2/§8 battery 7).
-- (Staged default: if the build prefers a profile column, that is a
-- Phase A detail — the stamp's semantics do not change.)
create table if not exists public.career_recording_consents (
  user_id uuid primary key references auth.users (id) on delete cascade,
  consent_version text not null,
  consented_at timestamptz not null default now()
);

alter table public.career_recording_consents enable row level security;

drop policy if exists career_recording_consents_owner_select
  on public.career_recording_consents;
create policy career_recording_consents_owner_select
  on public.career_recording_consents
  for select
  using (auth.uid() = user_id);
