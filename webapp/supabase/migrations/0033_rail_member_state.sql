-- 0033 — Next-Rep rail member state (build charged Oct 24, 2026):
-- the suppression + impression record the ranker reads (book §5).
-- STAGED, not applied — applies at the sitting with its siblings.
-- Service-role only; the /api/member/rail route is the sole writer,
-- behind the server access seam.

create table if not exists public.rail_member_state (
  user_id text primary key,
  state jsonb not null default '{"dismissedSkus": [], "tasteStates": {}, "impressions": []}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.rail_member_state enable row level security;
-- No policies: service-role access only, mirroring exam_run_state.
