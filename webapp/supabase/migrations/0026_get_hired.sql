-- 0026_get_hired.sql
-- PORT NOTE (Get Hired Entrance port, 2026-10-22): this file is the
-- branch migration 0018_get_hired.sql from the gethired-build tree
-- (~/workspace/tmp-build/gethired, branch gethired-build), renumbered
-- 0018 -> 0026 for the canonical tree (canonical 0018 does not exist;
-- its sequence already runs to 0025). Content is equivalent to the
-- branch source below this note; the branch's own header follows.
-- STAGED — named, not applied: this file does NOT join the sitting
-- §5a set and has not been applied to any database.
--
-- Get Hired (Oct 19, 2026) — the hiring game's persistence: runs,
-- letters, interviews, and Run Pack unlock tokens behind the Desk
-- inbox (design: Get Hired - Team Charter and Design - 2026-10-19,
-- §3.3 run states, §3.5 wait + letters, §3.8 loop system, §4 reuse map,
-- §5 flag 4). Eric adopted the package Oct 19, 2026.
--
-- Four new tables, all member-private game content:
--
--   * career_get_hired_runs — ONE row per Get Hired run: the drawn
--     posting, the loop number, the state-machine status, the access
--     basis (free / plus / pack), the submitted application's answers
--     and screening payload, the resume round's snapshot + source, the
--     deterministic scores (application / resume / composite), the
--     final band, the Class B gate cap state, the scheduled letter
--     reveal timestamps, and the path choice at arc close. The verdict
--     is graded at submit and stored SEALED: reveal timestamps are
--     server-stamped, and no read path may surface a band before its
--     reveal time (§3.5 — the exam-sim deadline-forge lesson applied
--     to the whole game; the sealed-verdict leak hunt is QA's battery,
--     this table is where the seal lives).
--   * career_get_hired_letters — the Desk-inbox letters. A letter is a
--     RENDERING of a verdict stored on the run, never a second copy of
--     its reasoning: this table carries only the kind, the reveal
--     time, and the read marker. No verdict, band, or offer ever
--     travels by real email (§3.5) — the inbox is canonical.
--   * career_get_hired_interviews — the scored panel session for a
--     Band 4 run: the drawn questions, the player's STAR answers, and
--     the deterministic panel result. Two verdicts stand side by side
--     (hiring band on the run, interview outcome here); they are never
--     averaged into a grand score (§3.6).
--   * career_get_hired_unlocks — Run Pack / grant unlock tokens. A
--     token is a CONSUMABLE ROW, never a durable entitlement: one row
--     per token, granted_at at purchase/grant, and consumed exactly
--     once — at a run's submit-consumption point — by stamping
--     consumed_run_id + consumed_at together (the pair CHECK below
--     forbids a half-spent token). A spent token proves a past run;
--     it grants nothing by existing.
--
-- Plus the §5 flag 4 discriminator on the resume table:
--   * career_resumes.context — 'general' for the member's living
--     resume document, 'game_run:<run id>' for a game turn-in context,
--     so game turn-ins are the same table with the same privacy story,
--     never a second resume store (§3.9).
--
-- Access posture (house pattern, 0009/0016/0017 lineage): RLS ENABLED
-- with owner-only SELECT policies ONLY. There are deliberately NO
-- insert, update, or delete policies: a signed-in member can read
-- their own rows, but can NEVER write through PostgREST. Every write
-- rides the service role through lib/gethired.server.ts, which takes
-- the caller's identity from the server access seam
-- (lib/entitlements.server.ts), never from the request payload.
--
-- Privacy law for these tables: application answers, resume snapshots,
-- and interview answers are the member's private career material. They
-- are never shared, never shown to another user, never read by any
-- entitlement gate (ED-10 separation), and never logged — server logs
-- carry ids and counts only, never document text. Export includes the
-- owner's run SUMMARIES (PRACTICE-labeled; §3.9), not answer text
-- beyond what the career export already carries for practice
-- submissions; account deletion removes everything via the cascades
-- below. Every run is a PRACTICE run for a fictional department —
-- no row in these tables is a real application, a real offer, or
-- evidence about a real process.
--
-- Run integrity: a PARTIAL UNIQUE INDEX enforces one non-terminal run
-- per user at the database level — the state machine's "one live run"
-- rule does not depend on route code remembering to check. Terminal
-- statuses (the run is over; a new draw may open) are exactly:
-- screened_out, completed, abandoned. Every other status — including
-- band_issued and path_chosen — is non-terminal and holds the slot.
-- Consumption: a run is consumed ONLY at submit (§3.3 abandon rule);
-- consumed_at is that stamp, and cooldown math reads it — never
-- created_at, never a client clock.
--
-- SITTING: NOT RUN on production as of this writing (Get Hired Build,
-- Oct 19, 2026). DEV REHEARSAL: APPLIED + VERIFIED Oct 19, 2026 on
-- the DEV project ONLY (imautqjkwvabsmsvovqa) — applied verbatim via
-- the Management API SQL endpoint after 0017 was rehearsed first
-- (0017 had never been run there; its dev rehearsal is now also
-- done). Read-back proved all four tables, RLS on, exactly one
-- owner-SELECT policy per table and no write policies, the partial
-- unique index predicate, every CHECK, and career_resumes.context;
-- functional proofs (throwaway dev auth user, deleted after): a
-- second live run is rejected, a terminal status frees the slot,
-- bogus status / half-consumption / dangling-run letters are
-- rejected, a full token consumption stamps the pair, and auth-user
-- deletion cascades all four collections to zero. Production
-- (pxxcdevkijadvrewuqur) was NEVER touched — it joins the launch
-- sitting list and runs there only. (This status paragraph was
-- updated after the rehearsal to record its result; the DDL applied
-- is otherwise the file as authored.) Run order: after 0017. Until
-- it runs on production, production reads/writes fail soft in
-- lib/gethired.server.ts (reads degrade to the honest empty state;
-- writes report failure — fail-closed by construction).

begin;

create table if not exists public.career_get_hired_runs (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users (id) on delete cascade,
  posting_id         text not null,
  loop               int not null default 1
                       constraint career_get_hired_runs_loop_pos check (loop >= 1),
  status             text not null default 'drawn'
                       constraint career_get_hired_runs_status_check check (status in (
                         'drawn', 'in_application', 'screened_out', 'awaiting_letter',
                         'resume_open', 'band_issued', 'interview_invited',
                         'interview_done', 'offer_issued', 'path_chosen',
                         'completed', 'abandoned'
                       )),
  access             text not null
                       constraint career_get_hired_runs_access_check
                         check (access in ('free', 'plus', 'pack')),
  -- Submitted application (answers lock at submit, §3.3 S4) + the
  -- judging core's screening payload (rule firings + corrections).
  answers_json       jsonb,
  screen_json        jsonb,
  -- Resume round: the SNAPSHOT graded as copied at submit (§3.4) —
  -- the member's living resume is never mutated by the game, and
  -- later edits never rewrite a verdict. resume_source names where
  -- the snapshot came from (e.g. the vault draft / pasted text).
  resume_text        text,
  resume_source      text,
  -- Deterministic scores (named, versioned profiles in lib/career.ts
  -- map these through the published thresholds — §3.2). Null until
  -- the stage that produces them has run.
  app_score          numeric,
  resume_score       numeric,
  composite          numeric,
  final_band         int constraint career_get_hired_runs_final_band_check
                       check (final_band is null or final_band in (1, 2, 3, 4)),
  -- capped: the Class B eligibility-gate cap (§3.2) held this run's
  -- final band at Band 2 regardless of composite. class_b_gate_failure
  -- records WHY (a printed gate was failed as a fact) — the cap and
  -- its reason print in the feedback, so both are stored, not derived.
  capped             boolean not null default false,
  class_b_gate_failure boolean not null default false,
  -- Sealed-verdict schedule (§3.5): server-stamped reveal times for
  -- Letter 1 (resume invite / terminal) and the resume decision.
  letter1_reveal_at  timestamptz,
  resume_reveal_at   timestamptz,
  -- The scored interview for this run, once invited. A plain uuid ON
  -- PURPOSE: career_get_hired_interviews.run_id already carries the
  -- FK back to this table, and a reciprocal FK would be a circular
  -- dependency that neither row could satisfy first.
  interview_id       uuid,
  path_choice        text constraint career_get_hired_runs_path_choice_check
                       check (path_choice is null or path_choice in ('firefighter', 'emt', 'not_yet')),
  -- The consumption point (§3.3): stamped when the application is
  -- SUBMITTED (the free round / PLUS cycle / pack token is spent
  -- here, never earlier, never at draw). Cooldowns read this column.
  consumed_at        timestamptz,
  -- RT-01/RT-07 claim stamps (Oct 19, 2026): the run itself is the
  -- claim for its submit / resume step — a route must WIN the
  -- conditional update that stamps one of these (WHERE the column
  -- IS NULL, or pinned to a stale value older than 10 minutes)
  -- before any consumption, judging, review, or letter-writing.
  submit_claimed_at  timestamptz,
  resume_claimed_at  timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- Idempotent for a dev project that applied 0018 before the claim
-- discipline landed (the add-column pattern used throughout here).
alter table public.career_get_hired_runs
  add column if not exists submit_claimed_at timestamptz;
alter table public.career_get_hired_runs
  add column if not exists resume_claimed_at timestamptz;

comment on table public.career_get_hired_runs is
  'Get Hired: one row per PRACTICE run (fictional departments) — draw, sealed screening, resume round, final band, interview link, path choice. Verdicts are stored sealed and revealed on the server-stamped schedule; document text is member-private, never logged. RLS: owner SELECT only — all writes ride the service role via lib/gethired.server.ts.';

-- One NON-TERMINAL run per user, enforced by the database itself.
-- Terminal = screened_out | completed | abandoned; every other status
-- holds the slot, so a second live run is a constraint violation, not
-- a race the routes have to win.
create unique index if not exists career_get_hired_runs_one_live_per_user_idx
  on public.career_get_hired_runs (user_id)
  where status not in ('screened_out', 'completed', 'abandoned');

create index if not exists career_get_hired_runs_user_created_idx
  on public.career_get_hired_runs (user_id, created_at desc);

create table if not exists public.career_get_hired_letters (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  run_id     uuid not null references public.career_get_hired_runs (id) on delete cascade,
  kind       text not null constraint career_get_hired_letters_kind_check
               check (kind in ('resume_invite', 'terminal', 'interview_invite', 'offer', 'integrity')),
  reveal_at  timestamptz not null,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);

-- Foundation Amendment (Eric, Oct 19, 2026): the 'integrity' kind —
-- a fabrication/integrity fail ends a run with its own Desk-inbox
-- letter, a rendering of the run's stored integrity verdict, sealed
-- until its reveal like every verdict. Restated as a drop/add so a
-- database where this migration was already rehearsed before the
-- amendment (the DEV project) picks the widened CHECK up on re-apply;
-- on a fresh apply it simply restates the constraint created above.
alter table public.career_get_hired_letters
  drop constraint if exists career_get_hired_letters_kind_check;
alter table public.career_get_hired_letters
  add constraint career_get_hired_letters_kind_check
  check (kind in ('resume_invite', 'terminal', 'interview_invite', 'offer', 'integrity'));

comment on table public.career_get_hired_letters is
  'Get Hired: Desk-inbox letters — a rendering of a verdict stored on the run, never a second copy of its reasoning. Carries kind + reveal/read times only; no verdict or band travels by real email. RLS: owner SELECT only.';

create index if not exists career_get_hired_letters_user_created_idx
  on public.career_get_hired_letters (user_id, created_at desc);

create index if not exists career_get_hired_letters_run_idx
  on public.career_get_hired_letters (run_id, created_at desc);

create table if not exists public.career_get_hired_interviews (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  run_id        uuid not null references public.career_get_hired_runs (id) on delete cascade,
  questions_json jsonb not null,
  answers_json   jsonb,
  result_json    jsonb,
  created_at     timestamptz not null default now()
);

comment on table public.career_get_hired_interviews is
  'Get Hired: the scored panel session for a Band 4 run — drawn questions, STAR answers, deterministic panel result. The interview outcome stands beside the hiring band and is never averaged with it. Answers are member-private career material, never logged. RLS: owner SELECT only.';

create index if not exists career_get_hired_interviews_user_created_idx
  on public.career_get_hired_interviews (user_id, created_at desc);

create index if not exists career_get_hired_interviews_run_idx
  on public.career_get_hired_interviews (run_id, created_at desc);

create table if not exists public.career_get_hired_unlocks (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  source          text not null constraint career_get_hired_unlocks_source_check
                    check (source in ('run_pack', 'grant', 'ai_review')),
  granted_at      timestamptz not null default now(),
  -- RT-04/RT-10 re-attack delta (Oct 19, 2026): the LS order id the
  -- token was minted for — the purchase binding that makes refund
  -- and dispute actions ORDER-grain. Null for tokens not minted
  -- from an order (owner/manual grants, profile tag) and for rows
  -- predating the binding; such rows are never auto-revoked or
  -- auto-frozen by an order event.
  purchase_id     text,
  -- Consumption is a pair, stamped together at a run's submit point
  -- or not at all — the CHECK forbids a half-spent token in either
  -- direction. consumed_run_id is a plain uuid ON PURPOSE (the
  -- interview_id pattern): a FK with ON DELETE SET NULL would null
  -- the run half of a spent pair and instantly violate this CHECK,
  -- and account deletion — the only run-removal path — cascades the
  -- tokens away with the user anyway.
  consumed_run_id uuid,
  consumed_at     timestamptz,
  -- Revocation (refund with zero consumed runs, proven from the
  -- ledger): a revoked token can never be consumed, and a consumed
  -- token is never revoked — the CHECK keeps the two states disjoint.
  revoked_at      timestamptz,
  constraint career_get_hired_unlocks_consumed_pair_check
    check ((consumed_run_id is null and consumed_at is null)
        or (consumed_run_id is not null and consumed_at is not null)),
  constraint career_get_hired_unlocks_revoked_check
    check (revoked_at is null or consumed_at is null)
);

-- Idempotent for a dev project that applied 0018 before revocation
-- landed (the coordinator's wave-2 delta, Oct 19, 2026).
alter table public.career_get_hired_unlocks
  add column if not exists revoked_at timestamptz;

-- RT-10 delta (Oct 19, 2026): frozen_at — an order_disputed on a Run
-- Pack order freezes the buyer's unspent pack-sourced tokens. A
-- frozen token is unspent and unrevoked but NOT consumable and NOT
-- counted as spendable; the CHECK keeps frozen disjoint from
-- consumed/revoked (revocation supersedes a freeze by clearing the
-- stamp in the same update). Unfreezing is a human/admin act —
-- there is no automated unfreeze in v1.
alter table public.career_get_hired_unlocks
  add column if not exists frozen_at timestamptz;
alter table public.career_get_hired_unlocks
  drop constraint if exists career_get_hired_unlocks_frozen_check;
alter table public.career_get_hired_unlocks
  add constraint career_get_hired_unlocks_frozen_check
  check (frozen_at is null or (consumed_at is null and revoked_at is null));

-- Wave 2c delta (Oct 19, 2026): the 'ai_review' source — one Run Pack
-- in five ledger rows is an AI Deep Resume Review token, its OWN token
-- type (Addendum §1: the two token types are never conflated in the
-- ledger). Loop counts and loop consumption filter to ('run_pack',
-- 'grant') in lib/gethired.server.ts, so an ai_review row can never pay
-- for a run; only the resume-review path may consume it. Restated as a
-- drop/add so a database where 0018 was already rehearsed before this
-- delta (the DEV project) picks the widened CHECK up on re-apply; on a
-- fresh apply it simply restates the constraint created above.
alter table public.career_get_hired_unlocks
  drop constraint if exists career_get_hired_unlocks_source_check;
alter table public.career_get_hired_unlocks
  add constraint career_get_hired_unlocks_source_check
  check (source in ('run_pack', 'grant', 'ai_review'));

-- Profile-completion tag delta (Oct 19, 2026; ratification package
-- Addendum B §B1): the 'profile' source — one Passport Tag earned once
-- per account when the member's server-verified profile checklist
-- first passes (lib/gethired.server.ts's ensureProfileTag). It is a
-- LOOP source (GH_LOOP_SOURCES): banked, never expiring, spent at a
-- run's submit like a run_pack / grant token; the row's existence in
-- any state (unspent, consumed, or revoked) is the once-per-account
-- marker, so no separate completion flag exists. Restated as a
-- drop/add in the ai_review delta's pattern above, so a database
-- where 0018 was already rehearsed before this delta (the DEV
-- project) picks the widened CHECK up on re-apply; on a fresh apply
-- it simply restates the constraint as widened.
alter table public.career_get_hired_unlocks
  drop constraint if exists career_get_hired_unlocks_source_check;
alter table public.career_get_hired_unlocks
  add constraint career_get_hired_unlocks_source_check
  check (source in ('run_pack', 'grant', 'ai_review', 'profile'));

-- RT-04/RT-10 re-attack delta (Oct 19, 2026): purchase_id — the
-- order binding above, restated as an idempotent add-column for a
-- dev project that applied 0018 before the binding landed (the
-- pattern used throughout this file), plus the per-order lookup
-- index the refund/dispute paths read by.
alter table public.career_get_hired_unlocks
  add column if not exists purchase_id text;
create index if not exists career_get_hired_unlocks_purchase_idx
  on public.career_get_hired_unlocks (user_id, purchase_id)
  where purchase_id is not null;

comment on table public.career_get_hired_unlocks is
  'Get Hired: consumable Run Pack / grant unlock tokens — one row per token, spent exactly once at a run submit. A token is NOT a durable entitlement: an unspent row is the only thing that can pay for a run, and a spent row grants nothing. RLS: owner SELECT only.';

create index if not exists career_get_hired_unlocks_user_granted_idx
  on public.career_get_hired_unlocks (user_id, granted_at);

-- The unspent-token lookup (the consume path's read) stays small no
-- matter how many spent tokens a loyal looper accumulates.
create index if not exists career_get_hired_unlocks_unspent_idx
  on public.career_get_hired_unlocks (user_id, granted_at)
  where consumed_at is null;

-- §5 flag 4: the resume context discriminator. 'general' (default —
-- every existing row, and the member's living document) vs
-- 'game_run:<run id>' for a Get Hired turn-in context. Same table,
-- same privacy story; no second resume store.
alter table public.career_resumes
  add column if not exists context text not null default 'general';

comment on column public.career_resumes.context is
  'Get Hired §5 flag 4 discriminator: ''general'' for the member''s living resume document, ''game_run:<run id>'' for a game turn-in context. Added by migration 0018.';

alter table public.career_get_hired_runs enable row level security;
alter table public.career_get_hired_letters enable row level security;
alter table public.career_get_hired_interviews enable row level security;
alter table public.career_get_hired_unlocks enable row level security;

-- SELECT-own ONLY on all four. No insert/update/delete policies exist
-- on purpose: PostgREST writes by a signed-in user are denied outright,
-- so game state can only change through the service role in
-- lib/gethired.server.ts.
drop policy if exists career_get_hired_runs_select_own on public.career_get_hired_runs;
create policy career_get_hired_runs_select_own on public.career_get_hired_runs
  for select using (auth.uid() = user_id);

drop policy if exists career_get_hired_letters_select_own on public.career_get_hired_letters;
create policy career_get_hired_letters_select_own on public.career_get_hired_letters
  for select using (auth.uid() = user_id);

drop policy if exists career_get_hired_interviews_select_own on public.career_get_hired_interviews;
create policy career_get_hired_interviews_select_own on public.career_get_hired_interviews
  for select using (auth.uid() = user_id);

drop policy if exists career_get_hired_unlocks_select_own on public.career_get_hired_unlocks;
create policy career_get_hired_unlocks_select_own on public.career_get_hired_unlocks
  for select using (auth.uid() = user_id);

commit;
