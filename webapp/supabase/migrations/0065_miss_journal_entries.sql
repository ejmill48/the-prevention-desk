-- 0065 — Miss journal entries (the member miss journal's store).
--
-- STAGED Nov 4, 2026 — NOT APPLIED. Like 0063/0064 ahead of it,
-- this migration applies at the Launch Sitting with the staged
-- set, under the sitting's own read-back discipline (migration
-- state is proven by live read-back, never by file headers).
-- Numbered 0065: 0063 is the corrections intake's store, 0064
-- its blocker column; this is the next slot.
--
-- The record of record: Hour 111 RULED WHOLE (Eric, Nov 3,
-- 2026) + the build spec (files/Miss Journal - Build Spec
-- (P2 GAP a) - 2026-11-03.md) + Eric's ruled cause list (Nov 4,
-- 2026 — the six as-is). The seam is lib/miss-journal.server.ts
-- over the vocabulary in lib/miss-journal.ts.
--
-- One row per ENTRY. An entry is one of at most THREE standing
-- entries for one practice session (one completed practice set)
-- in one member's private journal: what they missed (a question
-- id ONLY — the stem is never copied into the journal — or a
-- short topic line they typed), what they thought, the one cause
-- from the ruled list (id + the label snapshot as it read when
-- written), the mixed-up pair when the cause is the pair cause,
-- and one thing they'll do differently. The retry limb's
-- append-only outcome history rides retry_history; its due
-- moment is derived at the write moments by the vocabulary
-- module, never stored as a separate column.
--
-- PRIVACY ABSOLUTE (Hour 111 ruling 5) IN THE SCHEMA:
--  - owner_id is plain text, deliberately NOT a foreign key —
--    the account-deletion path deletes these rows outright
--    before the user row goes (lib/account.server.ts), on its
--    own terms, and no other table may ever join to this one.
--    There is no anonymized retention here, deliberately unlike
--    0063: nothing outside the member's account depends on a
--    journal row, so deletion is erasure, whole.
--  - There is NO projection of this table anywhere: no public
--    face, no triage, no admin read, no cohort limb, no
--    aggregate. The only reader is the owner's own session,
--    through the service-role seam, filtered by owner_id.
--  - Journal content never enters the tutor corpus (the spec's
--    §3.4 fence): nothing in this schema feeds a bank, a
--    glossary, or a member-doc, and no column here can touch a
--    score, a grade, an attempt, or the miss deck.
--
-- THE CAP, IN THE DATABASE (§4 of the spec — server-side,
-- twice): the create route counts the owner's standing entries
-- for the session before inserting, AND the BEFORE INSERT
-- trigger below enforces count < 3 per (owner_id, session_id)
-- at the database, so no present or future write path (a second
-- route, a script, a manual fix) can exceed the hard rule. The
-- cap counts STANDING entries: a delete frees its slot.
--
-- Until this applies, the seam's posture is the estate's
-- fail-safe (the 0063 posture, verbatim in kind): production
-- creates answer an honest 503 ("nothing was recorded"), the
-- journal face renders its honest unavailable state, and the
-- dev file store carries the family's full behavior locally.
--
-- RLS posture (0063's pattern): RLS enabled with deliberately
-- NO policies — service-role access only. Nothing here is anon-
-- or user-readable directly; the owner's reads arrive through
-- the seam, which derives the owner from the session.

create table if not exists public.miss_journal_entries (
  id text primary key,
  owner_id text not null,
  session_id text not null,
  cert text not null check (cert in ('fi1', 'fi2', 'cfi', 'ff1', 'ff2', 'emt')),
  mode text not null check (mode in ('sample', 'system', 'sim', 'simtaste', 'cite', 'inspection')),
  item_ref jsonb not null,
  thought text not null,
  cause_id text not null,
  cause_label text not null,
  pair_a text,
  pair_b text,
  fix text not null,
  retry_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- The cap count + the per-session read.
create index if not exists miss_journal_entries_session_idx
  on public.miss_journal_entries (owner_id, session_id);
-- The pattern view's rolling window + the journal's own reads.
create index if not exists miss_journal_entries_owner_created_idx
  on public.miss_journal_entries (owner_id, created_at);

-- The cap's second enforcement: no write path exceeds three
-- standing entries per (owner, session). Raises a check
-- violation the seam reads as the cap refusal (it re-counts and
-- answers the honest 409 rather than a store failure).
create or replace function public.miss_journal_cap_check()
returns trigger
language plpgsql
as $$
begin
  if (
    select count(*)
    from public.miss_journal_entries
    where owner_id = new.owner_id
      and session_id = new.session_id
  ) >= 3 then
    raise exception 'miss journal session cap reached (3 standing entries per session)'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists miss_journal_entries_cap on public.miss_journal_entries;
create trigger miss_journal_entries_cap
  before insert on public.miss_journal_entries
  for each row execute function public.miss_journal_cap_check();

alter table public.miss_journal_entries enable row level security;
