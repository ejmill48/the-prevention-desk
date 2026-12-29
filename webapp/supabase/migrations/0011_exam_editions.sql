-- 0011_exam_editions.sql
-- Declared exam edition per cert (Exam-Edition Tab build, Oct 19, 2026).
--
-- Eric's ruling (Oct 19, 2026): "Add a tab to them. 2021 edition and
-- 2024 edition for what they are studying for." On the FI-I desk the
-- member declares which Exam 66 code year they are studying for; the
-- declaration persists on the member profile and drives the edition
-- naming on every FI-I surface (ET-3, ICC 2024 Exam Transition
-- protocol: surfaces name their edition; we teach to the exam the
-- candidate will actually sit). The declared split is also the
-- booking-split instrument the Keeper digest reports — the 2024
-- variant bank's build trigger is >=15% declared-2024 in a month.
--
-- Shape: profiles.exam_editions is a jsonb map of cert slug -> code
-- year ("2021" | "2024"), e.g. {"fi1": "2024"}. NULLABLE IN EFFECT:
-- the column defaults to the empty map and an unset cert means the
-- 2021 posture (the desk exactly as it stands) — no row ever needs
-- backfilling, and pre-0011 profiles read as all-2021. The app layer
-- (lib/memberdata.ts EDITIONS_BY_CERT) is the strict fence for which
-- certs may carry an edition at all: today FI-I alone, the only desk
-- with two VERIFIED live exam editions (FI-II's 2024 listing is
-- unverified — ET-1 owns it; no other desk gets a tab).
--
-- Writes ride the house seams only: /api/member/editions through
-- lib/memberdata.server.ts (service role in production, RLS stays
-- enabled with the 0001 own-row policies untouched — the column adds
-- no new policy surface), plus the signup-metadata coercion in
-- handle_new_user below (the 0003 B4 pattern: a visitor's local
-- edition pick rides signup metadata so it lands on the profile even
-- when email confirmation leaves no session to write with).
--
-- Deletion: the column lives on profiles, whose row already cascades
-- from auth.users (0001) and is purged by the account-deletion path —
-- a deleted account takes its declared editions with it, no extra
-- cascade needed.
--
-- SITTING: rehearsed on the DEV project only. Production run order:
-- 0007 -> 0008 -> 0009 -> 0010 -> 0011 (0011 joins AFTER 0010; noted
-- in files/Launch Sitting Checklist.md).

begin;

alter table public.profiles
  add column if not exists exam_editions jsonb not null default '{}'::jsonb;

comment on column public.profiles.exam_editions is
  'Member-declared exam edition per cert slug ({"fi1": "2024"}). Unset = 2021 posture. Written via /api/member/editions + the signup trigger only; read by the Edition Tab and the Keeper digest split.';

-- handle_new_user, extended from 0003: same display_name / target_certs
-- behavior, plus a defensive exam_editions coercion — only known cert
-- slugs with a "2021"/"2024" value survive; anything else in metadata
-- is dropped, never stored. On the (practically unreachable) id
-- conflict, editions fill ONLY when the stored map is still empty:
-- a member's later tab change is never clobbered by stale metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_certs text[];
  v_editions jsonb := '{}'::jsonb;
begin
  if jsonb_typeof(new.raw_user_meta_data -> 'target_certs') = 'array' then
    select array_agg(x)
      into v_certs
      from jsonb_array_elements_text(new.raw_user_meta_data -> 'target_certs') as x
     where x in ('fi1', 'fi2', 'cfi', 'ff1', 'ff2', 'emt');
  end if;

  if jsonb_typeof(new.raw_user_meta_data -> 'exam_editions') = 'object' then
    select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
      into v_editions
      from jsonb_each(new.raw_user_meta_data -> 'exam_editions') as e
     where e.key in ('fi1', 'fi2', 'cfi', 'ff1', 'ff2', 'emt')
       and e.value #>> '{}' in ('2021', '2024');
  end if;

  insert into public.profiles (id, email, display_name, target_certs, exam_editions)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    coalesce(v_certs, '{}'),
    v_editions
  )
  on conflict (id) do update
    set display_name = excluded.display_name,
        target_certs = excluded.target_certs,
        exam_editions = case
          when public.profiles.exam_editions = '{}'::jsonb
            then excluded.exam_editions
          else public.profiles.exam_editions
        end,
        updated_at = now();
  return new;
end;
$$;

commit;
