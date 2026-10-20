-- 0015_sprint_interest.sql
-- Sprint Challenge waitlist records (P5 cure for L6A-F-08, Oct 19, 2026).
--
-- "Join the Sprint waitlist" used to route to a generic signup that
-- recorded nothing. The ruled Sprint design (Catalog Roadmap SS4.7;
-- FI-II Desk Managers charter) is a waitlist that forms a cohort at 10
-- seats with manual fulfillment — so joining must RECORD interest:
--
--   * Signup captures the member's interests as one comma-joined
--     string in auth user metadata (`interest`); checking the Sprint
--     box adds the token `sprint-waitlist`. Before this migration the
--     handle_new_user trigger ignored the key, so the interest lived
--     only in auth metadata. This migration lands it on the profile.
--   * profiles.interest      — the member's recorded interest string
--     (the demand-capture record; the HazMat desk tokens ride it too).
--   * profiles.sprint_interest — the waitlist flag proper: true when
--     the interest string carries the `sprint-waitlist` token. The
--     member API (/api/member/sprint-interest, lib/memberdata.server.ts)
--     reads and raises it for signed-in members joining from Products.
--
-- Writes ride the house seams only: the signup trigger below (the 0003
-- B4 pattern — the record lands even when email confirmation leaves no
-- session to write with) and the service-role member API. RLS stays
-- enabled with the 0001 own-row policies untouched; the columns add no
-- new policy surface.
--
-- Deletion: the columns live on profiles, whose row already cascades
-- from auth.users (0001) and is purged by the account-deletion path —
-- a deleted account takes its waitlist record with it.
--
-- SITTING: NOT RUN anywhere as of this writing (written in the P5 pass,
-- Oct 19, 2026 — file only, per instructions). Run order: after 0014.
-- Until it runs, signup still captures the token in auth metadata and
-- hasSprintInterest() reads fall back to that string only in dev mode;
-- production profile writes of sprint_interest need this migration.

begin;

alter table public.profiles
  add column if not exists interest text,
  add column if not exists sprint_interest boolean not null default false;

comment on column public.profiles.interest is
  'Member-recorded interests, comma-joined tokens from signup metadata (e.g. hazmat-awareness, sprint-waitlist). NULL = nothing recorded. Written via the signup trigger + /api/member/sprint-interest only.';
comment on column public.profiles.sprint_interest is
  'Sprint Challenge waitlist flag: true when the member has recorded Sprint interest (signup token or the Products waitlist button). Cohort forms at 10 seats; fulfillment is manual (team-run).';

-- handle_new_user, extended from 0011: same display_name / target_certs
-- / exam_editions behavior, plus the interest coercion — the metadata
-- value is kept only when it is a string, trimmed and length-capped;
-- sprint_interest is derived from the sprint-waitlist token inside it.
-- On the (practically unreachable) id conflict, interest fills ONLY
-- when the stored value is still empty, and sprint_interest can only
-- ever be raised, never lowered, by stale metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_certs text[];
  v_editions jsonb := '{}'::jsonb;
  v_interest text := null;
  v_sprint boolean := false;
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

  if jsonb_typeof(new.raw_user_meta_data -> 'interest') = 'string' then
    v_interest := nullif(left(btrim(new.raw_user_meta_data ->> 'interest'), 500), '');
  end if;
  v_sprint := v_interest is not null
    and (',' || replace(v_interest, ' ', '') || ',') like '%,sprint-waitlist,%';

  insert into public.profiles (id, email, display_name, target_certs, exam_editions, interest, sprint_interest)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    coalesce(v_certs, '{}'),
    v_editions,
    v_interest,
    v_sprint
  )
  on conflict (id) do update
    set display_name = excluded.display_name,
        target_certs = excluded.target_certs,
        exam_editions = case
          when public.profiles.exam_editions = '{}'::jsonb
            then excluded.exam_editions
          else public.profiles.exam_editions
        end,
        interest = case
          when public.profiles.interest is null or public.profiles.interest = ''
            then excluded.interest
          else public.profiles.interest
        end,
        sprint_interest = public.profiles.sprint_interest or excluded.sprint_interest,
        updated_at = now();
  return new;
end;
$$;

commit;
