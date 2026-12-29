-- 0036 — diagnostic_sessions (Inspector Readiness Diagnostic, Stage 1)
--
-- One row per candidate diagnostic enrolment (lib/diagnostic.server.ts):
-- the assembled Form A / Form B pair (item ids + actual mixes), the
-- per-form submissions (sanitized telemetry + computed pace profile +
-- fix packet, all JSONB — the profile is computed at grade time and
-- stored, never reconstructed), and the session's pacing budget
-- (the candidate's accommodation budget mode, package §9).
--
-- Writes go through the service role from route handlers, mirroring
-- public.attempts' posture; RLS is enabled with no public policies —
-- the candidate reads their own state only through the API seam
-- (getServerAccess identity), never directly.
--
-- STAGED, NOT APPLIED. Apply at the sitting, in order, after 0035.
-- Until then the dev face (diagnostic-sessions.json beside the dev
-- store) carries Stage 1 verification, and production writes log
-- best-effort failures without failing a completed run.

create table if not exists public.diagnostic_sessions (
  id text primary key,
  user_id text not null,
  seed text not null,
  budget_sec_per_q integer not null default 120,
  delivery_route text not null default 'pronto'
    check (delivery_route in ('pronto', 'paper')),
  forms jsonb not null,
  submissions jsonb not null default '{}'::jsonb,
  orientation_completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists diagnostic_sessions_user_created_idx
  on public.diagnostic_sessions (user_id, created_at desc);

alter table public.diagnostic_sessions enable row level security;
