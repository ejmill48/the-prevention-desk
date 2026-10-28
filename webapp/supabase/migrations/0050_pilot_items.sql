-- The Prevention Desk — 0050: EMT pilot (field-test) item evidence
-- STAGED Oct 27, 2026 — NOT APPLIED. Applies at the launch sitting,
-- before the wave that first serves EMT pilot items in production.
-- The dev face is fully built and proven (data/questions/
-- emt-pilots.json — the pool of record, shipped unseeded ·
-- lib/pilots.server.ts · lib/pilot-stats.server.ts ·
-- /api/grade's claim-winner pilot write).
--
-- Seat ruling (Eric, Oct 27, 2026): EMT Exam System runs carry 10
-- unscored pilot items, unidentified in-run, disclosed in the run's
-- framing, excluded from the score, with their responses recorded
-- as promotion evidence (limb 4). This migration is the evidence
-- store — nothing else moves:
--   * public.pilot_responses — one row per presented pilot per
--     graded run: the item's TRUE pool id (never a presentation
--     id), the respondent, the run's SCORED pct (the discrimination
--     covariate), the chosen option index (null = presented but
--     unanswered), and correctness.
--   * public.pilot_item_stats — the accumulated per-item totals
--     (presented / answered / correct), maintained FROM the
--     response rows by the trigger below so the aggregate can
--     never drift from the rows it summarizes.
--
-- user_id carries NO foreign key and there is no cascade, unlike
-- member-private tables: the evidence is the ITEM's, not the
-- member's. A deleted account's responses stay as anonymous counts
-- inside the item's accumulated evidence (the row's user_id is
-- provenance for dedupe audits, never rendered anywhere).
--
-- RLS is enabled with NO policies: the only reader/writer is the
-- service role (lib/pilot-stats.server.ts), exactly as grade_marks
-- (0010). Until this migration is applied, production pilot writes
-- fail, are logged by the seam, and never fail a grade; the wave
-- carrying the write deploys only after 0050 applies (the sitting
-- order is part of the ruling's landing, as with 0035/0042).

create table public.pilot_responses (
  id           uuid primary key default gen_random_uuid(),
  question_id  text not null,
  user_id      uuid not null,
  scored_pct   integer not null,
  chosen_index integer,
  correct      boolean not null,
  created_at   timestamptz not null default now()
);

create index pilot_responses_question_idx
  on public.pilot_responses (question_id);

create table public.pilot_item_stats (
  question_id text primary key,
  presented   integer not null default 0,
  answered    integer not null default 0,
  correct     integer not null default 0,
  updated_at  timestamptz not null default now()
);

create or replace function public.pilot_stats_accumulate()
returns trigger
language plpgsql
as $$
begin
  insert into public.pilot_item_stats (question_id, presented, answered, correct, updated_at)
  values (
    new.question_id,
    1,
    case when new.chosen_index is not null then 1 else 0 end,
    case when new.correct then 1 else 0 end,
    now()
  )
  on conflict (question_id) do update set
    presented  = public.pilot_item_stats.presented + 1,
    answered   = public.pilot_item_stats.answered
                 + case when new.chosen_index is not null then 1 else 0 end,
    correct    = public.pilot_item_stats.correct
                 + case when new.correct then 1 else 0 end,
    updated_at = now();
  return new;
end;
$$;

create trigger pilot_responses_accumulate
  after insert on public.pilot_responses
  for each row
  execute function public.pilot_stats_accumulate();

alter table public.pilot_responses enable row level security;
alter table public.pilot_item_stats enable row level security;
