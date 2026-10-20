# Study Notes - 2026-10-15 - Side business — The Prevention Desk exam products
<!-- studying-run-start: 2026-10-16T03:04:44Z -->

## Goal state at this pass

- Goal `goal_d678ca896028` (slug `side-business-red-tag-prep-exam-products`), category money, status active. Current state per `user_goal.get`: "Site and app are feature-complete and verified live twice; launch awaits Eric's setup-and-pay sitting."
- The goal was created 2026-10-15 and has no prior study notes and no prior briefs — `agent_notes/` and `briefs/` for this goal are both empty. This is the first study note.
- Business shape (unchanged all day): The Prevention Desk, sole proprietor, agent-operated (~90–95% Slappy) with Eric as accuracy reviewer at roughly 1 hr/week. Phase 2 (permit-package QC service) only after written Boeing COI clearance; Phase 3 (builder pre-final fire walkthroughs) bolts onto that client base. Target: first revenue within 4–8 weeks of launch, growing toward $1,000+/mo by month 12.

## Already Covered in Main Chat

- Eric approved and named the business (The Prevention Desk over the working name Red Tag Prep) and delegated setup on Oct 15, 2026 ("Set what's best to do" / "Trust you").
- Eric directed the overnight build on Oct 15–16, 2026 ("keep going back and forth all night until it's perfect… make it more efficient, fun, interactive… add pages if needed… review items most desired by users") and received incremental build/cross-review reports through the night.
- Eric cut the free samples from 50 questions to 15 on Oct 16, 2026, and directed that games/questions be rewritten to real exam difficulty instead of child-level obvious answers; pulling actual exam questions was declined (secure/copyrighted material, cert-loss and brand-trust risk).
- Eric decided the refund policy on Oct 15, 2026: refund only if purchased and never downloaded/accessed, within 14 days; once accessed, sale is final.
- Eric set the PLUS terms: no monthly option, term-locked 3 mo $45 / 6 mo $75 / 1 yr $120.
- Eric stated on Oct 16, 2026: "I'll set up and pay for everything once website and app are where we want it and ready to go live" — no setup or payment until readiness, then one sitting.
- Eric set the Oct 16, 2026 sync rule: any update or change made to the website must also be made to the app build.
- Eric asked for fabricated reviews on Oct 15, 2026 and was declined (FTC fake-review rules); a permission-based First Reader Program was built instead.

## What changed on Oct 15–16, 2026

### Build state — overnight program closed out

The goal timeline entry at 2026-10-16T02:57:10Z records the overnight program as completed: site at 33 pages plus the app, feature-complete for launch readiness, final preview verified live twice (8/8 then 5/5 checks), suites green (site QA all-pass, app tests 34/34). Shipped in that round, all through one pipeline (`python3 ~/workspace/tmp-build/build_all.py`: generators → webapp import → site QA → app tests → baked visitor/member/PLUS views + app copy → rebuilt ZIPs, stopping at the first red step):

- New site pages: `flashcards.html` (six 15-card decks, flip → answer + why + citation, Know it / Still learning sort with learning-pile re-run, `?deck=` deep links) and `study-plan.html` (interactive 8-week FI-II plan, 33 checkbox tasks, Week 1 open, Weeks 2–8 member-locked, localStorage progress).
- App additions: readiness dashboard (per-domain mastery + 5-state plain-language verdict from run history), 8-deck flashcard picker, "Your misses" review per run, weakest-domain 10-question drill, real QOTD streak, pause/resume on all timed modes.
- Pause honesty rule on both surfaces: a paused Exam Sim is labeled practice-not-a-verdict, and in the app paused Sims are excluded from readiness averages and domain mastery.
- Cross-review catches worth remembering: raw VERIFY-flag text leaking onto flashcards/EMT stems (fixed — study surfaces render clean citations; flags live only in masters and draft review copies); a build-pipeline bug that silently emptied the app folder (fixed read-before-write, plus a zero-byte guard); the Guides Bundle price confirmed as $110 by verbatim live quote after two extraction artifacts made it look missing; timed-bank answer bias rebalanced (was 54% correct at position B).

### Decisions locked during the day (do not re-ask)

- Pricing restructure (Oct 15, 2026): Guide $79, System $129 anchors; Guides Bundle $110; Systems Bundle $180; Full Career Track $249; All-Access $459; owner ladder (next guide $49 / system $99 for existing owners); crew packs 5 seats $449 / 10 seats $799; Sprint $189.
- Samples are 15 questions, drawn proportionally by domain from the untouched 50-question masters; Exam Sim stays 50 questions.
- Payments: Gumroad as merchant of record at launch (keeps ~$86.30 per $100; $100 payout minimum); switch trigger ~$2,500/mo in sales, with Lemon Squeezy (5% + $0.50) as the alternative — and for the full-stack app the recommendation flipped to Lemon Squeezy because it handles PLUS terms and webhooks. Eric makes the final call at his sitting.
- Free/member/paid separation verified by hostile audit: visitor locks hold, free members get the Sprint and starter library only, PLUS unlocks the Exam Sim and PLUS prices; in the dev-mode full-stack app, no-entitlement requests returned zero questions and answer keys never reached the browser (server-side grading).

## What actually remains before revenue — in gate order

1. **Eric's citation review (the real launch gate).** `files/Review Checklist - VERIFY Flags by Cluster.md`: 86 flagged questions across the six 50-question masters (FI-II 18, FI-I 23, CFI-I 25, FF-I 3, FF-II 4, EMT 13), in 16 clusters, all still marked open; the delivered 15-question samples carry 41 of those flags. The flags are almost entirely citation pinpoints, not answer disputes. The checklist says FI-II and FI-I gate the first public launch and orders FI-II first (cluster F1 = nine 2021 IFC Chapter 1 §§104–111 pinpoints, one book-open sitting). The Launch Sitting Checklist phrases the gate slightly more narrowly — "Only the FI-II pack's flags gate the first free sample going public" — so the next agent should not collapse the two: FI-II gates the first sample, FI-II + FI-I gate the launch as the review checklist frames it.
2. **Eric's launch sitting (~$70, ~20–30 min, his taps only).** Per `files/Launch Sitting Checklist.md`: (1) free IRS EIN, (2) WA Business License via My DOR $55 ($50 + $5 trade name), (3) domain thepreventiondesk.com ~$15/yr (availability confirmed only at the registrar), (4) Gumroad account with EIN + payout details, (5) free-tier hosting/email accounts, email footer PO Box 12333, Everett, WA. His Oct 16 condition for this sitting — site and app "where we want it and ready to go live" — is now met per the 02:57 goal entry, so this sitting is the next user-facing ask.
3. **Stale launch checklist — refresh before the sitting.** The Launch Sitting Checklist still describes publishing a "9-page site" and cites 73 review flags; both are superseded (33 pages; 86 flags per the clustered checklist). It should be corrected before Eric works from it, or he will be handed numbers the build has already moved past — exactly the kind of stale-figure error he has corrected before on other goals.
4. **Stale hosted app artifact.** The hosted `prevention-desk-app` artifact predates the review rounds and is stale; the current app lives in the baked pipeline output and the Next.js full-stack build (compiles clean, Supabase auth/db with server-enforced locks, 350 structured questions; launch flip documented as a 7-step README). Do not point Eric at the hosted artifact as current.
5. **Open decisions that do NOT block Wave 1:** CFPS premium pricing ($99/$149 vs flat $79/$129), Gumroad-vs-Lemon-Squeezy final pick, HazMat $29 mini-guide, simpler-launch storefront. The goal timeline's 19:51 entry still describes PLUS as "$15/mo, $120/yr" — that wording is superseded by Eric's later term-locked PLUS decision ($45/$75/$120, no monthly); treat the timeline entry as historical, not current pricing.
6. **Round 3 backlog** (from `files/Most Desired - User Research & Backlog.md`): spaced resurfacing of the Still-learning flashcard pile (1/3/7-day Leitner-style returns), an accessibility pass, and PWA cache-version discipline in the launch checklist. The backlog's ranked user desires (readiness verdict, flashcards with active recall, mobile micro-learning, honest timed exams, feedback with citations) are now all built at least in v1 — the remaining gap it names is site-side mastery display once accounts exist (Phase 2).

## Support implications for the next pass

- Surface Eric's waiting items as one ordered list: (a) FI-II cluster F1 review sitting, (b) launch sitting, (c) the four non-blocking decisions. Nothing else on this goal needs him.
- Keep the site↔app sync rule on every future change; a site-only fix is an incomplete fix by his definition.
- Never re-present settled pricing (bundles, PLUS terms, refund policy) as open questions; the open list above is exhaustive as of this pass.
- Evidence quality note: everything in this note traces to the goal timeline, goal files read directly, and the run's conversation handoff. No external market or competitor verification was done in this study pass, and none was needed — the day's movement was internal build state, not market facts.

## Research Trajectory

### External sources viewed
- None opened this pass. The study question was build/decision state, which lives entirely in the goal record and goal files; external claims (Gumroad/Lemon Squeezy fees, IRS/My DOR costs) were carried from the Oct 15, 2026 verified work recorded in the goal files, not re-verified today.

### Prior trajectories reviewed
- None exist — this goal has no prior study notes (repetition search over `agent_notes/` and `briefs/`, both empty, for keyword variants "flashcard", "readiness dashboard", "launch sitting", and "VERIFY flags review" returned zero hits; filenames in both directories also listed and empty).

### Scaffolds and support tactics
- Goal read via `user_goal.get` (goal_d678ca896028): full timeline used, especially the 2026-10-16T02:57:10Z overnight-completion entry and the 2026-10-15T19:51:23Z pricing entry (flagged above as partially superseded on PLUS wording).

### Connected user data
- `files/Launch Sitting Checklist.md` — the 5-tap sitting, ~$70 total, and its own stale figures (9-page site, 73 flags) identified against the newer build state.
- `files/Review Checklist - VERIFY Flags by Cluster.md` (first 60 lines + tracker) — 86 flags, 16 clusters, FI-II/FI-I gating order, cluster F1 detail.
- `files/Most Desired - User Research & Backlog.md` (first 80 lines) — ranked user desires mapped to build state; source of the Round 3 items.

### Image references checked
- None relevant to this pass.

### User context and memory
- Run handoff from chunks 1–3 (conversation evidence 2026-10-15 to 2026-10-16T02:45Z): full Prevention Desk evolution — pricing restructure, refund decision, sample cut to 15, question-quality rewrite, tier-view audits, profile system, full-stack verification, cross-review loop, and Eric's "set up and pay once ready" condition.
- `muse.context_fetch` (conversation) for the window since the last run: the Prevention Desk work ran in side chats, so the main-chat window shows no additional Prevention Desk turns beyond what the handoff and goal timeline already carry.
- MEMORY.md standing context: Prevention Desk entries of Oct 15–16, 2026 (business approval, refund policy, sync rule, overnight program) — consistent with the goal record.

### Searches skipped or unavailable
- Web search skipped: no fast-moving external fact would change today's ruling; fee and filing-cost figures were verified on Oct 15, 2026 and are less than a day old.
- Side-chat transcripts for the business/app chats were not fetched directly; their content reached this pass through the run handoff and the goal timeline, which agree with each other.
