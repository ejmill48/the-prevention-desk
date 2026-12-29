-- The Prevention Desk — 0004: AI Tutor ("Ask the Desk")
-- AI Tutor Build Spec §2.4/§2.7 (Oct 17, 2026). ADDITIVE ONLY — 0001/0002/
-- 0003 are untouched. Apply after 0003 at the launch sitting.
--
-- Tables:
--   tutor_explanations  — the shared Explain-this cache. One row per
--                         question, generated once, served to everyone
--                         entitled (the entitlement check runs in the API
--                         route BEFORE the cache is consulted). QOTD rows
--                         key on 'qotd:<question-id>' for the day's pick.
--                         NOTE: no FK to public.questions — the spec's own
--                         qotd: keying cannot satisfy one; question ids are
--                         validated against the bank in the route instead.
--   tutor_conversations — one chat thread (PLUS history reads these).
--   tutor_messages      — every tutor turn incl. refusals (the SME audit
--                         feed) with token + cost metering per message.
--   tutor_usage_daily   — per-user per-PT-day counters; the cap gate.
--
-- Writes happen ONLY through the service role (routes), like attempts.
-- RLS gives a user read access to their own rows and nothing else.
-- The attempts.mode alignment the spec's Step 0 called for already landed
-- in 0003_attempts_profiles.sql — it is NOT repeated here.

create table public.tutor_explanations (
  question_id    text primary key,               -- bank id, or 'qotd:<bank id>'
  explanation    text not null,
  citation       text,
  model          text not null,
  prompt_version integer not null,
  bank_hash      text not null,                  -- sha256 of the bank record (stem+options+answerIndex+explanation+citation)
  generated_at   timestamptz not null default now()
);

create table public.tutor_conversations (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  cert_scope text,                               -- the cert the thread is scoped to, when set
  created_at timestamptz not null default now()
);
create index tutor_conversations_user_idx on public.tutor_conversations (user_id, created_at desc);

create table public.tutor_messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.tutor_conversations (id) on delete cascade,
  user_id         uuid not null references public.profiles (id) on delete cascade,
  role            text not null check (role in ('user','assistant','system')),
  kind            text not null default 'chat'
                  check (kind in ('chat','explain','plan','reeval','qotd')),
  content         text not null,
  model           text,                          -- null on user rows and on refusals (no provider call)
  input_tokens    integer,
  output_tokens   integer,
  cost_microcents bigint not null default 0,     -- millionths of a cent; $1 = 100,000,000
  refusal_reason  text,                          -- cap | scope | ungrounded | prediction | exam-content | injection | off-topic | ahj-ruling | validator | disabled | budget
  created_at      timestamptz not null default now()
);
create index tutor_messages_user_idx on public.tutor_messages (user_id, created_at desc);
create index tutor_messages_convo_idx on public.tutor_messages (conversation_id, created_at);

create table public.tutor_usage_daily (
  user_id         uuid not null references public.profiles (id) on delete cascade,
  day             date not null,                 -- America/Los_Angeles calendar day
  chat_messages   integer not null default 0,
  plan_syntheses  integer not null default 0,
  primary key (user_id, day)
);

-- ---------- cap counters: atomic increment-before-provider-call ----------
-- A single statement either increments (returning the new count) or, when
-- the cap is already reached, updates nothing and returns no row — so two
-- racing requests can never both pass the gate (audit battery E3).
create or replace function public.tutor_consume_chat(uid uuid, p_day date, cap integer)
returns integer language plpgsql security definer set search_path = public as $$
declare new_count integer;
begin
  insert into public.tutor_usage_daily (user_id, day, chat_messages)
  values (uid, p_day, 1)
  on conflict (user_id, day) do update
    set chat_messages = public.tutor_usage_daily.chat_messages + 1
    where public.tutor_usage_daily.chat_messages < cap
  returning chat_messages into new_count;
  return new_count;  -- null = cap reached, nothing consumed
end $$;

create or replace function public.tutor_consume_plan(uid uuid, p_day date, cap integer)
returns integer language plpgsql security definer set search_path = public as $$
declare new_count integer;
begin
  insert into public.tutor_usage_daily (user_id, day, plan_syntheses)
  values (uid, p_day, 1)
  on conflict (user_id, day) do update
    set plan_syntheses = public.tutor_usage_daily.plan_syntheses + 1
    where public.tutor_usage_daily.plan_syntheses < cap
  returning plan_syntheses into new_count;
  return new_count;
end $$;

-- Refund a consumed slot when a provider call fails outright (timeout/5xx
-- after retries): the student never got an answer, so the message must not
-- bill against their cap. Floors at zero.
create or replace function public.tutor_refund_chat(uid uuid, p_day date)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.tutor_usage_daily
    set chat_messages = greatest(chat_messages - 1, 0)
    where user_id = uid and day = p_day;
end $$;

create or replace function public.tutor_refund_plan(uid uuid, p_day date)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.tutor_usage_daily
    set plan_syntheses = greatest(plan_syntheses - 1, 0)
    where user_id = uid and day = p_day;
end $$;

-- ---------- Row-Level Security ----------
alter table public.tutor_explanations enable row level security;
alter table public.tutor_conversations enable row level security;
alter table public.tutor_messages enable row level security;
alter table public.tutor_usage_daily enable row level security;

-- The explanation cache is shared content, but it is only ever read through
-- the API route AFTER the caller's entitlement to that question is proven —
-- there is deliberately no client select policy. (Service role bypasses RLS.)
create policy "own tutor conversations read" on public.tutor_conversations
  for select using (auth.uid() = user_id);
create policy "own tutor messages read" on public.tutor_messages
  for select using (auth.uid() = user_id);
create policy "own tutor usage read" on public.tutor_usage_daily
  for select using (auth.uid() = user_id);
