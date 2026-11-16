-- The Prevention Desk — 0054: welcome-flow creation-signal marker
-- STAGED Oct 28, 2026 — NOT APPLIED. Applies at the launch sitting,
-- in the migration run order after 0053 (F-5 refund classifications).
--
-- NUMBERING NOTE: this migration takes 0054, the estate's next free
-- number as of Oct 28, 2026. The F-2 observability migration
-- (supabase/migrations/POST-SITTING_remediation_observability.sql,
-- still unnumbered on disk) renumbers to 0055 when the sitting
-- numbers it — its "numbered at the sitting, starting from 0054"
-- posture predates this assignment.
--
-- The build of record: files/Welcome Flow - Creation Signal Build
-- and Self-Proof Record - 2026-10-28.md. The conformed welcome map
-- (files/Welcome Architecture - Conform Sheet v2 for Eric Pass -
-- 2026-10-28.md §3) re-points the post-E1 welcome track to PROFILE
-- CREATION: when a member makes a profile, the account flow's
-- creation-event entry fires off a Klaviyo event, `Created Account`,
-- emitted server-side by the webapp at the member's first signed-in
-- session load (insertion point C of the build prep of record).
--
-- The event is ONE PER PROFILE, EVER, and the onceness is carried
-- by THIS column, not by care: profiles.creation_signal_at is the
-- stamped marker. The claim is a single conditional update —
--
--   update public.profiles
--      set creation_signal_at = now()
--    where id = $member
--      and creation_signal_at is null
--   returning id, email, target_certs;
--
-- Postgres serializes concurrent updates on the row lock, and under
-- READ COMMITTED the losing update re-evaluates its WHERE against
-- the winner's committed row and matches nothing: exactly one
-- claimant ever receives a row back, and only that claimant emits.
-- The marker is stamped by the CLAIM, before the Klaviyo call, and
-- is never cleared by app code: an emission that fails after the
-- claim is recorded through the observability seam
-- (lib/observability.server.ts, ops_errors) for a hand retry from
-- Money's desk — the app never auto-retries, so a Klaviyo-side
-- acceptance whose response was lost can never double-emit.
--
-- Until this migration applies, the signal is INERT BY FAIL-QUIET
-- DESIGN: the claim's read names this column, PostgREST answers
-- with a column error, and lib/creation-signal.server.ts maps that
-- one error to a recorded "marker unavailable" outcome and emits
-- nothing — a session load can never break on the marker's absence.
-- The code may therefore ride a deploy wave ahead of the sitting;
-- the signal starts working the moment this column exists.
--
-- The column is server bookkeeping only. RLS posture is unchanged
-- (profiles already carries its policies from 0001/0002; the marker
-- is written exclusively through the service role's conditional
-- update and read by no client-facing surface — it is not part of
-- the member Profile shape the browser loads).

alter table public.profiles
  add column if not exists creation_signal_at timestamptz;

comment on column public.profiles.creation_signal_at is
  'Welcome-flow creation signal marker (migration 0054): stamped by the atomic claim in lib/creation-signal.server.ts the first time a member lands signed-in; the Created Account Klaviyo event emits exactly once per profile, only by the claimant. Never cleared by app code.';
