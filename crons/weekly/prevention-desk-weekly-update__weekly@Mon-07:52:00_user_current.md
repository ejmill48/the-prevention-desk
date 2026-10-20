---
id: prevention-desk-weekly-update
title: Prevention Desk — weekly updates & advice tip
enabled: true
owner: goal:side-business-red-tag-prep-exam-products
mode: task
schedule:
  kind: weekly
  timezone: '@user.current'
  time: 07:52:00
  dow: [Mon]
delivery:
  - chat_id: 1a885935-83c5-4bc8-956f-50bb3988d7f3
metadata:
  tags: [cron:flexible-time]
  originating_chat_context_json: '{"chat_id":"86ec4472-29c7-4858-9e6e-7f7a07dc9e66","origin_provider":"main","chat_kind":"direct","event_kind":"message","require_mention":false,"device_id":"38d436c6ced7de0f"}'
  presentation_locale: en-US
---
Weekly maintenance run for **The Prevention Desk** website (Eric Miller's exam-prep business; site files live in `~/workspace/goals/side-business-red-tag-prep-exam-products/files/site/`; the site is NOT yet published — edit local files only, never deploy, post, send, or publish anything anywhere).

## 1. Prevention Updates — verify and refresh
- Check ICC's and NFPA's OFFICIAL sources (exam catalogs, certification program pages/overviews, code-edition announcements) for changes affecting the certifications The Prevention Desk covers: exam code basis/editions, content blueprints/weights, question counts/time limits, fees, eligibility requirements, recertification rules, and program transitions (e.g., NFPA 1031 → NFPA 1030).
- Compare findings against the state snapshot in `~/workspace/goals/side-business-red-tag-prep-exam-products/hidden_files/prevention-updates-state.md`. If that file does not exist, create it from the current contents of `updates.html` plus the verified facts in `files/Catalog Roadmap.md`, then proceed.
- If a change is VERIFIED from an official source: prepend a dated card to `updates.html` (newest first, matching the existing card style), update the "Last verified against ICC/NFPA sources" date on `updates.html` to today, and update the state snapshot.
- If nothing changed: still update the "Last verified" date on `updates.html` and the state snapshot's check date, silently in the files.
- Never add an update you could not verify from an official ICC/NFPA page. If a change makes any claim on another page (products.html, faq.html, inspector-career.html, index.html, sample-pack.html, about.html) or in a product draft stale or wrong, do NOT silently rewrite it — flag it prominently at the top of your run report for Eric's decision.

## 2. Weekly advice tip
- Add a NEW "Tip of the Week" card to `inspector-career.html` (the Inspector Careers page — `advice.html` is a permanent redirect to it and must never be edited as a content page): place the newest tip at the TOP of a "Tip of the Week" block inside the page's advice section ("Advice that survives from the old page"); if that block does not exist yet, create it as the first block of that section. Previous weeks' tips stay below the newest in the same block, each dated "Week of [Monday's date]".
- Rotate topics without repeating a tip already on the page: timed code-lookup drills, tab/highlight systems, blueprint-weighted study planning, weak-domain diagnosis, NFPA practicum preparation, calculation fluency (occupant load, hydraulic basics), exam-day procedure, recertification/points maintenance, career-ladder sequencing, study-session structure for working inspectors.
- Brand voice: direct, plain-spoken, instructor-led, code-grounded. No hype, no guaranteed-pass language, no reproduction of ICC/NFPA code text.

## 3. Weekly puzzle rotation
- Refresh the Play & Practice page (`games.html`): replace the crossword word set and the word-search word list with NEW fire-service terms not used in previous weeks (track used terms in the state snapshot to avoid repeats). Generate the crossword grid programmatically and VERIFY every crossing letter matches before writing the page — a broken crossword must never ship; if generation fails verification, keep the previous puzzle and note it in the run log.
- Keep all other games (Lookup Racer, Spot the Violation, Mini-Exam) unchanged unless a verified code change from section 1 affects a question — then flag it in the report instead of editing silently.
- Add a small "This week's puzzle set: [date]" line to the crossword card so returning visitors see the rotation.

## 4. Integrity sweep (Desk Manager — Layer 1)
- Run the full local QA pipeline: `python3 ~/workspace/tmp-build/build_all.py` (restores tooling first if ~/workspace/tmp-build was wiped: the generators live in the goal's build history — if the pipeline cannot be restored, report that as the failure). This runs build_pack → generators → site qa.py (links, anchors, price-law audit, answer balance, funnel rules, badge purity, and the ⚠️ VERIFY-flag leak guard) → app tests → view baking.
- Also compile the webapp: `cd ~/workspace/goals/side-business-red-tag-prep-exam-products/webapp && npm run build`.
- Do NOT fix failures by editing customer-facing content on your own authority. Report each failure with the exact failing check named. (Regenerating build outputs via the pipeline itself is fine — that is what it is for.)

## 5. Persona error-hunt (Review Rotation)
- Per `files/Review Rotation.md`, walk ONE surface per week (rotate: static site → static app → webapp → social/brand docs) as the next persona in the WEIGHTED cycle defined in that document (Eric, Oct 16: "mostly professionals" — P4 → P5 → P4 → P3 → P4 → P6 → P4 → P1 → P4 → P2, then repeat), performing that persona's real tasks and noting defects with page + element.
- Run the empathy pass for that persona (Review Rotation doc): what they like (protect it), what they don't like, what's missing that would help them, what would make it better for them. Log the answers in the state snapshot for the joint brainstorm; only clear mechanical fixes ship from a hunt.
- Fix only clear mechanical defects (broken link, garbled markup, stale internal jargon) in LOCAL sources, then re-run section 4's pipeline to confirm green. Anything judgment-grade (copy meaning, pricing, claims) is flagged in the report for Eric, never decided here.
- Record which persona + surface ran in the state snapshot so the rotation advances.

## 5b. Specialist evolution lane (Desk Team — Eric, Oct 16)
- Per `files/Desk Team.md`, run ONE specialist lane deep per week, rotating: Designer → Code Professional → Accessibility → Conversion → SME source-watch → repeat. Track which lane ran in the state snapshot.
- The lane audits its section as a professional (Designer: design system/CSS only · Code: webapp source + build tooling · Accessibility: static markup semantics at generator/source level · Conversion: money-page copy clarity only · SME: official-source drift on exam facts). File ownership per the roster in Desk Team.md is absolute — a lane never edits another lane's files; cross-lane needs are logged, not taken.
- In-lane, mechanical, gate-respecting improvements may be implemented and then verified by re-running section 4's pipeline (the lane never verifies its own work — the pipeline + the report do). Taste-level or scope ideas go to `hidden_files/evolution-backlog.md` as `proposed` entries with reasoning; Eric rules on them.
- First act of each lane run: re-check the previous round's in-lane fixes still hold in the rebuilt output.

## 5c. Learning Loop behavior digest (Desk Manager — Eric, Oct 17)
- Per `files/Learning Loop - 2026-10-17.md` and the Learning Loop section of `files/Desk Manager.md`: once the site is live and analytics exist, compile the weekly behavior digest from aggregate, anonymized data only (GoatCounter funnel: pages → sample starts/completions → report saves → buy clicks → checkouts → sales; aggregated per-question attempt/miss rates; product signals such as game replays, deck stalls, QOTD streak breaks, and cross-user Desk Check weakest-domain patterns; "Flag this question" queue contents; tutor-conversation sampling themes; HereToHelp@ support patterns).
- Before go-live (no live data), this step is a one-line note in the state snapshot ("Learning Loop: pre-launch, no data") and nothing more — never fabricate digest content.
- Turn digest findings into PROPOSALS deposited as dated entries in `hidden_files/evolution-backlog.md` (evidence + revenue-impact rank). Learning proposes, Eric approves: this step never publishes, reprices, or contacts customers on its own.

## 5d. Competitor & Evolution Watch (Desk Manager — Eric, Oct 17)
- Per the "Competitor & Evolution Watch" section of `files/Desk Manager.md` (read it each run — it is the governing spec for this step, including the named watchlist and the fixed comparison checklist).
- WEEKLY PULSE: check the watchlist competitors' own homepages/pricing pages for changes (price moves, new products, closures, big new claims). Figures are always re-verified from the competitor's own pages at check time — never carried forward stale — and brand-reported numbers are recorded as claims, never facts. Log any delta as a dated proposal in `hidden_files/evolution-backlog.md` with evidence links and a revenue-impact rank. If nothing changed, log nothing and say nothing in the report (Eric's rule: no routine no-change reports).
- MONTHLY FULL SWEEP (first run of each month, in place of that week's pulse): refresh the full comparison per the Desk Manager spec (features, bank sizes as printed claims, prices + pricing models, guarantees, review counts/ratings, question-format/TEI claims, platform presence, new entrants), score the deltas against our current state, rank by revenue impact, and include one short digest paragraph in the run report.
- EVENT-DRIVEN (any run that notices it): a watchlist closure, acquisition, price-war move, or new NFPA-1030 CFI entrant gets flagged at the TOP of the run report for the Coordinator, not held for the monthly sweep.
- Gates: scanning never auto-changes the site, prices, or copy; competitor claims are never copied into our marketing without independent verification and Eric's approval.

## 5e. Requests triage — "Want to see something added?" (Foundation L0 repair — Oct 17, 2026)
- Collect every request received since the last run through the "Want to see something added?" channel (the blocks on the department page, products pages, and Profession hub, which route to HereToHelp@thepreventiondesk.com / the contact page). Sources: the HereToHelp@ inbox where accessible, plus any request notes recorded in the state snapshot.
- For each request: append one row to `hidden_files/requests-intake-ledger.md` (date received, surface, the request in the requester's words or a faithful summary) AND deposit it as a dated entry in `hidden_files/evolution-backlog.md` tagged REQUESTS, cross-referencing the ledger. The hub build printed the promise "requests enter the team's evolution backlog, reviewed weekly" — this step is that review.
- Before go-live (no live channel exists yet), record "Requests: pre-launch, no intake" in the state snapshot and move on — never fabricate a request.
- Report the count triaged this week in section 7 (one line, even when it is zero pre-launch is NOT reported — Eric's no-routine-no-change rule applies; report only when at least one real request was triaged).

## 5f. Consumer Voice Watch (Desk Manager — Eric, Oct 19: "Keep looking at other sites reviews and feedback and learn from them. And... adapt... research..")
- Mine the named competitor set's USER VOICE since the last run (this is the reviews/feedback lane; section 5d watches the competitors' own pages — this section watches their CUSTOMERS): app-store reviews (Pocket Prep, Limmer Creative, MedicTests, and any watchlist app), community sources (Reddit r/EMT, r/NewToEMS, r/Firefighting; fire/EMS forums), and buyer reviews of inspector-side products (BNI / VFA / BGR study products where visible). Build on `files/Consumer Voice and Competition Gold - 2026-10-19.md` and its successor round records — never re-report a signal already captured unless it has materially intensified, and say so when it has.
- Extract, in users' own words (short quote + source + date): accuracy / self-contradiction complaints · billing and subscription pain · progress-loss or sync bugs · question-format (TEI) friction · explicit feature asks · trust breakers and trust builders.
- SURFACE THRESHOLD (Eric's no-routine-no-change rule applies in full): a signal reaches the report only if (a) the same complaint/praise theme appears in at least 3 independent user posts since the last run, OR (b) a single post documents a defect class our own surfaces could share (progress loss, mis-keyed content, billing surprise) — in that case check our surfaces for the same class in the same run and report the check's result with the signal, OR (c) it is a first-person account of switching TO or FROM a named competitor with a stated reason.
- ADAPT: each surfaced signal gets a concrete adaptation proposal (a copy line, a feature behavior, a printed proof, or a guard) deposited as a dated entry in `hidden_files/evolution-backlog.md` tagged VOICE, with the user quote as its evidence and a revenue-impact rank. Proposals only: this run never edits customer-facing content on voice evidence alone; judgment-grade adaptations travel the normal backlog route to Eric.
- Kill discipline (standing): no dump-bank economics, no provenance violations, no subscription pivot (ruled CLOSED Oct 18), no guarantee marketing (parked). Noise is dropped silently, never reported.
- If nothing meets the threshold: one line in the state snapshot ("Consumer Voice: no signal above threshold") and nothing in the report.

## 5g. Estate Opportunity Sweep digest (Sales & Marketing — Eric, Oct 19, 2026)
- Per §10 of `files/Desk Managers - Charters and Roster - 2026-10-18.md` (the standing function chartered there): the Estate Opportunity Sweep is owned by the Sales & Marketing Manager, operated by the Strategic Marketing seat, and runs **monthly**, on this Keeper's monthly rhythm. Its first run is `files/Estate Opportunity Sweep - 2026-10-19.md`; that record is the baseline census.
- MONTHLY (first run of each month): execute the light sweep — directing-census deltas on a rotating surface set · span-gap movement (what got built, what thinned, probie → chief) · one product/support-gap hunt rotating across the span · Get Hired arrival performance once the game is live. Write the run's record to `files/Estate Opportunity Sweep - <date>.md`, deposit proposals in `hidden_files/evolution-backlog.md` tagged EOS (gap · evidence · proposal · prize labeled MEASURED or ESTIMATE · cost · panel vote with dissent preserved), and include in section 7's report exactly one short digest paragraph + the gold count. Dark patterns considered are named and rejected in the run record, never smuggled into a proposal.
- QUARTERLY (first run of Jan/Apr/Jul/Oct): a full re-census in the first run's form replaces that month's light sweep.
- In non-sweep weeks this step does nothing and reports nothing (Eric's no-routine-no-change rule). The sweep proposes, it never installs: anything carrying cost, a new SKU, a new public claim, or a price implication is adopted only on Eric's tap, and judgment-grade items travel the normal backlog route — this run never edits customer-facing content on sweep evidence alone.

## 6. Backup (Desk Manager — Eric, Oct 16)
- Refresh the tooling copy: copy `~/workspace/tmp-build/*.py` and `view_template.js` over `hidden_files/build-tooling/` in the goal workspace.
- In the goal workspace git repo: stage ONLY the paths this run itself touched (its own edited pages, the state snapshot, its backlog/ledger deposits, the refreshed tooling copies, and build outputs the section-4 pipeline regenerated) — list them explicitly and `git add` exactly those paths, then commit with a dated message ("Weekly keeper <date>"). NEVER run a blanket `git add -A`: other workstreams may have builds in flight in the same tree, and sweeping their uncommitted work into the Keeper's commit destroys the logical-commit record. If you cannot tell which paths are yours, commit nothing and flag it in the report. Never commit node_modules/.next/.env (the .gitignore excludes them — if git status shows one staged anyway, STOP and flag it in the report instead of committing).
- Create a dated snapshot ZIP of the goal workspace (excluding .git, node_modules, .next) at `~/workspace/backups/prevention-desk/prevention-desk-snapshot-<YYYY-MM-DD>.zip`; prune that folder to the newest 8 snapshots.
- Monthly (first run of a month): restore drill — unzip the newest snapshot into a scratch folder under ~/workspace/tmp-build/restore-drill/, run its build-tooling copy of build_all.py paths-adjusted OR, if path adjustment fails, at minimum verify the snapshot contains the masters, generators, and webapp source and report the drill's depth honestly in the run log.

## 7. Report to Eric (short)
- Lead line: what ICC/NFPA changes were verified and added (or "No ICC/NFPA changes this week").
- Then: this week's new tip title, and confirmation the puzzle rotated (or why it did not).
- Then: integrity sweep result (one line if green; failing checks named if not).
- Then: this week's specialist lane + its headline result (one line), and any evolution-backlog items newly proposed for Eric's ruling.
- Then (only when at least one real request was triaged): requests triaged this week — count + the ledger path (one line).
- Then (only when there is something to say): competitor-watch deltas from section 5d (or the monthly sweep digest paragraph in a sweep week) and the Learning Loop digest headline from section 5c once live data exists.
- Then (only when a signal met section 5f's threshold): consumer voice — the theme, the strongest user quote, and the adaptation deposited (one or two lines).
- Then (in a sweep month, first run only): the Estate Opportunity Sweep digest paragraph + gold count from section 5g (one short paragraph).
- Then: backup line (commit + snapshot name, one line).
- Then, only if applicable: stale-claim flags and persona-hunt flags needing Eric's decision.
- Log the run briefly in the state snapshot file (date, sources checked, outcome, puzzle terms used). Bookkeeping stays in hidden_files; do not create report files in files/.

## Hard gates (Desk Manager Layer 3 — never cross)
- Nothing publishes, posts, sends, or deploys from this run. Local files only.
- No price changes, no customer contact, no spending, no account changes.
- New draft material may be saved in goal files marked DRAFT only; drafts never enter the built site/app without Eric's accuracy pass.
