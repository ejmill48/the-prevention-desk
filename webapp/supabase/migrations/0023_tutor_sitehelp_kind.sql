-- The Prevention Desk — 0023: tutor message kind 'sitehelp'
-- (Talk to Dispatch SITE-HELP scope, ruled by Eric Oct 21, 2026,
-- 15:14 PDT, door behavior amended 15:17 PDT).
--
-- Site-help turns are logged in tutor_messages with kind 'sitehelp'
-- — their own kind, so the SME audit feed, PLUS history, and the
-- study provider's conversation context can keep navigation turns
-- visibly separate from study turns forever (the ruling's "labeled,
-- never blended" requirement, enforced in the data, not just the
-- rendering). 0004's inline CHECK predates the scope; this widens
-- it by exactly one value. Nothing else changes: no new table, no
-- new column, no RLS change (writes already happen only through the
-- service role; a user's read access to their own rows is unchanged
-- and now simply includes their site-help turns).
--
-- Apply order: after 0022, at the launch sitting with the rest of
-- the pending set. Until it applies, production keeps rejecting
-- 'sitehelp' rows — the site-help lane ships WITH this migration in
-- the same sitting bundle, never ahead of it.

alter table public.tutor_messages
  drop constraint if exists tutor_messages_kind_check;

alter table public.tutor_messages
  add constraint tutor_messages_kind_check
  check (kind in ('chat','explain','plan','reeval','qotd','sitehelp'));
