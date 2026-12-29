-- 0021_member_export_requests.sql
-- Own-data export REQUESTS (Phase 2 Lane C, Oct 20, 2026 boundary;
-- Account Deletion Spec §4, B-X1/B-X2).
--
-- The settled boundary (Eric, Oct 20, 2026, 20:40 PDT): personal-data
-- export is a privacy/exit right exercised BY REQUEST — fulfilled by
-- hand through the HereToHelp path (HereToHelp@thepreventiondesk.com).
-- In-product, a member can only START a request; the data itself never
-- downloads from a product surface. The one sanctioned in-product
-- export is the member-built resume document, which this migration
-- does not touch.
--
-- This table is the request ledger behind that initiation:
--
--   * member_export_requests — one row per request: who asked (the
--     account id + the account email, copied at request time so the
--     fulfillment path can reply even if the address later changes),
--     when, and its fulfillment status. The row carries NO member data
--     payload — fulfillment assembles the export by hand from the
--     member's records at fulfillment time, under the standing
--     bank-content fence (scores/domains/dates only — never stems,
--     keys, or rationales; bank content is not member data, by request
--     or otherwise).
--
-- Access posture (house pattern, 0009 lineage): RLS ENABLED with NO
-- policies. Every read/write rides the service role through
-- lib/exportrequest.server.ts via /api/member/export-request, which
-- takes the caller's identity from the server access seam
-- (lib/entitlements.server.ts), never from the request payload.
--
-- Deletion: user_id cascades from auth.users, so account deletion
-- removes a member's request records with the rest of their data.
--
-- SITTING: NOT RUN anywhere as of this writing (Phase 2 Lane C,
-- Oct 20, 2026 — file only, per the house pattern). DEV-rehearsed
-- only (see the lane build record); production
-- (pxxcdevkijadvrewuqur) runs at the sitting. Run order: after 0020.
-- Until it runs, production reads/writes fail soft in
-- lib/exportrequest.server.ts (reads degrade to the not-yet-requested
-- state; writes report failure so the card never claims a request was
-- filed when it wasn't).

begin;

create table if not exists public.member_export_requests (
  id           text primary key,
  user_id      uuid not null references auth.users (id) on delete cascade,
  email        text not null,
  requested_at timestamptz not null default now(),
  status       text not null default 'requested'
               check (status in ('requested', 'fulfilled'))
);

alter table public.member_export_requests enable row level security;

create index if not exists member_export_requests_user_idx
  on public.member_export_requests (user_id, requested_at desc);

comment on table public.member_export_requests is
  'Own-data export request ledger (Oct 20, 2026 boundary): in-product surfaces only INITIATE a request; fulfillment is by hand through HereToHelp. Rows carry who/when/status only — never a member data payload. Service-role only (RLS on, no policies); writes ride lib/exportrequest.server.ts.';

commit;
