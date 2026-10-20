-- The Prevention Desk — 0007: Learning Loop — question flags (SME queue)
-- Learning Loop instrumentation (Wave 2 integration, Oct 18, 2026).
-- ADDITIVE ONLY — 0001–0006 untouched. Apply after 0006 at the launch
-- sitting (sitting order becomes 0001 → 0002 → 0003 → 0004 → 0005 → 0006
-- → 0007 → entitlements(order_id) index).
--
-- The Learning Loop's user-raised accuracy channel: a signed-in member
-- flags a practice question ("Flag this question" on the post-run review)
-- with an optional note; the row lands here for the SME review queue.
-- Customers become accuracy scouts; every flag gets a human decision
-- (files/Learning Loop - 2026-10-17.md, item 4).
--
-- Posture, mirroring 0005's voucher table:
--   * RLS is enabled with NO policies — no anon or authenticated client
--     can select/insert/update/delete a row through the Data API. Flags
--     are written ONLY by the service role (POST /api/questions/flag,
--     lib/flags.server.ts) after the route's own session check, and read
--     back ONLY through service-role tooling (the weekly Learning Loop
--     digest prints the queue query; there is no member-facing read).
--   * The flag carries the flagger's user id so a follow-up is possible,
--     but the digest and the SME queue work from aggregates + notes; the
--     id is never printed on any customer surface.
--   * question_id is validated by the route against the shipped banks
--     before insert; the check constraint below is only a shape backstop.

create table public.question_flags (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id),
  question_id text not null check (char_length(question_id) between 1 and 64),
  note        text not null default '' check (char_length(note) <= 500),
  created_at  timestamptz not null default now()
);

create index question_flags_question_idx on public.question_flags (question_id);
create index question_flags_created_idx on public.question_flags (created_at);

alter table public.question_flags enable row level security;
-- No policies: service-role access only (see header).
