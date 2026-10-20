# Study Notes - 2026-10-16 - Side business — The Prevention Desk exam products
<!-- studying-run-start: 2026-10-17T02:59:05Z -->

## Goal state at this pass

- Goal `goal_d678ca896028` (slug `side-business-red-tag-prep-exam-products`), category money, status active. Per `user_goal.get`, the goal record's own current state still reads "Site and app are feature-complete and verified live twice; launch awaits Eric's setup-and-pay sitting" — accurate in direction, but the goal timeline has not been updated since 2026-10-16T02:57:10Z, so it predates everything below. The live state lives in the Oct 16 daytime/evening work and in MEMORY.md, not in the goal timeline.
- Business shape unchanged: The Prevention Desk, sole proprietor, agent-operated with Eric as accuracy reviewer. Phase 2 (permit-package QC) still requires written Boeing COI clearance; Phase 3 still bolts onto that client base. Target unchanged: first revenue within 4–8 weeks of launch, toward $1,000+/mo by month 12.
- This goal is an outcome/build goal, not a skill-learning goal. The study task plan's teach-mode fields are scheduler metadata here; no observed performance exists, so mastery stays unestimated — do not fabricate a band upgrade from build progress.

## Already Covered in Main Chat

- Eric ordered two across-the-board price cuts on Oct 16, 2026 and approved the tables the main agent applied (cascade #1 to Guide $69 / System $109, then cascade #2 below).
- Eric set the certification order on Oct 16, 2026: Firefighter I → NREMT EMT → Firefighter II → Fire Inspector I → Fire Inspector II → NFPA CFI last.
- Eric ruled the library access model on Oct 16, 2026: free members access free material only; purchased products are stored in the buyer's library, access-only, not downloadable or shareable.
- Eric directed the two chats to cross-audit each other's site and app pages against leading prep brands on Oct 16, 2026 ("We are building a brand. Not just an app or website.").
- Eric removed his own name from all customer-facing copy on Oct 16, 2026: "Dont use Eric Miller. I want it to be built by professionals for professionals."
- Eric supplied the welcome copy verbatim on Oct 16, 2026: "Welcome to The Prevention Desk. We are here to train, advance, and learn — because training never stops."
- Eric approved the Desk Manager build on Oct 16, 2026 ("Yeah make it work. Perfect it.") and the unified one-Question-of-the-Day system the same day.
- Eric directed the perpetual persona review rotation on Oct 16, 2026 ("Keep reviewing it. Review it over and over. Each time look at it in a different perspective.") and later weighted it toward professionals.
- Eric parked all social-media account creation on Oct 16, 2026 until the site and app are live; the earlier unpublished-Facebook-Page plan is superseded.
- Eric added Google Play to the launch plan on Oct 16, 2026; Apple stays web-install (Add to Home Screen), no App Store build.
- The main agent delivered the final pre-launch sweep to Eric on Oct 17, 2026 at 02:49–02:52 UTC: pipeline green, grade gates and webhook checks passing on the bench, and the production entitlement hard gate named explicitly.
- The main agent gave Eric a bullet list of the 11 open decisions and the one-sitting needs on Oct 17, 2026 at 02:54 UTC (message `assistant-msg-3f8bfc06-cfff-4f43-9537-bb686c5885ee`); Eric's rulings on that list are recorded in MEMORY.md as his Oct 16, 2026 evening launch rulings (see below).

## What supersedes the Oct 15 study note

The prior note (2026-10-15) is now stale on pricing, vendor, architecture, and launch sequence. Do not quote its numbers.

### Final pricing — cascade #2 (Eric-directed, applied site + app + webapp + docs)

- Guide $59, Exam System $99, owner ladder: next guide $39, system upgrade $69.
- Guides Bundle $82 (list $118), Systems Bundle $135 (list $198), Career Track $187 (list $316).
- PLUS terms $39 / $65 / $89 (1-year = $7.42/mo effective); crew 5-pack $345, crew 10-pack $589; Sprint $149.
- Build Your Own Bundle: any 2 packets $119 flat, any 3 packets $169 flat, no stacking; a 4th pick is refused toward Career Track / All-Access.
- Pricing posture, verified against competitors the same day: the Desk already undercuts every credible rival (Bluegrass $82.99–$106.49, Couch $75, Pocket Prep $95.99/yr for PLUS-equivalent); dump-tier sites ($9.99–$12.49) are explicitly not chased. The EMT break-even line Eric approved is live on the EMT desk only: Pocket Prep at $15.99/mo vs the $59 one-time EMT Guide breaks even in about 3.7 months.
- Two pre-existing crew-card math errors were found and fixed during the cascade (old "save $196 / $491" figures were wrong even at old prices). Audit standard changed as a result: buy-button checks now verify kind-vs-text, not just price — 52 buy buttons price-checked, 0 mismatches in the final state.

### Eric's launch rulings (Oct 16, 2026 evening, recorded in MEMORY.md)

These close most of the decision list the main agent presented at 02:54 UTC. One caveat is Eric's own record: the answers were read with the CFPS / launch-shelf pair possibly swapped — every answer is sensible under that reading, and it was flagged to him for a one-word correction, so treat that pair as ruled-but-confirmable, not as unruled.

- Tagline confirmed: "Built by professionals. Backed by the code." (no longer an unruled reversible change).
- Payment vendor: Lemon Squeezy (supersedes the prior note's "Gumroad at launch, Eric decides"; Lemon Squeezy keeps about $94.50 per $100 and fits the library/subscription model).
- Business contact email: HereToHelp@thepreventiondesk.com — this also answers the Round 1 P5 finding that training officers had no way to reach the business.
- All-Access expanded to truly all 12 packets: $499, list $948, save $449. The $336 / 8-packet version and its naming tension are retired.
- CFPS pricing decided at the recommended premium: $79 Guide / $119 System (owner price $55 for FI-II/CFI guide owners). The stale $149 placeholder is dead.
- Launch shelf: full catalog on day one (the lean-launch proposal is closed).
- CFI stays last in the certification order; glossary stays member-locked; landing changes approved (sticky phone CTA + trimming overlapping sections, webapp first, static mirrors).
- "Why it matters on the job" rationale field approved as a drafting workstream, FI-II bank first, gated by Eric's review.
- Business address: 5431 95th Pl NE, Marysville, WA — this supersedes the PO Box 12333, Everett placeholder that the prior note and the launch checklist carried for the license and email footers. Clarified the same evening: the address is public — displayed openly (footer of every static and app page, contact-page mailing card, one-pager), not document-only.
- Go-live sequencing: domain first, one step at a time; EIN and accounts are free — do not buy everything at once.

### Architecture change — the front end was rebuilt

- Eric judged the hand-assembled static preview's ceiling real on Oct 16, 2026 and chose Option 1: rebuild the front end on the Next.js webapp foundation. Design-system v2 landed the same evening, the landing page was rewritten, and the BYOB picker and a /calculators route were added to the webapp.
- The durable assets survived the rebuild by design: question banks, packs, pricing law, calculators, and diagnostics are the product; the front end is replaceable skin. Any future "the site looks amateur" complaint should be answered at the design-system layer, not by rebuilding content.
- Process lesson recorded twice on Oct 16: two chats building in the same webapp `.next` directory raced and produced a stale mirror; the rule now is never mirror without a fresh sequential build plus a boot check, and verify claims by verbatim quote, not by extraction.

### Access tiers — strict three-tier model (Eric's ruling, implemented Oct 16)

- Visitors: basic material only — cert pages, QOTD, tips, playable 15-question samples — with everything else as locked teasers naming what members get.
- Free members: the 15-question free packet per certification in their library, plus limited games (six track games, Spot the Violation, Mini-Exam, free 15-card decks), code calculators, Member Sprint, and starter materials.
- PLUS: the full suite — Lookup Racer, Crossword, Word Search, 50-question Exam Sim, archives, full 50-card decks.
- Home page is now the landing/selling page: hero CTAs, a cost-of-failing strip ($320 retake figure), games teaser instead of a playable home game, pricing snapshot including BYOB, and a three-tier "what members get" section.
- A "Start where you are" band was added in the first screenful after a three-journey exercise (academy candidate / nervous EMT student / inspector switcher) found the first two personas probably lost in 10 seconds: three doors (academy → FF-I, EMT class → EMT, switching to prevention → FI-I on-ramp), each landing on that desk's free sample as proof.

### Two critical defects found and fixed on the bench — neither ever reached a customer

1. **VERIFY-flag leak.** The webapp's QOTD/practice surfaces rendered raw flagged citations (86 flagged citations) and 13 EMT question stems carried literal "⚠️ VERIFY — " prefixes; the static generator leaked one flagged citation per cert page through the playable-sample sidecars. Fixed via a webapp citation library plus an unflagged-only QOTD pool, and a generator fix plus a qa.py leak guard (only the banner-marked DRAFT review masters are exempt — masters keep their flags by design). Verified: 0 flags on all 19 webapp routes and every static cert page.
2. **Grading-endpoint entitlement hole (P7 audit).** The webapp grading endpoint had no entitlement check — anyone POSTing could obtain the entire paid bank's answer key and explanations with no account or purchase; the free-sample grading path returned all 50 answers instead of 15. Both fixed at the route; proven 403 without purchase, working with purchase, sample returns exactly 15. This was caught on the bench, never deployed.

### The production hard gate — the single most important launch fact in this note

- The bench passes, but the development entitlement model is an unsigned cookie that is forgeable by design. Per `files/Desk Manager.md` and the final sweep Eric received: entitlements must become server-issued (Supabase) before any real customer touches the system, and the production build must re-prove the 403s and a dead forged cookie. The sweep's inventory confirms no environment keys exist yet, and the dev register / dev-tools exist only in dev mode.
- Also queued for the launch sitting from the Desk Manager security posture: run the dependency audit from a network that can reach the audit endpoint (unreachable from the build VM on Oct 16; runtime dependencies are four first-party packages), add rate limits to the grading and auth endpoints at the host, verify Supabase Row Level Security against the real project with a test account before taking money, and produce a proper 1200×630 share image.
- Security posture otherwise in place: full headers on every webapp route (CSP, clickjack deny, HSTS, no-sniff, referrer, permissions) with the framework header removed, the same header set for the static host, passwords hashed by the auth provider and never in code, paid answers graded server-side and never shipped to the browser, entitlements writable only via signature-verified payment webhook (the webhook fails closed in production and rejected both bad and missing signatures, 401, in the final sweep).

### Standing systems now running the business

- **Desk Manager** (`files/Desk Manager.md`, Eric-approved): Watchers (daily health cron `prevention-desk-daily-health`, ~07:52 AM, silent unless red — pipeline build including the leak guard and price-law audit, webapp compile, "Eric Miller" name census), Keeper (Monday `prevention-desk-weekly-update` extended with integrity sweep, persona error-hunt one surface per week, and review queue), and Gates (never publish without Eric's accuracy pass, never change prices, never contact customers, never spend or deploy). Phase 2 (customer study assistant + adaptive EMT trainer on a paid LLM API) is specced, built after launch. Proof run on Oct 16: build OK, webapp compiles, name census 0.
- **Persona Review Rotation** (`files/Review Rotation.md`): "reviewed and good" is retired; reports are "Round N," never final. Roster P1 30-year-old first-visit man, P2 18-year-old EMT-student girl, P3 45-year-old veteran/career-changer, P4 working inspector / FI-II candidate, P5 training officer, P6 accessibility/older phone, plus P7 professional app builder (auditor) added Oct 16. Every pass includes an empathy round (like / dislike / missing / better-how) before a joint fix brainstorm. Weekly hunts are weighted to professionals: P4 → P5 → P4 → P3 → P4 → P6 → P4 → P1 → P4 → P2. Round 1 and Round 2 findings are already fixed in-round (focus contrast, tap targets, reduced motion, per-seat crew math, prerequisite placement, domain counts on cards, internal "Wave" jargon removed). Still owed: a human screen-reader walk of the quiz engine before launch.
- **Unified QOTD:** one question per day for the whole Desk, same on every surface, drawn from all unflagged master questions (pool N=214). Constants: cert order ff1→emt→ff2→fi1→fi2→cfi, day = UTC day number, EPOCH 20742 (2026-10-16), STEP 89 (coprime, so the draw cycles the full pool before repeating). Past QOTDs live in a PLUS-gated archive baked fresh by each build; the archive starts 2026-10-16 and three fabricated backdated entries (Oct 12–14) were removed as invented history. Day roll is midnight UTC = 5 PM Eric's time. A splitter bug that let banks' "Review summary" tails bleed into Q50 blocks and wrongly exclude 5 clean questions was caught by cross-check and fixed at the root; the two flag implementations now agree 300/300 question-by-question.
- **Backups:** the business workspace is a git repository (4 commits on Oct 16) with generators versioned inside it, plus dated snapshot ZIPs outside the business folder (fresh final snapshot at the sweep). The Monday Keeper adds a weekly commit + snapshot, prunes to the newest 8, and runs a monthly restore drill.

### Diagnostic and calculators — the standout builds, now live on the bench

- Diagnostic gate on all six cert pages plus the app demo: score, verdict, and strongest domain are free; full per-domain rows stay blurred until the visitor saves a free account (writes `pd_diag_<slug>` and the library marker). Labeled honestly as a snapshot, not a prediction.
- Code Calculators page (site nav everywhere; app library section): Occupant Load (IFC Table 1004.5 factors, §1006.3 exits, §1005.3 widths with sprinkler toggle), Extinguisher (NFPA 10 per-A ratings, 11,250 cap, 75 ft travel), Sprinkler (NFPA 13 densities/spacings). Worksheets save to the profile. Parity was verified across two independent engines (business occupancy, 150 factor at 10,000 sf → 67 occupants / 2 exits / 20.1 / 13.4 in both).

### Final pre-launch sweep (Oct 17, 2026, 02:49–02:52 UTC) — green on the bench

Pipeline BUILD OK; site QA plus app tests 40/40; webapp fresh build 24/24 routes returning 200; grade gates 403/403 with the sample returning exactly 15; webhook rejects bad and missing signatures (401 both); PLUS archive serves zero stems to non-members; QOTD identical word-for-word on all surfaces. Censuses: "Eric Miller" 0, VERIFY leaks 0, stale prices ($379/$209/$109) 0, "200 questions" claims 0, leaderboard promises 0, and every use of the word "guarantee" is a negation. The old tagline was purged from six master-bank sign-offs, the app manifest, the welcome-email footer, and three brand documents during the sweep.

## What actually remains before revenue — in gate order

1. **The launch sitting (Eric's taps, ~20–30 min, ~$70 debit plus $25 later).** Updated sequence after his evening rulings: domain first (~$15/yr), free IRS EIN (his SSN enters IRS.gov from his hands only), WA business license in My DOR ($55), Lemon Squeezy signup, and the Supabase/hosting accounts — he does passwords, codes, and final clicks. Google Play's $25 developer fee comes after the domain is live. Debit card for the ~$70 keeps the Oct 23 loan credit re-pull clean. The address on the license and footers is now 5431 95th Pl NE, Marysville, WA per his ruling, not the PO Box.
2. **The production flip and its proofs.** Flip entitlements to server-issued Supabase, re-prove the 403s and a dead forged cookie on the production build, verify RLS with a test account, run the dependency audit from a reachable network, add host rate limits. Nothing takes money before these pass — this is the hard gate, titled as such in the sweep Eric received.
3. **Eric's accuracy review queue (unchanged gate, unchanged numbers).** 86 flagged questions in 16 clusters, FI-II clusters first; the FI-II sample's 5 pinpoint-confirm citation flags (of its 15) are substance-firm but subsection-unconfirmed per the Round 2 P4 pass, and clearing the FI-II clusters retires that. EMT material stays held until the official NREMT test plan is confirmed — that verification is still being chased.
4. **Human screen-reader walk of the quiz engine** — owed from Round 1 (P6), not yet done; automated accessibility fixes (focus rings, tap targets, reduced motion, AA contrast) are in, but they do not substitute for it.
5. **Social launch push — parked, ready.** Launch pack, final plural About/bio copy, username order (@preventiondesk first; @thepreventiondesk on Facebook is already taken by an unrelated page), and profile/cover art are all ready for a single creation-plus-promotion push the moment the site and app are live. Nothing is created before then, per Eric's restated Oct 16 evening instruction.

## Support implications for the next pass

- Do not re-ask any of the 11 decisions Eric ruled on Oct 16 evening; the only soft spot is the possibly-swapped CFPS / launch-shelf pair, which needs at most a one-word confirmation, not a re-presentation of the whole list.
- Do not quote any price from the Oct 15 study note or from pre-cascade goal timeline entries. The pricing law is cascade #2 plus the evening rulings (All-Access $499 all-12, CFPS $79/$119).
- Keep the gates verbatim in any summary to Eric: bench-green is not production-safe until the server-issued entitlement flip is re-proven; no deploy, spend, customer contact, or social creation happens without his tap.
- The FI-II review sitting and the launch sitting are the only two things that need Eric. Order matters: the launch sitting can proceed on his schedule, but the FI-II sample cannot go fully public until his cluster review clears.
- Watch for the daily health cron's first runs (starting Oct 17) and the Monday Keeper: a red watcher result is the one routine item on this goal that warrants interrupting him the same morning.

## Research Trajectory

### External sources viewed
- None opened this pass. Today's movement was internal build state, Eric's rulings, and security verification, all recorded in the goal files, MEMORY.md, and the run's conversation evidence; no external fact would have changed the note or the ruling.

### Prior trajectories reviewed
- `workspace/goals/side-business-red-tag-prep-exam-products/agent_notes/2026-10-15/side-business-red-tag-prep-exam-products.md` — the first study note; used as the baseline this pass supersedes on pricing (Guide $79/System $129 era), vendor (Gumroad-first), address (PO Box 12333), and launch sequence.

### Scaffolds and support tactics
- Goal read via `user_goal.get` (goal_d678ca896028): goal metadata and timeline used, with the timeline's staleness (last entry 2026-10-16T02:57:10Z) named rather than treated as current state.
- `~/workspace/objectives/goals/STUDYING.md` — confirms this goal is in_study, novice band, mastery not yet estimated; no mastery claim is made in this note.

### Connected user data
- `files/Desk Manager.md` — Desk Manager layers and gates, backup policy, security posture, and the launch-hardening list (dependency audit, rate limits, RLS verification).
- `files/Review Rotation.md` — persona roster including P7, empathy pass, protocol, and the professional-weighted weekly hunt cycle.
- Repetition search over `workspace/goals/side-business-red-tag-prep-exam-products/agent_notes/` and `.../briefs/` with keyword variants "Lemon Squeezy," "All-Access," "persona," "Desk Manager," "entitlement," "Built by professionals," "QOTD," "cascade," "$499," and "HereToHelp," plus filename listings of both directories: the briefs directory is empty (no prior brief has ever been sent for this goal), and the only prior note is the Oct 15 note, which contains none of today's pricing, rulings, rotation, or hard-gate material.

### Image references checked
- None relevant to this pass.

### User context and memory
- `muse.context_fetch` (conversation) for the window since the last run (2026-10-16T02:52:36Z → 2026-10-17T03:05:11Z): the Oct 16 morning report, Eric's price-cut, cert-order, and library-rule directives, and the cross-audit/brand directive — all already delivered to or authored by Eric in main chat.
- Run handoff from chunks 1–4 (conversation evidence through 2026-10-17T02:54 UTC): the full Oct 16 build day — price cascades, tier rebalance, VERIFY-leak and grading-endpoint fixes, persona Rounds 1–2, name removal, welcome copy, Desk Manager, unified QOTD, P7 security audit and backups, journey exercise, social parking, the final green sweep, and the 11-decision bullet list presented to Eric.
- MEMORY.md (injected standing context): the Oct 16, 2026 evening launch rulings (tagline, Lemon Squeezy, HereToHelp@thepreventiondesk.com, All-Access $499 all-12, CFPS $79/$119, full catalog, CFI last, glossary locked, landing approved, why-it-matters approved, Marysville business address, domain-first sequencing), the social-parking restatement, the Google Play ruling, and the price-cascade #2 table — consistent with the handoff, and later than the decisions list it answers.

### Searches skipped or unavailable
- Web search skipped: competitor prices and vendor fees were verified during the Oct 16 work itself (less than a day old) and no fast-moving external fact bears on today's ruling.
- Side-chat transcripts for the business and app chats were not fetched directly; their content reached this pass through the run handoff, the goal files, and MEMORY.md, which agree with each other on every material figure used here.
