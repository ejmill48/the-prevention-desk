-- The Prevention Desk — 0028: professional-record files (Profile
-- Enrichment Exploration, 2026-10-18; Package 5, Phase P3 "Ingestion").
-- ADDITIVE ONLY — 0001–0027 are untouched.
--
-- NAMED / STAGED, NOT APPLIED to production. Post-sitting set: runs
-- after 0025 (and after the sitting set through 0024), in a later
-- sitting, when the Professional Record P3 wave is released. Until
-- it applies, production reads degrade empty and writes report
-- failure in lib/member-files.server.ts (the house failure posture)
-- — no surface claims an upload the store didn't keep.
--
-- This is the Desk's FIRST file-ingestion surface. What it adds:
--
-- 1) A PRIVATE storage bucket, `member-files`. Objects live under
--    per-user paths (<user_id>/photo.<ext>, <user_id>/docs/<id>.<ext>).
--    The bucket is NOT public and carries NO storage policies for
--    anon/authenticated roles: every read and write is mediated by
--    the /api/member routes through the service role, after the
--    caller's identity is resolved by the server access seam — the
--    member_dates posture (RLS on, no policies), applied to storage.
--    There is no public profile, no member directory, and no share
--    link anywhere in this design; a member's photo and papers are
--    visible to that member alone.
--
-- 2) public.member_files — one metadata row per stored object:
--    kind ('photo' | 'resume' | 'cover-letter' | 'certificate-copy'
--    | 'other'), the E7(b) document kinds riding the E4 vault.
--    'photo' is E1 (at most one per member; replace-in-place).
--    The row records the STORED object (post re-encode for photos:
--    content type + byte size describe what the Desk holds, never
--    the member's original upload). File bytes are NEVER parsed,
--    extracted, or read by any product system in v1 — the vault
--    holds the member's papers; it does not read them.
--
-- Deletion: member_files.user_id cascades from auth.users, so the
-- metadata rows go with the account delete. STORAGE OBJECTS DO NOT
-- CASCADE — lib/account.server.ts removes the member's objects
-- explicitly, from the bucket listing, BEFORE the auth delete, and
-- the deletion battery proves the removal from the listing itself
-- (the V-2 lesson: evidence off the stored state, never off
-- response counters).
--
-- Export: the member's own by-request export gains these files via
-- an asset manifest (lib/member-files.server.ts
-- listMemberFilesForExport — file name, kind, size, and a
-- time-boxed signed URL per file), per the exploration §8. The
-- profile photo is NEVER part of the exported resume document —
-- the resume export reads only the member-built resume doc, and no
-- code path joins the photo to it.

begin;

insert into storage.buckets (id, name, public)
values ('member-files', 'member-files', false)
on conflict (id) do nothing;

create table if not exists public.member_files (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  kind          text not null check (kind in (
    'photo', 'resume', 'cover-letter', 'certificate-copy', 'other'
  )),
  storage_path  text not null unique,
  content_type  text not null,
  size_bytes    integer not null,
  original_name text,
  created_at    timestamptz not null default now()
);

alter table public.member_files enable row level security;

create index if not exists member_files_user_idx
  on public.member_files (user_id);

comment on table public.member_files is
  'Professional-record files (E1 photo + E4 vault + E7(b) kinds): metadata for objects in the private member-files bucket. Service-role only (RLS on, no policies); bytes never parsed in v1; objects deleted explicitly from the bucket listing on account deletion (storage does not cascade); joins the member''s own by-request export as an asset manifest.';

commit;
