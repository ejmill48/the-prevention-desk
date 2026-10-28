-- 0034_launch_list_cert_interest_widen.sql
-- Defect cure for the F-3 half-landing (found Oct 25, 2026, by the
-- coordinator's exercised-signup verification of MD11, reproduced 3x):
-- migration 0020's launch_list_cert_interest_check allows NULL or exactly
-- the original six interest values. MD11 widened the gate route's
-- CERT_OPTIONS to eight (adding 'HazMat' and 'Crew / department'), so the
-- route now OFFERS values the database REJECTS — those signups fail the
-- store (303 -> ?le=2) instead of joining the list. Before MD11 they
-- stored with interest NULL (joined, interest lost); the widened route
-- turned a data-loss bug into a signup failure.
--
-- This migration widens ONLY the check constraint to the route's exact
-- eight-value set. No data is read, changed, or deleted; existing rows
-- (all six-value or NULL) remain valid under the widened constraint.
--
-- APPLIED to PRODUCTION (pxxcdevkijadvrewuqur) Oct 25, 2026, under the
-- seat's order ("Apply the widening migration now"), via the Supabase
-- Management API query endpoint (the custom.supabase helper's query
-- subcommand, added for this application). Before-state read first-hand:
-- the constraint carried exactly the six original values. The apply ran
-- once (rc 0); the after-state read shows all eight values, the route's
-- exact set. Remaining close-out: the coordinator's exercised-signup leg
-- (HazMat + Crew / department + one control POST, each ?l=1 and read
-- back from the store with its interest stored) closes F-3 in the MD11
-- and MD12 deploy records.

alter table public.launch_list
  drop constraint if exists launch_list_cert_interest_check;

alter table public.launch_list
  add constraint launch_list_cert_interest_check check (
    cert_interest is null or cert_interest in (
      'Fire Inspector II',
      'Fire Inspector I',
      'EMT',
      'Firefighter I/II',
      'NFPA CFI',
      'HazMat',
      'Crew / department',
      'Not sure yet'
    )
  );
