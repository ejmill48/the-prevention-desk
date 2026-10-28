-- 0020_launch_list.sql
-- Launch-list capture from the public gate page (Eric's direction via the
-- Money chat, Oct 20, 2026; spec: files/Marketing Strategy - Pre-Launch List
-- and Launch - 2026-10-20.md §1).
--
-- Numbering: 0018 is taken by the Get Hired build (0018_get_hired.sql, in
-- that build tree, awaiting the sitting run order) and 0019 by
-- background_packet, so the next non-colliding number is 0020. The sitting
-- reconciles this file into its pre-deploy run list.
--
-- Applied to PRODUCTION (pxxcdevkijadvrewuqur) at build time, Oct 20, 2026 —
-- the gate page collects launch emails while the rest of the estate still
-- runs on the dev backend; this table lives in prod from day one so the
-- list never needs migrating.
--
-- Access model: RLS on. Anonymous role may INSERT only (no SELECT grant, no
-- read policy) — signups are write-only from the public internet. Reads are
-- service-role only (dashboard / Management API), which bypasses RLS.

create table if not exists public.launch_list (
  id            bigint generated always as identity primary key,
  email         text not null,
  cert_interest text,
  consented_at  timestamptz not null default now(),
  source        text not null default 'gate',
  created_at    timestamptz not null default now(),
  constraint launch_list_cert_interest_check check (
    cert_interest is null or cert_interest in (
      'Fire Inspector II',
      'Fire Inspector I',
      'EMT',
      'Firefighter I/II',
      'NFPA CFI',
      'Not sure yet'
    )
  )
);

-- One row per email address (endpoint lowercases before insert). Duplicates
-- are handled at the endpoint: a plain INSERT returns the unique-violation
-- (409) and the endpoint shows the success state anyway. (PostgREST's
-- resolution=ignore-duplicates is deliberately NOT used — its ON CONFLICT
-- path requires SELECT privilege for anon, which this table denies.)
create unique index if not exists launch_list_email_unique
  on public.launch_list (email);

alter table public.launch_list enable row level security;

-- Anonymous INSERT only. No SELECT/UPDATE/DELETE policy exists for anon or
-- authenticated, and no SELECT grant is given to anon, so public reads are
-- denied outright; service_role keeps full access for the weekly count.
drop policy if exists "launch_list anon insert" on public.launch_list;
create policy "launch_list anon insert"
  on public.launch_list
  for insert
  to anon
  with check (true);

grant insert on public.launch_list to anon;
grant select, insert, update, delete on public.launch_list to service_role;

-- Hardening applied at build time (same pass): Supabase default privileges
-- hand new public tables broad grants (incl. SELECT for anon). Strip them so
-- the write-only model holds at the privilege layer too, not only via RLS:
-- anon keeps INSERT and nothing else; authenticated gets nothing.
revoke select, update, delete on public.launch_list from anon;
revoke select, insert, update, delete on public.launch_list from authenticated;
