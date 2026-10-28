-- 0043 — diagnostic_sessions.route_edition (Sprint 2024 Route, Run #9)
--
-- The sprint route (2021 | 2024 Fire Inspector Sprint) is a property
-- of the enrolment, stated in the data (Eric's ruling, Oct 26, 2026:
-- two edition-locked routes; wrong-year buyers move routes, never
-- mix). Existing rows are 2021 — the only route built when they were
-- enrolled — so the column defaults to 2021.
--
-- STAGED, NOT APPLIED. Apply at the sitting, in order, after 0042.
-- Until then the dev face (diagnostic-sessions.json) carries the
-- field, and production writes log best-effort failures without
-- failing a completed run (lib/diagnostic.server.ts posture).

alter table public.diagnostic_sessions
  add column if not exists route_edition integer not null default 2021
    check (route_edition in (2021, 2024));
