-- 0074_member_baselines.sql
-- Member baselines — the Intro units' Stage 1 baseline answers,
-- following the member (Baseline Pair build, Nov 14, 2026).
--
-- The seat's ruling (Nov 14, 2026, on QA's fork): "the baseline
-- follows the member." Until this migration the Stage 1 baseline
-- record was device-local by explicit design (localStorage
-- pd_introN_v1 in each Intro unit) — sound on the device that took
-- Stage 1, empty on every other device the member signs in on.
-- The record's home is now the member's account; the device copy
-- remains the anonymous fallback and the mirror that carries a
-- device's answers up on the first signed-in read (the
-- Exam-Edition Tab's carry-up discipline, migration 0011).
--
-- Shape: profiles.baselines is a jsonb map of unit slug -> the
-- member's Stage 1 answers in authored order, e.g.
-- {"intro-1": ["...", "...", "...", "..."]}. NULLABLE IN EFFECT:
-- the column defaults to the empty map and an absent unit means
-- no baseline stands for that unit yet — no row ever needs
-- backfilling, and pre-0074 profiles read as all-unset. The app
-- layer (lib/memberdata.ts BASELINE_UNIT_COUNTS) is the strict
-- fence for which units may carry a baseline and how many answers
-- each holds: intro-1..intro-4 carry four, intro-5 carries three
-- (the units' STAGE1_BASELINE_QUESTIONS counts of record).
--
-- Writes ride the house seams only: /api/member/baselines through
-- lib/memberdata.server.ts (service role in production, RLS stays
-- enabled with the 0001 own-row policies untouched — the column
-- adds no new policy surface). Identity comes only from the
-- server access seam; a payload can never name another member.
-- The answers are the member's own words, PRIVATE row data under
-- ED-10 separation: no entitlement gate, Bridge, or department
-- code reads them.
--
-- Deletion: the column lives on profiles, whose row already
-- cascades from auth.users (0001) and is purged by the
-- account-deletion path — a deleted account takes its baselines
-- with it, no extra cascade needed.

begin;

alter table public.profiles
  add column if not exists baselines jsonb not null default '{}'::jsonb;

commit;
