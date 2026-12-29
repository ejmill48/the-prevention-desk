-- The Prevention Desk — initial schema (Supabase / Postgres)
-- Eric's account spec (Oct 15, 2026):
--   * Accounts persist: email + password sign-in (passwords hashed by Supabase Auth — never stored readable, never in this DB).
--   * Profiles are editable: display name + target certifications.
--   * Every account is labeled FREE MEMBER or PAID (derived from entitlements — never hand-set).
--   * A free account must never reach paid content: enforced here (RLS) AND by server-side grading,
--     not by hiding things in the UI.
-- Applied at the Phase 2 gate (Eric's Supabase account). Until then this file is the blueprint.

create extension if not exists pgcrypto;

-- ---------- profiles (1:1 with auth.users) ----------
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text not null,                       -- mirror of auth email for display; auth is the source of truth
  display_name  text not null default '',
  target_certs  text[] not null default '{}',        -- e.g. {'fi2','cfi'} — the certs they're working toward (editable)
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- auto-create a profile row when someone signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end $$;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- ---------- catalog ----------
create table public.products (
  slug        text primary key,                      -- 'fi2-guide', 'plus-1yr', 'career-track', ...
  name        text not null,
  kind        text not null check (kind in ('packet','bundle','plus_term','crew','sprint')),
  price_cents integer not null,
  term_days   integer                                -- PLUS terms only; null = permanent ownership
);

-- ---------- entitlements: the ONLY source of "what this user may open" ----------
create table public.entitlements (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  product_slug text not null references public.products (slug),
  source       text not null check (source in ('purchase','admin','promo')),
  order_id     text,                                 -- payment-processor order id (written by webhook only)
  starts_at    timestamptz not null default now(),
  expires_at   timestamptz,                          -- null = never (owned packets)
  created_at   timestamptz not null default now()
);
create index entitlements_user_idx on public.entitlements (user_id);

-- tier resolution: 'plus' if an unexpired PLUS entitlement exists, else 'member' for any signed-in user.
-- Packet ownership is checked per product via has_product().
create or replace function public.is_plus(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from entitlements e join products p on p.slug = e.product_slug
    where e.user_id = uid and p.kind = 'plus_term'
      and e.starts_at <= now() and (e.expires_at is null or e.expires_at > now())
  );
$$;
create or replace function public.has_product(uid uuid, slug text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from entitlements e
    where e.user_id = uid and e.product_slug = slug
      and e.starts_at <= now() and (e.expires_at is null or e.expires_at > now())
  );
$$;

-- ---------- orders (mirror of the payment processor; written by webhook only) ----------
create table public.orders (
  id           text primary key,                     -- processor order id
  user_id      uuid references public.profiles (id),
  product_slug text references public.products (slug),
  amount_cents integer not null,
  status       text not null,                        -- paid / refunded / disputed
  raw          jsonb,
  created_at   timestamptz not null default now()
);

-- ---------- question bank (imported from webapp/data/questions/*.json) ----------
create table public.questions (
  id            text primary key,                    -- 'fi2-001'
  cert          text not null,                       -- fi1 fi2 cfi ff1 ff2 emt
  domain        text not null,
  subsection    text,
  stem          text not null,
  options       text[] not null,
  answer_index  integer not null,                    -- server-side only for paid banks (see RLS note)
  explanation   text not null,
  citation      text,
  access        text not null check (access in ('free','member','paid')),
  flagged       boolean not null default false,      -- carries a VERIFY flag
  review_status text not null default 'pending' check (review_status in ('pending','verified','retired'))
);

-- ---------- attempts ----------
create table public.attempts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  cert          text not null,
  mode          text not null check (mode in ('sprint','sim','mini','game','drill')),
  total         integer not null,
  correct       integer not null,
  scaled_score  integer,                             -- Exam Sim: scaled to the 75-pass readout
  domain_scores jsonb not null default '{}',
  started_at    timestamptz not null default now(),
  finished_at   timestamptz
);
create table public.attempt_answers (
  attempt_id   uuid not null references public.attempts (id) on delete cascade,
  question_id  text not null references public.questions (id),
  chosen_index integer not null,
  correct      boolean not null,
  primary key (attempt_id, question_id)
);

-- ---------- Row-Level Security ----------
alter table public.profiles enable row level security;
alter table public.entitlements enable row level security;
alter table public.orders enable row level security;
alter table public.questions enable row level security;
alter table public.attempts enable row level security;
alter table public.attempt_answers enable row level security;
alter table public.products enable row level security;

-- profiles: you can read and edit ONLY your own (display name + target certs are the editable fields)
create policy "own profile read"   on public.profiles for select using (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id)
  with check (auth.uid() = id);

-- entitlements & orders: read your own; writes happen only via the webhook's service role (bypasses RLS)
create policy "own entitlements read" on public.entitlements for select using (auth.uid() = user_id);
create policy "own orders read"       on public.orders for select using (auth.uid() = user_id);

-- products: public catalog
create policy "catalog read" on public.products for select using (true);

-- questions: free → anyone; member → any signed-in user; paid → PLUS members (practice layer)
-- or owners of a packet covering that cert. NOTE: paid-bank answer_index is additionally
-- withheld at the API layer — grading happens in a server route, answers never ship to the browser.
create policy "questions by access" on public.questions for select using (
  access = 'free'
  or (access = 'member' and auth.uid() is not null)
  or (access = 'paid' and (public.is_plus(auth.uid())
        or public.has_product(auth.uid(), cert || '-system')
        or public.has_product(auth.uid(), 'all-access')
        or public.has_product(auth.uid(), 'career-track')))
);

-- attempts: yours only, full stop
create policy "own attempts" on public.attempts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own attempt answers" on public.attempt_answers for all
  using (exists (select 1 from public.attempts a where a.id = attempt_id and a.user_id = auth.uid()))
  with check (exists (select 1 from public.attempts a where a.id = attempt_id and a.user_id = auth.uid()));
