-- The Prevention Desk — 0003: attempt persistence + profile completion
-- Profiles & Library fix round (Oct 17, 2026). ADDITIVE ONLY — 0001/0002
-- are untouched. Apply after 0002 at the launch sitting.
--
-- 1) attempts.mode: 0001's check ('sprint','sim','mini','game','drill')
--    predates the webapp's grade modes and rejects two of the three —
--    /api/grade grades 'sample' | 'system' | 'sim' (AI Tutor Build Spec
--    Step 0 flagged this mismatch). Widen the check to the union so graded
--    runs can persist without dropping the modes the app engines use.
-- 2) profiles.exam_date: the member's next exam date (launch addition #1's
--    foundation — profile countdown + tutor pacing context).
-- 3) handle_new_user(): write display_name + target_certs from the signup
--    metadata (auth user_metadata) at trigger time. The B4 fix: when the
--    project requires email confirmation, signUp returns NO session, so
--    the client's follow-up profiles.update is denied by RLS and used to
--    fail silently. Writing from metadata in the trigger makes the row
--    correct the moment it exists, session or not.

alter table public.attempts drop constraint if exists attempts_mode_check;
alter table public.attempts add constraint attempts_mode_check
  check (mode in ('sample', 'system', 'sim', 'sprint', 'mini', 'game', 'drill'));

alter table public.profiles add column if not exists exam_date date;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  meta_certs text[] := '{}';
  raw_certs jsonb := new.raw_user_meta_data -> 'target_certs';
  elem text;
begin
  -- user_metadata is client-supplied JSON: coerce defensively to a text[]
  -- of strings; anything malformed degrades to "no targets yet" rather
  -- than failing the signup.
  if raw_certs is not null and jsonb_typeof(raw_certs) = 'array' then
    for elem in select jsonb_array_elements_text(raw_certs) loop
      meta_certs := array_append(meta_certs, elem);
    end loop;
  end if;
  insert into public.profiles (id, email, display_name, target_certs)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    meta_certs
  );
  return new;
end $$;
