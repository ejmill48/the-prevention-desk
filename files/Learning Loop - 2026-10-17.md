# The Learning Loop — how the Desk learns from its users
Eric's directive, Oct 17, 2026: "As the page is working. Learn from what users
are doing. Take that information to evolve and correct."

Standing system, owned by the Desk Manager (Watchers + Monday Keeper). It
activates the day the site goes live — there are no users to learn from yet.

## What we watch (aggregate, privacy-respecting)
1. **Traffic & funnel** (GoatCounter — already chosen; no cookies, no ad
   tracking): pages → sample starts → sample completions → report saves →
   buy clicks → checkouts → sales. Where people drop off is where we work.
2. **Question performance** (from graded runs, aggregated and anonymized):
   per-question attempt/miss rates. A question almost everyone misses is
   either a genuinely hard topic (teach it better) or a bad question
   (fix or retire it) — both are corrections worth making.
3. **Product signals**: which games get replayed, which decks stall, QOTD
   streak breaks, Desk Check domain patterns across users (the weakest
   domain across ALL students tells us where the next content goes).
4. **User-raised flags**: a "Flag this question" control on practice items
   sends the item + the user's note straight into the SME review queue.
   Customers become accuracy scouts; every flag gets a human decision.
5. **Tutor signals** (Ask the Desk, in launch scope): sampled conversations
   reviewed for grounding quality; repeated questions the tutor can't answer
   from our material = content gaps, in students' own words.
6. **Support inbox** (HereToHelp@): recurring confusion is a page bug until
   proven otherwise.

## The loop (cadence)
- **Daily (Watchers):** errors, broken funnels, checkout failures, flag-queue
  arrivals — correctness problems surface same-day, silently unless red.
- **Weekly (Monday Keeper):** a behavior digest joins the Keeper run —
  funnel movement, top flagged/missed questions, engagement highs/lows —
  with proposed changes deposited in the evolution backlog as DRAFTS.
- **Monthly:** item-analysis pass over the banks (miss-rate outliers to the
  SME), a funnel review, and one prioritized evolution build.

## Gates do not move
Learning PROPOSES; Eric still disposes. Publishing, prices, and customer
contact stay behind his approval exactly as the Desk Manager gates say.
Learning data never gets sold, never feeds ad profiling, and is reported to
Eric in aggregate. Privacy policy at launch discloses the analytics + the
aggregation in plain language.

## Pre-launch instrumentation (BUILT Oct 18, 2026 — dormant until go-live)
- GoatCounter funnel events, defined once per surface family:
  - Webapp: `webapp/lib/analytics.ts` (`pdEvent` + loader; code from
    `NEXT_PUBLIC_GOATCOUNTER_CODE`, unset today → nothing loads, nothing
    fires) + `components/AnalyticsLoader.tsx` mounted in the root layout.
    Events wired: `quiz-start` / `quiz-complete` (QuizEngine, per
    cert/mode), `buy-click` + `checkout-start` (BuyButton, per product).
  - Static site + app: `analytics.js` in both trees carries
    `window.pdEvent(name)` (no-op while `PD_ANALYTICS_CODE` is '') and a
    delegated click listener counting `buy-click` on every buy/checkout
    link. Pageviews on all surfaces already ride the dormant loader.
- "Flag this question" control on the webapp post-run review
  (`components/FlagQuestion.tsx`) → `POST /api/questions/flag` (session
  required; question id validated against the shipped banks; note ≤500
  chars) → `lib/flags.server.ts` → `public.question_flags` (migration
  0007: RLS enabled, zero policies, service-role write only). End-to-end
  proof Oct 18: anonymous 401, unknown id 400, valid flag persisted.
  Migration 0007 joins the launch-sitting run list (after 0006).
  The static surfaces' samples are keyless by design (F3), so the flag
  control lives where identity + the SME queue exist: the webapp.
- Aggregated per-question stats: `webapp/scripts/learning-loop-digest.mjs`
  — dev mode aggregates the local store (domain rollup + flag queue;
  per-question miss rates are production-only data and the script says
  so), production mode prints the SQL (attempt_answers miss rates with a
  minimum-attempts floor, flag queue, domain rollup) for the Keeper's
  §5c digest. Tutor sampling was already built
  (`scripts/tutor-sme-export.mjs`).
- Still dormant by the activation rule above: nothing counts, fires, or
  collects until the GoatCounter code + `NEXT_PUBLIC_GOATCOUNTER_CODE`
  are set at the launch sitting.

## Related: Competitor & Evolution Watch
This loop learns from our own users. Its market-facing twin — the
**Competitor & Evolution Watch** (Desk Manager.md, added Oct 17, 2026 on
Eric's directive to keep scanning competitors and keep making the site
better) — runs a weekly competitor pulse inside the Monday Keeper, a
monthly full sweep refreshing the Competitive Run-Through, and same-day
event notes on closures, acquisitions, price moves, or new NFPA-1030 CFI
entrants. Both systems deposit proposals in the same evolution backlog
under the same gates: learning proposes, Eric approves; nothing changes
on data alone, ours or theirs.
