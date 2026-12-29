-- The Prevention Desk — 0008: in-progress Exam System / Exam Sim run
-- state (RR-L15-02, Oct 18, 2026 — the webapp half of CP-1; F-GAME
-- S2-3's run shape). ADDITIVE ONLY — 0001–0007 are untouched. Apply
-- after 0007 at the launch sitting (it joins the sitting run list).
--
-- Why this table exists: the paid webapp run was a single-sitting
-- marathon — a closed tab forfeited the whole run. Graded runs have
-- always persisted (attempts, 0003); an IN-PROGRESS run now persists
-- too, one row per (user, cert, mode), replaced wholesale on every
-- autosave. The state jsonb carries only the student's own work —
-- run seed, their answers in original bank index space, position,
-- dwell, remaining seconds (lib/runstate.ts sanitizeRunState is the
-- shape discipline). NO question text and NO answer keys: the bank
-- never leaves the server, and a resumed run re-derives its keyless
-- PublicQuestion set from the seed.
--
-- Access posture: server-mediated only, identical to voucher_codes
-- (0005) — RLS enabled with NO policies; every read/write goes
-- through /api/runs with the service role, and the route takes the
-- caller's identity from the server access seam, never from the
-- payload.
--
-- Deletion: user_id cascades from auth.users, so the auth-user delete
-- in lib/account.server.ts removes a member's saved runs with the
-- rest of their data — no code-side detach needed (contrast orders /
-- voucher_codes, the two plain references that module handles
-- explicitly).

create table public.exam_run_state (
  user_id    uuid not null references auth.users (id) on delete cascade,
  cert       text not null,
  mode       text not null check (mode in ('system', 'sim')),
  seed       bigint not null,
  state      jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, cert, mode)
);

alter table public.exam_run_state enable row level security;
