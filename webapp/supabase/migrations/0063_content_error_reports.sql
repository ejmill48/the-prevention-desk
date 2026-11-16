-- 0063 — Content-error reports (the corrections intake's store).
--
-- STAGED Nov 3, 2026 — NOT APPLIED. The application of this
-- migration is OWED before the intake can serve live: it applies
-- at the Launch Sitting with the rest of the staged set, under
-- the sitting's own read-back discipline (migration state is
-- proven by live read-back, never by file headers). Numbered
-- 0063: 0056 is the F-2 observability slot on the sitting list;
-- 0057 (B1 probe), 0058 (Gauge), 0059 (rep events), 0060 (QOTD
-- submissions), 0061 (Reading Smoke kind), and 0062 (teen
-- accounts) stand staged ahead of this one.
--
-- The record of record: files/Next Composition - Queue Entry
-- (Report a Content Error Intake - Adopted with Fail-Safe) -
-- 2026-11-03.md — the intake adopted by Eric (Nov 3, 2026) WITH
-- the misuse fail-safe as a condition, and Hour 87 D1–D8 ruled
-- whole the same day. The seam is lib/corrections.server.ts over
-- the vocabulary in lib/corrections.ts.
--
-- One row per FILING. A row is either a queue HEAD (folded_into_id
-- null — the check itself) or a FOLDED filing under a head
-- (fail-safe limb 3: duplicates of an already-open item fold into
-- its check; they feed the head's distinct-members signal, D5).
-- A filing's lifecycle is in its own columns: status open/closed;
-- disposition (the verdict: verified-error · verified-correct ·
-- duplicate · no-pinpoint) set only when a reviewer decides, or
-- at receipt for a no-pinpoint filing; close_reason separates a
-- verdict from a receipt close (no-pinpoint · the bogus-pattern
-- throttle) and from a fold, so a misuse pattern is provable
-- from the record, not vibes (limb 5).
--
-- IDENTITY, TRIAGE-ONLY: reporter_key ("member:<account id>" |
-- "email:<normalized address>") and reporter_email (the
-- close-the-loop note's address, D6) exist so triage can work
-- the queue and issue verdict notes. They are NEVER projected
-- to the public Register (lib/corrections.ts builds that
-- projection from an allowlist with no reporter field), never
-- leave triage, and account deletion ANONYMIZES them (the key
-- becomes "member:deleted", the email null — lib/account
-- .server.ts) while the row and its disposition stand: the
-- Register's record is never erased (the challenge log's
-- standing rule), and no identity survives the account. For
-- that reason reporter_key is plain text, deliberately NOT a
-- foreign key to profiles/auth — a cascade would take the
-- public record with the account.
--
-- D7's boundary in the schema: there is no column here that can
-- touch a score, a grade, or an attempt — the feedback loop has
-- no path to the grading machinery.
--
-- D8's columns: corrected_note + corrected_on — the visible
-- dated "corrected" note the Register publishes when a verdict
-- of verified-error lands with its correction.
--
-- Until this applies, the seam's posture is the estate's
-- fail-safe: production filings answer an honest 503 ("the
-- report desk isn't open yet; nothing was recorded"), reads
-- render the Register's zero state, and triage reports its
-- store unavailable. The rig face counts exactly from the dev
-- file store.
--
-- RLS posture (0060's pattern): RLS enabled with deliberately
-- NO policies — service-role access only. The public Register
-- and the triage queue are served by the API through the
-- service role; nothing here is anon- or user-readable directly.

create table if not exists public.content_error_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reporter_key text not null,
  reporter_email text,
  channel text not null check (channel in ('public', 'member-flag')),
  item_ref text not null,
  source_ref text,
  category text check (category in ('wording', 'key-explanation', 'outdated', 'typo-display', 'accessibility', 'integrity')),
  note text,
  status text not null default 'open' check (status in ('open', 'closed')),
  folded_into_id uuid references public.content_error_reports (id),
  disposition text check (disposition in ('verified-error', 'verified-correct', 'duplicate', 'no-pinpoint')),
  close_reason text check (close_reason in ('verdict', 'no-pinpoint-on-receipt', 'throttled-on-receipt', 'folded')),
  verdict_note text,
  note_state text not null default 'none' check (note_state in ('none', 'sent-capture', 'not-sent-no-sender')),
  corrected_note text,
  corrected_on date,
  decided_at timestamptz
);

create index if not exists content_error_reports_queue_idx
  on public.content_error_reports (status, created_at)
  where folded_into_id is null;
create index if not exists content_error_reports_reporter_idx
  on public.content_error_reports (reporter_key, created_at);
create index if not exists content_error_reports_item_idx
  on public.content_error_reports (item_ref);

alter table public.content_error_reports enable row level security;
