-- 0032 — Scenario-run telemetry (the scenario-door data build,
-- commissioned Oct 24, 2026). Append-only event rows behind the door
-- labels: labels derive from MEASURED member runs only (see
-- lib/scenario-telemetry.ts — the floor and the exercise exclusion
-- live in the aggregation, not in copy). STAGED, not applied — it
-- applies at the sitting with its siblings (0029–0031 posture).
-- Written with the service role only; no client policies (the API
-- route is the sole writer, behind the server access seam).

create table if not exists public.scenario_run_events (
  id bigint generated always as identity primary key,
  scenario_id text not null,
  phase text not null check (phase in ('start', 'complete')),
  run_id text not null,
  source text not null default 'member' check (source in ('member', 'exercise')),
  via_crew boolean not null default false,
  at timestamptz not null default now()
);

create index if not exists scenario_run_events_scenario_at
  on public.scenario_run_events (scenario_id, at);

alter table public.scenario_run_events enable row level security;
-- No policies: service-role access only, mirroring exam_run_state.
