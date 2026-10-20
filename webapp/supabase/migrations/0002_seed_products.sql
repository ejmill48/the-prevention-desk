-- The Prevention Desk — 0002: catalog seed + RLS alignment
--
-- WHY THIS FILE EXISTS: public.entitlements.product_slug and
-- public.orders.product_slug both FOREIGN KEY to public.products (slug),
-- and 0001 creates that table EMPTY. The production webhook grant path
-- (webapp/lib/store.server.ts, service role) inserts entitlement + order
-- rows on every purchase — without this seed, every insert violates the FK
-- and a paid buyer would silently receive nothing. Run AFTER 0001_init.sql
-- in the Supabase SQL editor at the launch sitting. Idempotent: safe to
-- re-run (later price/name changes are made in lib/products.ts first, then
-- reflected here).
--
-- Prices are whole-dollar catalog facts from webapp/lib/products.ts
-- (Eric, Oct 15–17, 2026), stored as cents. All 37 slugs:
--   18 per-cert packets (6 certs x guide / system / system-upgrade)
-- + fi2-guide-upgrade, guides-bundle, systems-bundle, career-track,
--   all-access, fi2-exam-room-kit, ff1-exam-room-kit, emt-voucher-bundle,
--   byob-2, byob-3, byob-4, byob-5, byob-6, plus-3mo, plus-6mo, plus-1yr,
--   crew-5, crew-10, sprint.
-- (ff1-exam-room-kit added Oct 17, 2026 by the Packet Integration — the
-- FF-I mirror of the FI-II Kit, ruled in Eric's Desk Packet.)
-- (byob-4/5/6 added Oct 17, 2026 by the BYOB tiered extension — Eric's
-- "the more you buy, the more you save" pick-count ladder.)
-- At launch 29 get Lemon Squeezy variants (BYOB x5, crew x2 and Sprint
-- are deferred — fulfillment is manual/none until then — and the EMT
-- Voucher Bundle's variant stays inactive until the store goes live; its
-- EMT gate opened Oct 17, 2026 with Assembly A); the seed still covers
-- all 37 so the FK holds whichever variant goes live first.
--
-- ALSO IN THIS FILE (RLS alignment): the 0001 "questions by access" policy
-- omits 'systems-bundle', which webapp/lib/entitlements.ts canAccessSystem()
-- honors (Systems Bundle owners get both ICC Exam Systems). The policy is
-- recreated below with that slug added, so Postgres and the app-layer
-- predicates agree exactly. (Answer keys stay withheld at the API layer
-- regardless — see /api/grade.)

insert into public.products (slug, name, kind, price_cents, term_days) values
  -- Firefighter I (ff1)
  ('ff1-guide',          'Firefighter I — Study Guide + Flashcards',                    'packet',    5900, null),
  ('ff1-system',         'Firefighter I — Exam System',                                 'packet',    9900, null),
  ('ff1-system-upgrade', 'Firefighter I — Exam System (Guide Owner Upgrade)',           'packet',    6900, null),
  -- NREMT EMT (emt)
  ('emt-guide',          'NREMT EMT — Study Guide + Flashcards',                        'packet',    5900, null),
  ('emt-system',         'NREMT EMT — Exam System',                                     'packet',    9900, null),
  ('emt-system-upgrade', 'NREMT EMT — Exam System (Guide Owner Upgrade)',               'packet',    6900, null),
  -- Firefighter II (ff2)
  ('ff2-guide',          'Firefighter II — Study Guide + Flashcards',                   'packet',    5900, null),
  ('ff2-system',         'Firefighter II — Exam System',                                'packet',    9900, null),
  ('ff2-system-upgrade', 'Firefighter II — Exam System (Guide Owner Upgrade)',          'packet',    6900, null),
  -- ICC Fire Inspector I (fi1)
  ('fi1-guide',          'ICC Fire Inspector I — Study Guide + Flashcards',             'packet',    5900, null),
  ('fi1-system',         'ICC Fire Inspector I — Exam System',                          'packet',    9900, null),
  ('fi1-system-upgrade', 'ICC Fire Inspector I — Exam System (Guide Owner Upgrade)',    'packet',    6900, null),
  -- ICC Fire Inspector II (fi2)
  ('fi2-guide',          'ICC Fire Inspector II — Study Guide + Flashcards',            'packet',    5900, null),
  ('fi2-system',         'ICC Fire Inspector II — Exam System',                         'packet',    9900, null),
  ('fi2-system-upgrade', 'ICC Fire Inspector II — Exam System (Guide Owner Upgrade)',   'packet',    6900, null),
  -- NFPA CFI (cfi)
  ('cfi-guide',          'NFPA Certified Fire Inspector (CFI-I) — Study Guide + Flashcards', 'packet', 5900, null),
  ('cfi-system',         'NFPA Certified Fire Inspector (CFI-I) — Exam System',         'packet',    9900, null),
  ('cfi-system-upgrade', 'NFPA Certified Fire Inspector (CFI-I) — Exam System (Guide Owner Upgrade)', 'packet', 6900, null),
  -- Owner ladder
  ('fi2-guide-upgrade',  'ICC Fire Inspector II — Study Guide (Inspector I Owner Price)', 'packet',  3900, null),
  -- Bundles
  ('guides-bundle',      'Guides Bundle — Inspector I + II Study Guides',               'bundle',    8200, null),
  ('systems-bundle',     'Systems Bundle — Inspector I + II Exam Systems',              'bundle',   11900, null),
  ('career-track',       'Full Career Track — Inspector I + II, Guides + Systems',      'bundle',   18700, null),
  ('all-access',         'All-Access Pass — all 12 packets',                            'bundle',   49900, null),
  ('fi2-exam-room-kit',  'ICC Fire Inspector II — Exam Room Kit',                       'bundle',   16900, null),
  ('ff1-exam-room-kit',  'Firefighter I — Exam Room Kit',                               'bundle',   16900, null),
  ('emt-voucher-bundle', 'NREMT EMT — Voucher Bundle (Guide + Exam System + Exam Voucher)', 'bundle', 22900, null),
  ('byob-2',             'Build Your Own Bundle — any 2 packets',                       'bundle',   11900, null),
  ('byob-3',             'Build Your Own Bundle — any 3 packets',                       'bundle',   16900, null),
  ('byob-4',             'Build Your Own Bundle — any 4 packets',                       'bundle',   21900, null),
  ('byob-5',             'Build Your Own Bundle — any 5 packets',                       'bundle',   26900, null),
  ('byob-6',             'Build Your Own Bundle — any 6 packets',                       'bundle',   31900, null),
  -- PLUS terms (sold at LS as ONE-TIME products — never subscriptions)
  ('plus-3mo',           'Prevention Desk PLUS — 3 months',                             'plus_term', 3900, 90),
  ('plus-6mo',           'Prevention Desk PLUS — 6 months',                             'plus_term', 6500, 180),
  ('plus-1yr',           'Prevention Desk PLUS — 1 year',                               'plus_term', 8900, 365),
  -- Crew packs
  ('crew-5',             'Exam System Crew Pack — 5 seats',                             'crew',     34500, null),
  ('crew-10',            'Exam System Crew Pack — 10 seats',                            'crew',     58900, null),
  -- Sprint
  ('sprint',             'Sprint Challenge — Quarterly Cohort Seat',                    'sprint',   14900, null)
on conflict (slug) do update set
  name = excluded.name,
  kind = excluded.kind,
  price_cents = excluded.price_cents,
  term_days = excluded.term_days;

-- RLS alignment: add 'systems-bundle' to the paid-questions policy so it
-- matches lib/entitlements.ts canAccessSystem() (see header note).
-- Packet Integration (Oct 17, 2026): the two Exam Room Kits and the EMT
-- Voucher Bundle include their cert's Exam System, and canAccessSystem()
-- honors them — the policy gains the matching clauses so a kit or voucher
-- buyer can actually read the paid bank rows their purchase unlocks.
drop policy "questions by access" on public.questions;
create policy "questions by access" on public.questions for select using (
  access = 'free'
  or (access = 'member' and auth.uid() is not null)
  or (access = 'paid' and (public.is_plus(auth.uid())
        or public.has_product(auth.uid(), cert || '-system')
        or public.has_product(auth.uid(), cert || '-exam-room-kit')
        or (cert = 'emt' and public.has_product(auth.uid(), 'emt-voucher-bundle'))
        or public.has_product(auth.uid(), 'systems-bundle')
        or public.has_product(auth.uid(), 'all-access')
        or public.has_product(auth.uid(), 'career-track')))
);
