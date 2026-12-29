-- The Prevention Desk — 0045: Junior Fire Academy Stage 2 — the
-- verifiable parental consent record + device receipts.
-- STAGED Oct 26, 2026 — NOT APPLIED. Applies at the launch sitting,
-- in run order after 0044. The dev faces are fully built and proven
--
-- NUMBERING NOTE (Oct 26, 2026): this file landed at 23:09 UTC as
-- 0044_kids_consent.sql, six minutes after the Diagnostic
-- enforcement lane's 0044_diagnostic_entitlements.sql (23:03 UTC)
-- claimed the same number. By the estate's first-landed
-- convention the enforcement lane keeps 0044; this file was
-- renumbered to 0045 the same evening. Contents unchanged by the
-- renumber; both migrations are staged and unapplied.
-- (lib/kids-consent.ts · lib/kids-consent.server.ts ·
-- lib/kids-consent-notice.ts · app/api/kids-consent ·
-- app/junior-fire-academy).
--
-- Design of record: files/Junior Fire Academy - Design -
-- 2026-10-26.md §3 (the consent mechanism) + §2.5 (the UNVERIFIED
-- register). DP rulings: DP-1 BOTH anchors, account first · DP-2 no
-- outside counsel for v1 (the five §2.5 source-reads publish-gate
-- Stage 3, not this schema) · DP-9 closed records retained as
-- proof-of-consent evidence, period set at Stage 2 (3 years from
-- closure — a DESIGN figure, UNCONFIRMED pending the §2.5.5
-- source-read; it lives in the notice text, not in this schema) ·
-- DP-11 educator creation excluded.
--
-- ABSOLUTES carried in this schema:
--   * This is a record about a PARENT. There is NO column that can
--     hold anything about a child — no name, no birth date, no age,
--     no band, no profile id, no device id, no progress. §3.4's
--     exclusion list is enforced here by ABSENCE: a child datum
--     cannot be written because no field exists to write it into.
--   * The consent columns are exactly §3.4's eleven fields. The
--     remaining columns (created_at · confirm_token_hash ·
--     manage_token_hash · confirm_resends) are MECHANISM — the
--     pending deletion clock and the single-purpose credentials —
--     named as such, and they hold hashes and counters, never
--     content.
--   * Token SECRETS are never stored: confirmation tokens, manage
--     tokens, and receipt secrets exist only as SHA-256 hashes.
--   * Both tables: RLS enabled, NO public policies — the
--     service-role seam (lib/kids-consent.server.ts) is the only
--     path, matching the estate posture.
--   * Pending rows are deleted whole by the 30-day sweep (the
--     sole-purpose contact leaves no residue); closed rows are
--     retained on the DP-9 schedule by the same sweep discipline
--     at the sitting's retention pass — no trigger deletes here,
--     because the retention period is a notice-stated policy, and
--     policy belongs to the notice, not the schema.

-- ── 1. The parent's consent record (§3.4) ────────────────────────

create table if not exists public.kids_consent_records (
  consent_id text primary key,
  -- The parent's account ID (account-affirmation) or the parent's
  -- own email address (email-plus). The PARENT's data, held under
  -- the adult privacy terms — never a child's anything.
  parent_ref text not null,
  method text not null
    check (method in ('account-affirmation', 'email-plus')),
  -- Session ID / confirmation-message ID: the proof chain's
  -- pointer (§3.3). Null while pending.
  method_evidence_ref text,
  notice_version text not null,
  notice_hash text not null,
  scope text not null
    check (scope in ('junior-fire-academy-profiles-v1')),
  consented_at timestamptz,
  status text not null
    check (status in ('pending', 'active', 'revoked', 'closed-transition', 'closed-account')),
  status_changed_at timestamptz not null,
  revocation_channel text
    check (revocation_channel in ('account', 'email-link', 'graduation')),
  receipts_issued integer not null default 0,
  -- MECHANISM: record creation; the pending 30-day clock runs from
  -- here (design §3.4 — pending contacts auto-delete at 30 days).
  created_at timestamptz not null,
  -- MECHANISM: sha256 of the single-use confirmation token
  -- (email-plus, pending only); nulled at confirmation.
  confirm_token_hash text,
  -- MECHANISM: sha256 of the parent's manage credential
  -- (email-plus); the account anchor needs none — the session is
  -- the credential.
  manage_token_hash text,
  -- MECHANISM: confirmation resends used (cap 3; rotation never
  -- extends the 30-day clock).
  confirm_resends integer not null default 0
);

create index if not exists kids_consent_records_parent_idx
  on public.kids_consent_records (method, parent_ref);
create unique index if not exists kids_consent_records_confirm_token_idx
  on public.kids_consent_records (confirm_token_hash)
  where confirm_token_hash is not null;
create unique index if not exists kids_consent_records_manage_token_idx
  on public.kids_consent_records (manage_token_hash)
  where manage_token_hash is not null;

alter table public.kids_consent_records enable row level security;
-- No policies: service role only (estate posture).

-- ── 2. Device receipts (§3.2 step 5 + §3.4) ──────────────────────
-- The receipt's proof payload is {receipt id · scope · notice
-- version · issue date} — nothing about a child, nothing about the
-- parent beyond the consent it hangs from.

create table if not exists public.kids_consent_receipts (
  receipt_id text primary key,
  consent_id text not null references public.kids_consent_records (consent_id),
  -- sha256 of the receipt secret; the plain secret exists only on
  -- the family's device, inside the receipt token.
  secret_hash text not null,
  scope text not null
    check (scope in ('junior-fire-academy-profiles-v1')),
  notice_version text not null,
  issued_at timestamptz not null,
  status text not null
    check (status in ('issued', 'revoked')),
  revoked_at timestamptz
);

create index if not exists kids_consent_receipts_consent_idx
  on public.kids_consent_receipts (consent_id);

alter table public.kids_consent_receipts enable row level security;
-- No policies: service role only (estate posture).
