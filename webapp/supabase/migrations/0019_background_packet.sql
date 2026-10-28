-- 0019_background_packet.sql
-- Background Packet Builder (Oct 19, 2026) — the $39 career tool that
-- organizes a member's REAL personal-history packet in their private
-- record (design + privacy posture: the Background Packet Builder
-- build record, §§1/3/5 — the §3 privacy posture was designed and
-- signed BEFORE build; it is the gate this migration serves).
--
-- Two changes:
--
--   * products.kind widened with 'tool' — the new catalog kind for
--     career tools (hiring-process tools, not exam prep). The
--     background-packet-builder product row rides with it so the
--     webhook can grant it and checkout can resolve it.
--   * career_background_packets — ONE row per member: the member's
--     packet document as a single jsonb document. This is the most
--     sensitive data class the Desk holds: real residences, employment
--     history, references, and disclosures.
--
-- Access posture (house pattern, 0017 lineage): RLS ENABLED with an
-- owner-only SELECT policy ONLY. There are deliberately NO insert,
-- update, or delete policies: a signed-in member can read their own
-- row, but can NEVER write through PostgREST. Every write rides the
-- service role through lib/packet.server.ts, which takes the caller's
-- identity from the server access seam
-- (lib/entitlements.server.ts), never from the request payload.
--
-- Privacy law for this table: packet content is the member's private
-- material at its most sensitive. It is never shared, never shown to
-- another user, never scored, never read by any judge, game system,
-- or entitlement gate (ED-10 separation), and never logged.
-- Minimization is by design: no Social Security number, no
-- driver's-license number, no financial account numbers, and no
-- document uploads are ever collected — the document checklist tracks
-- what the member has gathered; the Desk never receives copies.
-- Export includes the document (the member's own data, TDOC-9
-- pattern); account deletion removes it via the cascade below.
--
-- SITTING: NOT RUN anywhere as of this writing (Background Packet
-- Builder, Oct 19, 2026 — file only). Rehearsal on the DEV project
-- (imautqjkwvabsmsvovqa) is PENDING. Production
-- (pxxcdevkijadvrewuqur) runs at the sitting. Run order: after 0018.
-- Until it runs, production reads/writes fail soft in
-- lib/packet.server.ts (reads degrade to the honest empty state;
-- writes report failure — fail-closed by construction), and the
-- product row simply isn't in the production catalog yet.

begin;

-- (a) Widen the catalog kind check with 'tool'.
alter table public.products drop constraint if exists products_kind_check;
alter table public.products add constraint products_kind_check
  check (kind in ('packet', 'bundle', 'plus_term', 'crew', 'sprint', 'tool'));

-- (b) The product row (mirrors lib/products.ts — the catalog's
-- TypeScript face; price $39 one-time, no PLUS pricing: support tools
-- sit outside the PLUS 10% scope ruling, like crew and sprint).
insert into public.products (slug, name, kind, price_cents, term_days)
values (
  'background-packet-builder',
  'Background Packet Builder — Your Personal-History Packet, Organized',
  'tool',
  3900,
  null
)
on conflict (slug) do update
  set name = excluded.name,
      kind = excluded.kind,
      price_cents = excluded.price_cents;

-- (c) The member's packet document — one row per member.
create table if not exists public.career_background_packets (
  user_id    uuid not null references auth.users (id) on delete cascade,
  doc        jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id)
);

comment on table public.career_background_packets is
  'Background Packet Builder: one row per member — the member''s real personal-history packet document as one jsonb document. The most sensitive class the Desk holds: member-private, never shared, never scored, never read by any judge/game/entitlement gate, never logged. Minimization by design: no SSN, license-number, or account numbers and no document uploads are ever collected. RLS: owner SELECT only — all writes ride the service role via lib/packet.server.ts.';

alter table public.career_background_packets enable row level security;

-- SELECT-own ONLY. No insert/update/delete policies exist on purpose:
-- PostgREST writes by a signed-in user are denied outright, so packet
-- content can only change through the service role in
-- lib/packet.server.ts.
drop policy if exists career_background_packets_select_own on public.career_background_packets;
create policy career_background_packets_select_own on public.career_background_packets
  for select using (auth.uid() = user_id);

commit;
