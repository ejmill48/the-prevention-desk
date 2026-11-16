-- 0066 — Notebook notes (the member Notebook's store).
--
-- STAGED Nov 4, 2026 — NOT APPLIED. Like 0063/0064/0065 ahead of
-- it, this migration applies at the Launch Sitting with the
-- staged set, under the sitting's own read-back discipline
-- (migration state is proven by live read-back, never by file
-- headers). Numbered 0066: 0063 is the corrections intake's
-- store, 0064 its blocker column, 0065 the miss journal's
-- store; this is the next slot.
--
-- The record of record: the Intro 1 add/change assessment's
-- Notebook adoption (Nov 4, 2026 — the package's one genuinely
-- new platform structure) + the Intro 1 REWRITE's Stage 6
-- fences (Eric's SME pass, Nov 4, 2026). The seam is
-- lib/notebook.server.ts over the vocabulary in
-- lib/notebook.ts.
--
-- One row per NOTE: one standing note per (owner, unit, prompt)
-- — a prompt's note is edited in place (the Stage 1 goal is
-- re-read and edited at Stage 8 as the same note). A note is
-- the member's free text, or a drawing (kind 'draw', its body
-- carrying the strokes as SVG path data — draw/annotate is a
-- Notebook form: the picture is a note). Notes persist across
-- units and sessions.
--
-- THE FENCES IN THE SCHEMA (the rewrite's Stage 6, in effect):
--  - NEVER REPORTED, NEVER GRADED: there is no projection of
--    this table anywhere — no public face, no admin read, no
--    triage, no cohort limb, no aggregate, no score or attempt
--    can ever join to a note. The only reader is the owner's
--    own session, through the service-role seam, filtered by
--    owner_id.
--  - NEVER MERGED WITH THE MISS JOURNAL, in either direction:
--    a different table, a different shape, a different privacy
--    rule. Nothing here references miss_journal_entries and
--    nothing there references this table; the two never copy
--    each other.
--  - owner_id is plain text, deliberately NOT a foreign key —
--    the account-deletion path deletes these rows outright
--    before the user row goes (lib/account.server.ts), on its
--    own terms. There is no anonymized retention here:
--    deletion is erasure, whole.
--
-- Until this applies, the seam's posture is the estate's
-- fail-safe (the 0063/0065 posture, verbatim in kind):
-- production writes answer an honest 503 ("nothing was
-- saved"), the faces render their honest unavailable state,
-- and the dev file store carries the family's full behavior
-- locally.
--
-- RLS posture (0063/0065's pattern): RLS enabled with
-- deliberately NO policies — service-role access only. Nothing
-- here is anon- or user-readable directly; the owner's reads
-- arrive through the seam, which derives the owner from the
-- session.

create table if not exists public.notebook_notes (
  id text primary key,
  owner_id text not null,
  unit text not null,
  prompt_key text not null,
  kind text not null check (kind in ('text', 'draw')),
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, unit, prompt_key)
);

-- The Notebook face's own reads.
create index if not exists notebook_notes_owner_created_idx
  on public.notebook_notes (owner_id, created_at);

alter table public.notebook_notes enable row level security;
