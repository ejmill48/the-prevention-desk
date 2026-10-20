# The Desk Manager — how The Prevention Desk maintains itself

*Eric approved the full build Oct 16, 2026 ("Yeah make it work. Perfect it."). The manager is three layers. It is NOT an unsupervised AI running the business — it is watchers + a scheduled keeper + hard gates, because this brand's one unforgivable failure is unreviewed content reaching a customer.*

## Layer 1 — Watchers (automatic, no judgment calls)
Deterministic checks with fixed pass/fail answers:
- **Build integrity (daily, pre-launch form):** full site QA suite (links, anchors, anchors-in-badges, price tokens vs the pricing law, answer-position balance, funnel rules, the ⚠️ VERIFY-flag leak guard), app test suite (40 tests), webapp production build compiles. Any red = alert to the main chat the same morning; green = silence (Eric's rule: never report routine no-change results).
- **Post-launch form (flips at the launch sitting):** live URL uptime + key-route status (home, products, a cert page, checkout start), SSL/domain expiry watch (30/14/7-day warnings), error-log spike check (incl. the known /practice/[cert]/system prerender item until fixed), analytics sanity (traffic drop >50% week-over-week = alert), checkout smoke test (test-mode order end-to-end weekly).
- **Per-deploy verification (standing rule):** nothing ships without pipeline QA + app tests + baked-vs-source spot checks + at least one verbatim-quote live verification. Two stale-build incidents on Oct 16 are why this is written down.

## Layer 2 — The Keeper (scheduled agent routine)
Runs as the Monday cron (`prevention-desk-weekly-update`), extended Oct 16:
1. **Official-source watch:** re-check ICC/NFPA for exam/code/eligibility changes vs the state snapshot; verified changes get dated update entries; stale claims elsewhere are FLAGGED to Eric, never silently rewritten.
2. **Content rotation:** new Tip of the Week, weekly crossword/word-search rotation (generated + crossing-verified; a failed generation keeps the old puzzle).
3. **Integrity sweep:** run the Layer 1 suite; report any failure with the failing check named.
4. **Persona error-hunt:** one surface per week through the Review Rotation (files/Review Rotation.md) — findings fixed in local sources or flagged; never deployed by the cron.
5. **Review queue:** new draft questions/tips may be drafted into goal files marked DRAFT. Drafts are inventory, not content — see Layer 3.
6. **Business summary (post-launch):** weekly numbers-first note — sales, top pages, refund count, PLUS members — from the payment/analytics dashboards once accounts exist.

## Layer 3 — The Gates (never automated, at any layer)
- **Nothing publishes without Eric's accuracy pass.** No question, tip, or claim ships on the manager's own authority. His VERIFY-flag checklist is the release valve.
- **No price changes.** The pricing law changes only on Eric's ruling.
- **No customer contact.** No emails, replies, posts, or social activity under the brand without his approval (his standing rule).
- **No spending, no account changes, no filings.** Setup actions live in his launch sitting.
- **No deploys by cron.** The keeper edits local files only; deploying is a deliberate act in a working session.

## Phase 2 — customer-facing AI (specced, not built)
- **Study assistant:** chat on the site answering from the Desk's own cited content only (retrieval over the guides/banks; refuses outside scope; cites sections the way the products do). Runs on a paid LLM API per conversation — build after launch when revenue carries it; needs rate limits + a cost cap per user.
- **Adaptive EMT trainer:** already specced in the Catalog Roadmap (CAT-mode); pairs with the assistant's engine.
- Both inherit Layer 3: the assistant never invents a citation; uncertainty is answered with the flag-and-refer behavior, not confidence.

## Costs
Layers 1–2: $0 beyond existing infrastructure (scheduled agent runs + local scripts). Phase 2: LLM API usage-based, estimated at build time with a hard monthly cap set by Eric.

## Failure behavior
A watcher failure alerts once, names the failing check, and stops — it does not retry edits, does not improvise fixes to customer-facing files, and never converts a red check into a silent pass.

## Backups (added Oct 16, 2026 — Eric: "make sure all of this is backed up")
- **Git:** the whole goal workspace is a git repository (baseline Oct 16, 2026). node_modules, .next, .env files, and .devdb.json are excluded by .gitignore; everything else — brand, banks, site, app, webapp source, docs — is versioned and restorable to any committed state.
- **Build tooling is versioned:** the generators that used to live only in ~/workspace/tmp-build are copied into `hidden_files/build-tooling/` and committed. tmp-build is now a working copy, not the only copy.
- **Snapshots:** dated ZIPs of the full workspace (minus dependencies/build output) live OUTSIDE the goal folder at `~/workspace/backups/prevention-desk/`. The weekly Keeper adds a fresh snapshot + a git commit of any changes, and prunes to the newest 8 snapshots.
- A backup that has never been restored is a hope, not a backup: the Keeper's monthly rotation includes one restore drill (unzip the newest snapshot to a scratch folder and run the pipeline from it).

## Security posture (added Oct 16, 2026 — Eric: "so it cannot be taken over or hacked")
Honest framing: no page is unhackable; the posture below is what makes takeover hard and damage small.
- **Headers:** the webapp sends CSP, X-Content-Type-Options nosniff, X-Frame-Options DENY, HSTS, Referrer-Policy, and Permissions-Policy on every route (next.config.ts) and drops X-Powered-By. The static site ships the same set via a `_headers` file for the host.
- **Auth & data (production design):** Supabase Auth (passwords hashed by the provider, never stored by us), Postgres Row Level Security, entitlements writable only by the payment webhook, webhook signatures verified (HMAC-SHA256), and server-side grading — paid answers never ship to the browser. The dev-mode local store is labeled DEV ONLY and is replaced by Supabase at the launch flip.
- **Secrets:** none in the repo, ever (.gitignore excludes .env* and the dev DB). Webhook secret and API keys live in host environment variables, set at the launch sitting.
- **XSS surface:** zero dangerouslySetInnerHTML in the webapp; static pages render only the Desk's own baked content.
- **Known launch-hardening items (Launch Sitting Checklist):** run `npm audit` from a network that reaches the audit endpoint (unreachable from the build VM Oct 16; runtime deps are four first-party packages); consider CSP nonce tightening; add rate limits to /api/grade and auth endpoints at the host; verify RLS policies against the real Supabase project with a test account before taking money.

## Learning Loop (added Oct 17, 2026 — Eric's directive)
"As the page is working. Learn from what users are doing. Take that information
to evolve and correct." The full spec lives in `files/Learning Loop - 2026-10-17.md`.
Summary: Watchers add funnel/question-performance signals to the daily check;
the Monday Keeper's run gains a weekly behavior digest (funnel movement, top
flagged/missed questions, engagement) with proposals deposited as DRAFTS in the
evolution backlog; a monthly item-analysis pass sends miss-rate outlier
questions to the SME. Gates unchanged: learning proposes, Eric approves —
nothing publishes, reprices, or contacts customers off data alone. Data is
aggregate/anonymized, never sold, never used for ad profiling.

## Competitor & Evolution Watch (added Oct 17, 2026 — Eric's directive)
"Make sure the team is always scanning when it is live and growing.
Evolving. Making sure we check competitors and make our website better."
The Learning Loop watches what OUR users do; this watch covers what the
MARKET does. Both feed the same evolution backlog under the same gates.
Activates at go-live; the pre-launch baseline is
`files/Competitive Run-Through - 2026-10-17.md`.

### Cadence
- **Weekly — competitor pulse (inside the Monday Keeper run).** A light
  pass over the watchlist's homepages and pricing pages: price moves, new
  products, closures, big new claims. Deltas are logged in the evolution
  backlog; **silence when nothing changed** (Eric's standing rule: never
  report routine no-change results).
- **Monthly — full competitor sweep.** The Competitive Run-Through is
  refreshed end to end: features, bank sizes, prices, guarantees, review
  counts, format/TEI claims, new entrants — scored against our current
  state, with the deltas that matter ranked by revenue impact. One short
  digest rides in that month's Keeper report.
- **Event-driven.** Any watchlist closure, acquisition, price-war move, or
  new NFPA-1030 CFI entrant triggers an out-of-cycle note to the
  Coordinator the same day — it does not wait for the Monday run.

### Watchlist
Standing rule for every name below: **figures are re-verified from the
competitor's own pages at check time, never carried forward stale**, and
brand-reported numbers (pass rates, student counts, review totals) are
recorded as claims, never facts. Last-verified state lives in the current
Competitive Run-Through.
- **Pocket Prep** (EMT + Firefighter) — subscription benchmark; named
  modes, streaks, review-count proof on the pricing page.
- **Limmer EMT PASS / LC-Ready** — one-time EMT prep; "all TEI types,"
  Predictive Scoring™, and "Zero AI" claims are its surface weapons.
- **MedicTests** — CAT simulator + AI tutor claims; price behind the
  funnel; guarantee stated in its FAQ.
- **Fisdap** — institutional EMT/paramedic testing (the school channel).
- **EMTprep** — EMT exam prep.
- **Paramedic Coach** — personality-led lifetime video vault + sim bank.
- **Master Your Medics** — EMT/paramedic prep.
- **BGR** — firefighter exam workbooks; the big printed bank sizes on the
  FI-I / FI-II side.
- **FireRecruitment.ca** — firefighter recruitment prep (Canadian market).
- **Building Code Trainer** — ICC inspector prep sold via Udemy.
- **Virtual Fire Academy** — the direct NFPA CFI rival: a genuine
  NFPA 1030 CFI course ($495 at last verified check, Oct 17, 2026) plus a
  legacy CFI-I course. Watched closest on the inspector side.
- **Udemy inspector courses** — marketplace listings generally (price
  floor + review-count signals).
- **Guardian Test Prep** — closing Oct 31, 2026 (verified from its own
  homepage). Post-closure watch: where its orphaned EMT/Paramedic
  students land, and what happens to its content/domain.
- **New-entrant scan** — a standing search each sweep for new
  ICC / NFPA / EMT prep launches; anything real joins the watchlist.

### What gets compared (fixed checklist, every sweep)
1. Prices + pricing model (subscription vs one-time vs lifetime).
2. Bank sizes — their printed claims, labeled as claims.
3. Question formats — TEI / current-format claims especially.
4. Features — apps, offline, tutor/AI, guarantees. **Red line: we never
   match a claim we can't make true.**
5. Review counts and ratings.
6. Platform presence — app stores, social, marketplaces.
7. Closures and failures (theirs are market openings; also cautionary).

### Output + gates (house law, unchanged)
- Findings land as dated entries in `hidden_files/evolution-backlog.md`
  as **proposals**, each with evidence links and a revenue-impact rank.
- The monthly sweep produces one short digest in the Keeper report;
  weekly pulses and event notes surface only on change.
- **Scanning never auto-changes anything.** Learning proposes, Eric
  approves: no site change, price change, or copy change off competitor
  data alone. Competitor claims are never copied into our marketing
  without independent verification AND Eric's approval.
- Approved evolutions follow the existing loop: backlog → build in-lane
  → cross-verify → bake. Nobody verifies their own work.
