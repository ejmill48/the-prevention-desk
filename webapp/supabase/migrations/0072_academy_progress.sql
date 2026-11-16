-- 0072_academy_progress.sql
-- Academy progress record — the HazMat Technician Academy's completion
-- store (design of record: files/Academy Seating Machinery -
-- DESIGN-AHEAD RECORD (App) - 2026-11-12.md, §4.3; blocker record:
-- files/HazMat Technician Academy - SEATING BUILD RECORD (App) -
-- 2026-11-12.md, §4).
--
-- WHY THIS TABLE EXISTS: the Academy is a chain — module N+1 opens
-- behind module N's completion, and completion RECORDS (the modules'
-- own exit limb; "academy completion is a training record, never a
-- credential"). The seat's D2 ruling first chose the derived form;
-- the build's D2 proof showed derived storage cannot carry the
-- record (attempts rejects an "academy" mode at its check · attempts
-- carries no module-id or bank-pin column · no existing production
-- store accepts the lesson-completion row for the check-less
-- modules). Eric ruled FORM (a) — this dedicated table in §4.3's
-- shape — AND APPLY IT (Nov 12, 2026, 08:37 PST, via the seat,
-- widget tap on the named ask). Application record: files/Academy
-- Progress Table - MIGRATION APPLICATION RECORD (App) -
-- 2026-11-12.md — migration state is proven by that record's live
-- read-back from the service, never by this header.
--
-- SHAPE (§4.3, verbatim in substance): one row per
-- (member · academy · module):
--   * user_id      — the LEARNER (auth.users, cascade on delete, the
--                    0016 procedure_progress precedent).
--   * academy      — the academy id (e.g. 'hazmat-technician').
--   * module_id    — the MODULE ID (the design's authored module id).
--   * completed_at — when the completion landed.
--   * score / band — the check's outcome where a check exists.
--   * lesson_only  — the lesson-only mark (T-9 / T-11 complete on
--                    the lesson alone, D3; no check is invented).
--   * bank_pin     — the BANK PIN the check graded against (the
--                    bank's pin at the graded attempt; NULL only
--                    where no check graded).
-- The three bindings Division's content requirement names —
-- module id · bank pin · learner — are columns of this table.
--
-- Writes are idempotent: a re-attempt updates the row's outcome,
-- never duplicates the completion (the primary key is the row's
-- identity). Writes ride the service role only: the grade route's
-- "academy" mode on a qualifying attempt (D1), and the lesson-only
-- act for check-less modules (D3). Reads are server-side only (the
-- module shells' unlock state, the desk door table's row states,
-- the exit room).
--
-- Posture (the 0060/0070/0071 pattern): RLS ENABLED with NO
-- policies — service-role access only, exactly as §4.3 specifies
-- ("read and written server-side only").

begin;

create table if not exists public.academy_progress (
  user_id      uuid not null references auth.users (id) on delete cascade,
  academy      text not null,
  module_id    text not null,
  completed_at timestamptz not null default now(),
  score        int,
  band         text,
  lesson_only  boolean not null default false,
  bank_pin     text,
  primary key (user_id, academy, module_id)
);

comment on table public.academy_progress is
  'Academy completion record (§4.3 of the Academy design of record): one row per (member · academy · module). completed_at = when completion landed; score + band = the check outcome where a check exists; lesson_only = the D3 lesson-only mark for check-less modules; bank_pin = the bank pin the check graded against. Bindings: module_id · bank_pin · user_id (the learner). Writes idempotent on the primary key, service role only; reads server-side only. RLS enabled, no policies.';
comment on column public.academy_progress.module_id is
  'The design''s authored module id (e.g. the Technician modules T-1…T-12).';
comment on column public.academy_progress.bank_pin is
  'The pin of the bank the module''s check graded against at the graded attempt. NULL only on lesson-only rows, where no check graded.';
comment on column public.academy_progress.lesson_only is
  'TRUE when the module completed on the lesson alone (D3 — the check-less modules T-9 / T-11). score and band are NULL on those rows.';

alter table public.academy_progress enable row level security;
-- No policies: service-role only.

commit;
