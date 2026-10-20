# Section Completion Review — Lane 5: Platform & Cross-Cutting — 2026-10-17

**Reviewer:** Lane 5 section-completion review (fresh eyes; did not build any of the material reviewed).
**Scope:** only the cross-cutting layer — the three surfaces and their parity, tutor surfaces, vault/license posture, retention machinery, account/library, the requests channel, and the post-hub-build follow-through of the Profession hub and the officer/department area. Individual cert desks' content was NOT re-reviewed.
**Method:** everything below was verified on disk in this pass (file reads, grep censuses, `git status`/`git log`, route and sitemap listings). Where a claim rests only on a builder's own report, it is flagged in §6, not repeated as fact.
**Read-only:** no files were edited except this dossier.

---

## 1. Section state

The platform layer is substantially built and, in its committed core, genuinely strong: the webapp's server-side entitlement seam, the split two-envelope app vault, the unified license lines, self-serve account deletion, the Retention Top 5, member-join placements, and the webapp tutor are all present in code and most carry independent cross-verification. What keeps the section from "holds at standard" is not missing product so much as missing closure: the entire Fix Loop A/B/C + Profession hub + HazMat + officer stack sits **uncommitted** on HEAD `a3772c8` (141 changed paths), the Grand Consensus Audit has never fired (its Results file is a blank template), and several cross-cutting systems that copy already promises — Learning Loop instrumentation, session-signal logging, the Bureau bridge ops package, a tracked requests intake — were specced but never built. Parity is close but not complete (no webapp `/officers`; the app stylesheet remains an un-audited fork), the queued "Tutor in the App" build has no spec or API contract on disk at all, and the App Store dossier is stale in the two places that would mis-sequence the Play path. The Mental Health Corner is built but stands on Eric's reserved copy approval, which is an Eric gate, not a build gap.

---

## 2. Completion gap list

Class key: **missing** = not built/written · **weak** = built but below standard · **stale** = built/written but superseded · **unproven** = claimed, not independently evidenced. "Blocks" = blocks this section's "holds at standard" verdict (not necessarily the launch sitting, which has its own gate).

### G1 — The entire post-`a3772c8` stack is uncommitted — **missing (integration step)** — BLOCKS
- Evidence: `git status` in the goal repo shows **141 changed paths (96 modified, 46 untracked, 1 deleted)** on HEAD `a3772c8`. Untracked includes `files/site/profession.html`, `files/site/officers.html`, `files/site/hazmat-awareness.html`, `files/app/departments.html`, `files/app/help-now.html`, `webapp/app/legal/`, `webapp/app/profession/`, `webapp/app/cert/hazmat-operations/`. `git log --all -- files/site/profession.html` and `-- webapp/app/legal/page.tsx` are both empty: neither was ever committed.
- The hub build report itself states it: "Status: BUILT, pipeline-green, NOT committed" (`hidden_files/Profession Hub and Department Build - 2026-10-17.md`, head). Fix Loops A and B say the same in their own heads.
- Why it blocks: the Desk Team cycle (`files/Desk Team.md`, step 4) makes commit the integration point, and the Grand Audit charter (§4.1) fires lanes only on a bake identified by commit hash. An uncommitted tree cannot be the audited bake, cannot be restored, and currently exists in exactly one working copy.

### G2 — The Grand Consensus Audit has never fired; no lane has signed — **unproven** — BLOCKS
- Evidence: `hidden_files/Grand Consensus Audit - Results - 2026-10-17.md` is the blank template — Run Identity fields are `___`, every lane's verdict/sign-off line is unfilled, and the trigger-bake item (f) checkbox ("Profession hub launch subset: ☐ in bake · ☐ ruled out") is undecided on the record.
- Consequence: there is no lane-signed evidence for L1, L2, L10, L11/L11-L, L12, or L14 against the current tree. The Consolidated Scorecard's ≈90.1 (`hidden_files/Consolidated Scorecard - 2026-10-17.md`) was compiled against commit `16b3589`, several builds before the hub/Loops stack, and cannot be cited as the current state.

### G3 — `/officers` exists on static only; webapp parity missing — **missing** — BLOCKS (parity standard)
- Evidence: `files/site/officers.html` exists; `webapp/app/officers/` does not exist (`ls` fails); `webapp/app/sitemap.ts` contains no `/officers` route (verified by reading the file in full). Static `files/site/sitemap.xml` (43 URLs) does carry `officers.html`.
- Recorded at build time as hub Deviation 5 (`hidden_files/Profession Hub and Department Build - 2026-10-17.md`) "for the Coordinator to rule on" — no ruling or build has landed since. This is a direct breach of the sync rule (website changes land in site + app + webapp): the officer front room's framing page is reachable on one surface only. The app surface's officer face is `files/app/departments.html`, which does exist — so the gap is specifically webapp.

### G4 — "Tutor in the App" queued build has no spec, no API contract, no readiness artifact — **missing** — BLOCKS (tutor-surface completeness)
- Evidence: a goal-wide grep for any app-tutor spec ("native Ask", "in-app tutor", "Tutor in the App") returns nothing outside the webapp tutor build spec's step-6 line, which specifies only "honest pointer cards on static site/app (no keys, no live AI claims)" (`hidden_files/AI Tutor Build Spec - 2026-10-17.md`). No file in `files/`, `hidden_files/`, or `agent_notes/` scopes the native app build.
- What exists: the five webapp routes (`webapp/app/api/tutor/{chat,explain,history,plan,reeval}/route.ts`) and the ruled tiering as copy. What does not exist: any contract for how the PWA authenticates to `/api/tutor/*` (the app unlock flow is vault-key based, not session-cookie based — the bridging is undesigned on paper), any design for the visitor path (demo + cached QOTD explanation), any offline behavior spec, and any statement of the dev-mode caveat that matters here — in dev mode the tutor provider defaults to / can be forced to mock (`webapp/lib/tutor/config.ts`, lines ~45–54), so an app build tested against the dev stack would demo fake answers unless the contract pins the mode.
- The build itself is sequenced (queued after the running presence build) and that sequencing is fine; the gap is that when its turn comes there is nothing to build from and nothing to cross-verify against.

### G5 — Static/app tutor pointer cards speak in the present tense while the tutor is dark until sitting wiring — **weak**
- Evidence: `files/site/index.html` ("New — in your library… Members get Ask the Desk in their account library") and `files/app/index.html` §"Ask the Desk" ("lives in your account library on the web") both link to `https://thepreventiondesk.com/profile`. The tutor goes live only when the sitting sets `TUTOR_ENABLED=1` + the Anthropic env pair (`files/Launch Sitting Checklist.md`, step 6 / hard gate).
- Assessment: the recorded limit ("static = honest pointers only") is still structurally honest — no live-AI claim, no fake demo — and the site is not yet live, so no customer is misled today. It becomes a defect only if any surface deploys before the tutor wiring lands. Recorded so the deploy order is explicit, not assumed.

### G6 — Learning Loop pre-launch instrumentation is absent, despite the spec saying it was added — **missing** — BLOCKS (Learning Loop activation)
- Evidence: `files/Learning Loop - 2026-10-17.md`, §"Pre-launch instrumentation (added to the integration build)", lists three items. None is on disk:
  1. **GoatCounter event hooks** — `files/site/analytics.js` (and the app twin) is a dormant loader only: `PD_ANALYTICS_CODE = ''`, no network calls. A goal-wide grep for `goatcounter.count` / event calls returns **zero**. Page-view counting itself only starts when the code is set at the sitting; the funnel events (sample starts/completions → saves → buy clicks → checkouts) are defined nowhere in code.
  2. **"Flag this question" control** — zero hits in site, app, or webapp sources. (The `flagged` field in `webapp/lib/questions.ts` is the SME VERIFY-flag on bank items, a different thing.)
  3. **Aggregated per-question stats view** — no such view exists. `webapp/lib/attempts.server.ts` persists and reads back a user's **own** attempts (that part is real); there is no aggregate/anonymized per-question miss-rate surface for the Keeper's monthly item analysis.
- Consequence: the Monday Keeper's §5c behavior digest (`crons/weekly/…`) is written against data sources that will not exist on day one. Funnel and flag data from the launch window — the highest-value window — would be lost, not merely delayed.

### G7 — License hardening Gap 1c (session-signal logging) was never built — **missing**
- Evidence: `hidden_files/License Enforcement Audit and Hardening Spec - 2026-10-17.md` §(e) Gap 1c specifies detective-only logging (last-seen IP + user-agent + coarse concurrent-session count on the grade/unlock/tutor seams, surfaced as an ops flag in the Learning Loop digest). A grep across `webapp/lib` and `webapp/app` for session-signal / IP-logging / concurrency code returns **zero**.
- What did land from that spec: Gap 2 (vault split, Fix Loop B), Gap 4 + 1a/1b/1d (license lines, `/legal` route, identity lines — verified on disk: `webapp/app/legal/page.tsx`, license line at `webapp/app/products/page.tsx:263`, library header at `webapp/app/profile/page.tsx:359`, `[data-licensed-to]` slots in `files/app/library.html:27` and `files/app/profile.html:12`). Gap 1c and the Gap 5 runbook line (see G8's sibling note) are the unbuilt remainder. Non-blocking for launch; it is the difference between "sharing is against the terms" and "sharing is ever noticed."

### G8 — The Bureau BRIDGE ops package has promises in copy but no ops artifact anywhere — **missing** — BLOCKS (first crew sale)
- Evidence: the bridge package is specified in `hidden_files/Bureau Plan Sequencing - Team Advice - 2026-10-17.md` §3 (structured team-kept seat ledger from the first crew sale · activation confirmations · bounded rollup reports · member field-whitelist disclosure in writing at seat setup) and promised in customer copy on `files/app/departments.html` / `files/site/officers.html` (IBS-2 field list printed, activation confirmation, dated-snapshot bridge report). A goal-wide search finds **no ledger file, no bridge/fulfillment runbook, no disclosure template, no rollup template**. The only ops runbook on disk is `files/Refund Ops Runbook.md` (which covers refunds and the voucher, not crew fulfillment or the bridge).
- The License spec's Gap 5 runbook line (seats granted only to named individual accounts; never a pool login) likewise exists as spec text only.
- Consequence: the first crew sale — which the department page is built to win — would be fulfilled by improvisation. The promise set is already public-facing in the build; the machinery behind it is not.

### G9 — TWA target-URL pin is still unwritten; the webapp is not a PWA — **missing**
- Evidence: `hidden_files/App Store Readiness - Android and Apple - 2026-10-17.md` §0: "before any packaging starts, the Coordinator must pin the TWA target URL in writing." No pin exists in any file (goal-wide grep returns only the dossier's own statement of the debt). `webapp/public/` contains only `og-image.png`; `webapp/app/layout.tsx` carries no manifest/service-worker/install metadata — the webapp is not a PWA today, so option (b) (wrap the webapp) would be unscoped new work, and option (a) (wrap `thepreventiondesk.com/app/`) remains an assumption rather than a decision.
- Post-launch in effect, current in obligation: the pin is a one-paragraph decision that costs nothing now and gates the whole Play path (≈3–4 weeks after domain-live) later.

### G10 — The App Store Readiness dossier is stale in its two load-bearing sections — **stale**
- Evidence: §1.3 states Security F3 is "partially fixed" and the TWA is blocked until a remedy "is built and re-verified." The remedy was built and split further by Fix Loop B (two envelopes, per-tier canaries, endpoint rig) — in the same uncommitted stack as G1. §2's gap list G1–G4/G8 is likewise superseded: on disk today, all 9 app pages carry `apple-touch-icon`, `apple-mobile-web-app-capable`, and `viewport-fit=cover`; `files/app/styles.css` contains safe-area rules; and `files/app/manifest.webmanifest`'s description already reads "…for fire inspectors, firefighters, and EMTs" (the G8 one-liner is done).
- Risk: anyone sequencing the store path from this dossier would re-do finished work and mis-state the F3 gate. The dossier needs a dated refresh, not reliance.

### G11 — The human NVDA/VoiceOver screen-reader walk is still owed — **unproven**
- Evidence: `hidden_files/evolution-backlog.md` item 18, status `proposed`; the Grand Audit charter's L12 section names it explicitly as "NOT performed by this audit and remains owed," and backlog item 14 (focus-management standard for quiz engines) is gated on it.
- Consequence: L12 can sign only the guard + manual checklist portion. Any 100/100 claim that silently absorbs the screen-reader walk would breach charter §1.6 (honesty as a lane-blocking defect class). This is a human-only item — no agent build closes it.

### G12 — The app stylesheet is still a fork; H8 fixed one block, not the fork — **weak / stale**
- Evidence: `files/site/styles.css` (548 lines) vs `files/app/styles.css` (465 lines): **307 diff lines**. Fix Loop C's H8 genuinely landed the HazMat/dark-tint block in the app sheet (verified: `--c-hazaw/--c-hazop` present), but the site sheet carries whole systems the app sheet lacks or phrases differently (member-join `.joinband` block, `.apppromo`, certbar rules), and no parity census exists that separates intentional app-only rules from drift. Both sheets do carry dark-mode blocks (3 `prefers-color-scheme` hits each; webapp `globals.css` carries 1 consolidated block).
- Assessment: the H8 line "App stylesheet stale fork. FIXED." overstates the state. The fork may be mostly intentional — nobody has proven that either way since Round 1. Until a diff census classifies every divergence, "stylesheets in sync" (the charter L2 question) is unproven for the site↔app pair.

### G13 — The Keeper's weekly cron is stale against the current site — **stale** — BLOCKS (ops correctness)
- Evidence: `crons/weekly/prevention-desk-weekly-update__weekly@Mon-07:52:00_user_current.md` §2 still instructs: 'Add a NEW "Tip of the Week" card to `advice.html`.' But `files/site/advice.html` is now a permanent redirect (`<meta http-equiv="refresh" content="0; url=inspector-career.html">` — verified in the file's head) per the hub build's A5 re-home. The next Keeper run would either fail against the redirect or, worse, edit a redirect page back into content and resurrect a second advice home (the exact defect L13's one-home census exists to catch).
- Same cron file: there is no requests-triage step (see G14), and §5c's Learning Loop digest presumes G6's missing instrumentation.

### G14 — The requests channel exists on all surfaces, but its intake lands nowhere tracked — **weak**
- Evidence (presence — verified): static `files/site/products.html:117` and `files/site/profession.html:34` ("Want to see something added?" blocks), officer variant in `files/site/officers.html:40` and `files/app/departments.html:100`, webapp `webapp/app/products/page.tsx:279` and `webapp/app/profession/page.tsx:70`. Every instance is a `mailto:HereToHelp@thepreventiondesk.com` link with a prefilled subject.
- Evidence (intake): there is no form, no log file, no queue artifact, and no step in the weekly Keeper cron that reads the inbox and deposits requests into `hidden_files/evolution-backlog.md`. The copy on every surface promises requests "go into the team's evolution backlog and are reviewed weekly" — the mechanism behind that promise is an unnamed human reading email, untracked and unauditable. The promise is keepable; the machinery is not yet real.

### G15 — Profession wave 2 + the Support Systems fast-follow are unbuilt — **missing (ruled fast-follow / post-launch)**
- Evidence: no Support Systems page exists anywhere (goal-wide grep for the page/route returns zero); hub Deviation 4 records it was "omitted entirely" and W1's peer-support pointer reroutes to the Resource Directory. Wave-2 pages (S5 backgrounds, S7 physical-readiness, S8 ride-alongs, S9 life-setup, W3, W5, W7, W8) are likewise absent, per `files/Career and Wellbeing Sections - IA and Content Design - 2026-10-17.md` / backlog CS-3/CS-6.
- Honesty check (passed): the hub, indexes, and chips list only pages that exist — nothing on any surface lists Support Systems or a wave-2 page as present. So this is a completeness gap against the full Profession design, not a truthfulness defect. Non-blocking.

### G16 — Officer Development library O-1 / O-2 / O-3 is unbuilt — **missing (ruled post-launch)**
- Evidence: `files/Officer Area - Deep Training Section Design - 2026-10-17.md` waves table (lines ~163–165): O-1 (Drill Library opens), O-2 (checklists + directory expansion), O-3 (console-consumed library, rides F-10) are all post-launch waves. The department page's Officer Development section is a preview with one sample Tailboard Talk (paraphrased under the F3 guard, hub Deviation 1) and honest in-development states for the rest — verified in `files/app/departments.html`.
- Non-blocking and honestly presented; recorded because "the officer area holds at standard" cannot be claimed until at least O-1 lands and the preview converts to a library.

### G17 — Retention next slate RD-6…RD-11 is unbuilt — **missing (ruled NEXT)**
- Evidence: `hidden_files/evolution-backlog.md` lines 110–115: RD-6 Racer Ghost, RD-7 Violation of the Week, RD-8 Seasonal Desk Moments, RD-9 The Fridge Card, RD-10 Week at the Desk, RD-11 Micro-Motion Polish Pass — all status `proposed`.
- The Top 5 (RD-1…RD-5) are built and independently cross-verified with a manager sign-off (`hidden_files/Retention Top 5 Cross-Verification - 2026-10-17.md`, §"Manager sign-off") — that part of the retention machinery genuinely holds. RD-6…11 are evolution, not defects; non-blocking.

### G18 — Mental Health Corner copy is approval-pending — **Eric gate (not a build gap)**
- Evidence: hub build report's "⚠️ Corner APPROVAL-PENDING list": Corner home (W1), Help Now (W2, all three surfaces incl. the offline app page), and Resource Directory (W6) are all "DRAFT — APPROVAL-PENDING," and no approval record exists on file. Per the Grand Audit charter (L13 amendment / Gate 1), an unapproved Corner page on the bake is an automatic L13 FAIL.
- Classification per the review mandate: this is Eric's reserved gate, recorded here and in §4 — not counted as a team build gap. It does, however, block the L13 signature and therefore the section's "holds at standard" until Eric signs.

### G19 — App home framing is stale against the widened positioning — **stale (minor)**
- Evidence: `files/app/index.html` lines 3–4: `<title>The Prevention Desk App — ICC & NFPA Exam Prep</title>` and matching meta/og descriptions; the lede still leads inspector-first. Fix Loop C's H23 widened the **site** home title/og/hero; the hub build's Part 4(c) swept the shared footer line sitewide; the app home's own title/meta framing was not swept. One-surface inconsistency, small, but it is the surface the stores will screenshot.

### Cross-references — sitting hard-gate items (NOT build gaps)
Per the mandate, the production proofs below are classified as cross-references. Each was checked for its underlying artifact; **all artifacts exist**, so none conceals a missing build:
- **Vault two-pair production proof** (`files/Launch Sitting Checklist.md`, APP VAULT KEYS) — artifact present: format-v2 two-envelope bake, `PD_VAULT_KEY_MEMBER/PLUS` ↔ `APP_VAULT_KEY_MEMBER/PLUS` chain in `webapp/lib/vault.server.ts` + `webapp/app/api/app/unlock/route.ts` (Fix Loop B). Proof itself runs at the sitting, on production keys.
- **Account-deletion production proof** — artifact present: deletion flow + `hidden_files/Account Deletion Build - 2026-10-17.md` + independent cross-verification (39/39 dev-stack audit); the cross-verification itself names the first production deletion as the sitting item.
- **Live tutor proofs** — artifact present: five `/api/tutor/*` routes, workspace-header support committed at `a3772c8`, Anthropic key + workspace verified end-to-end Oct 17 (per the sitting checklist's step 6 status). Wiring (`TUTOR_ENABLED=1`, env pair, `TUTOR_PROVIDER` unset) is deploy-time.
- **Forged-cookie / dev-route / post-deploy 404 proofs** — artifacts present: Supabase-mode access seam in `webapp/lib/entitlements.server.ts`; bake-time master exclusion + fail-closed F1 guard in the pipeline.
- **QOTD constants** — verified directly in this pass, no gap: `files/app/qotd-pool.js` stamps `window.QOTD_N=390; window.QOTD_STEP=89`, matching the daily cron's check values.

**Gap count: 19** (G1–G19; G18 is an Eric gate, G15–G17 are ruled post-launch/fast-follow, the rest are current platform gaps).

---

## 3. Build list

Dependency order. Effort classes: **S** ≤2 hrs · **M** ~half–1 day · **L** multi-day · **XL** wave-scale.

### Team-buildable (in order)

| # | Fix | Closes | Effort | Depends on |
|---|---|---|---|---|
| B1 | **Commit and integrate the stack.** One (or a few logical) commits landing Fix Loops A/B/C + hub + HazMat + officers + legal + profession on top of `a3772c8`, with a fresh `build_all.py` BUILD OK on the committed tree and the bake's commit hash recorded. | G1 | S–M | Nothing. Everything below verifies against this tree. |
| B2 | **Keeper cron repair.** Retarget the Tip-of-the-Week step from `advice.html` to its ruled home (Inspector Careers / study-plan orbit per CS-4), and add an explicit requests-triage step (read HereToHelp@ requests → deposit dated entries in the evolution backlog). | G13, G14 (machinery half) | S | B1 (so the cron text and the tree agree) |
| B3 | **TWA target-URL pin, written.** One paragraph in the App Store dossier (or the sitting checklist) pinning option (a) — wrap the hosted app surface — or explicitly choosing (b) with its PWA-layer scope attached. | G9 (decision half) | S | None (Coordinator decision; no Eric tap — no spend, no account) |
| B4 | **Webapp `/officers` route + sitemap entry**, mirroring the static framing page's rooms/doors/requests variant; cross-verified against `files/site/officers.html`. | G3 | M | B1 |
| B5 | **App Store dossier refresh.** Dated addendum correcting §1.3 (F3 remedy built + split; gate restated as the sitting's production-key proof) and §2 (G1–G4/G8 closed, with the on-disk evidence), so the Play timeline is sequenced from current facts. | G10 | S | B1 (the refresh cites the committed remedy) |
| B6 | **App home framing sweep.** Title/meta/og + lede on `files/app/index.html` aligned to the widened "firefighters, EMTs, and fire inspectors" framing already ruled for the site home. | G19 | S | B1 |
| B7 | **Stylesheet parity census + reconciliation.** Classify every site↔app stylesheet divergence as intentional (app-only layout) or drift; fix the drift; record the census so L2's "kept in sync" question becomes answerable. | G12 | M | B1 |
| B8 | **Learning Loop instrumentation.** GoatCounter funnel event hooks defined once and fired on the ruled steps (all surfaces); "Flag this question" control on practice/sample results routing to an SME queue artifact; aggregated per-question stats view over the attempts data (anonymized). | G6 | M–L | B1; GoatCounter account code lands at the sitting (events can be built and tested dormant) |
| B9 | **Requests intake, tracked.** A lightweight intake log (file or table) that every HereToHelp@ request is entered into with date/source/status, owned by the Keeper step added in B2; copy already promises the behavior — this makes it true mechanically. | G14 | S | B2 |
| B10 | **Session-signal logging (License Gap 1c).** Last-seen IP + user-agent + coarse concurrent-session count on the grade/unlock/tutor seams; ops flag only in the Learning Loop digest at implausible spread; no auto-blocking; privacy-policy line pairs with it. | G7 | M | B1; digest surface exists once B8 lands |
| B11 | **Bureau BRIDGE ops package.** The runbook + artifacts behind the already-published promises: structured seat-ledger template (order, buyer, member name/email, title/seat, activation date), activation-confirmation template, bounded rollup report template (IBS-2 whitelist fields only, dated snapshot, definitions footnote), member whitelist-disclosure letter for seat setup, and the Gap 5 fulfillment line (seats only to named individual accounts; never a pool login). | G8 | M | None for the artifacts; first use is the first crew sale |
| B12 | **"Tutor in the App" spec + API contract.** Written spec before the build's turn arrives: session bridging from the PWA to `/api/tutor/*`, tiering enforcement (server-side, mirroring the webapp gate order), visitor path (demo + cached QOTD explanation only), offline behavior, and the dev-mode caveat pinned (dev stack serves mock — the app build's acceptance tests must run against a named mode, never an assumed one). | G4 (spec half) | M | B1 |

### Eric-gated

| # | Item | Closes | Notes |
|---|---|---|---|
| E1 | **Mental Health Corner copy approval** (W1 home, W2 Help Now, W6 Resource Directory — final copy, per page). | G18 | Eric's reserved gate. Until signed, L13 auto-FAILs any bake carrying the Corner. See §4. |
| E2 | **Human NVDA/VoiceOver walk** — a person (Eric or a delegate he names) walks the quiz flows with a real screen reader. | G11 | Human-only by the charter's own statement; the team can prepare the checklist but cannot perform the check. |

### Ruled post-launch (recorded, not scheduled here)

| # | Item | Source of ruling | Effort |
|---|---|---|---|
| P1 | "Tutor in the App" **build** (native Ask-the-Desk in `files/app/` on the live `/api/tutor/*`) — queued after the running presence build. | Sequencing on record; spec = B12 | L |
| P2 | Retention RD-6…RD-11 (Racer Ghost · Violation of the Week · Seasonal Moments · Fridge Card · Week at the Desk · Micro-Motion). | Backlog RD-6…RD-11, NEXT slate | M each (RD-9: S) |
| P3 | Officer Development O-1 (Drill Library opens) → O-2 → O-3 (rides the Bureau/F-10 console). | Officer Area design waves table | M per wave (O-3 rides F-10: L) |
| P4 | Profession wave 2 (S5, S7, S8, S9, W3, W5, W7) + Support Systems (W4) fast-follow + Support Plan worksheet (W8/CS-10). Corner wave-2 copy re-enters Eric's approval gate (E1 pattern). | Backlog CS-3/CS-5/CS-6/CS-10 | M–L |
| P5 | Google Play path: TWA packaging → Eric's account taps → 12 testers × 14 days closed test → production application. Starts only after domain-live + B3's pin + the sitting's vault proof. | App Store dossier §1.5/§5 | ≈3–4 weeks elapsed |
| P6 | Bureau Plan / Training Officer Console (F-10/GF-11) incl. the consent + firewall design pass — Eric approves the field whitelist and same-cert-overlap ruling at that design pass (a §4-class gate when it arrives). | Bureau Plan Sequencing advice §3 | XL (≈12–15 days per the advice memo's costing) |

---

## 4. Needs from Eric — reserved gates only

1. **Mental Health Corner copy approval (per page, final copy):** W1 Corner home (`wellbeing.html` / `/profession/wellbeing`), W2 Help Now (`help-now.html` / `/profession/wellbeing/help-now` / the app's offline `help-now.html`), W6 Resource Directory (`mh-resources.html` / `/profession/wellbeing/resources`). Approval of a draft or of a sibling page does not count (charter Gate 1). Until this lands, the Corner cannot pass L13 and the section cannot hold at standard. Nothing else about the Corner needs him — the pages are built, the resources were verified at authoring, and the commerce census is zero.
2. **Nothing else in this layer is Eric-gated today.** For the record, the two future gates already on the books (not asks now): (a) the Bureau consent design pass — field whitelist + same-cert-overlap ruling — before the post-launch console build (P6); (b) his store taps when the Play path reaches them (P5). No accuracy pass, public claim, or spend in this section is currently waiting on him beyond the Corner.

---

## 5. Consumer-test probes (Panel Round 2 / expanded user studies — this layer only)

1. **Cross-surface continuity:** start a task on one surface, finish on another — read a Profession page on the static site, then find the same page in the app and the webapp. Where do personas notice they have "changed rooms"? Does anything they learned (where the Corner lives, where their library is) transfer?
2. **The officer front-room split:** a training officer lands on the static `officers.html` framing page vs the app `departments.html` full front room vs the webapp (no `/officers`). Probe: can the officer state, from each surface, (a) what a crew pack costs per seat, (b) what they would receive after buying (activation confirmation, bridge report), (c) what their members would be told at seat setup? Any surface where (b) or (c) can't be answered is a trust finding.
3. **Requests channel follow-through belief:** after using a "Want to see something added?" block, ask the persona: "What do you believe happens to your request, and when?" The copy promises weekly backlog review — measure whether the mailto handoff (leaving the site into an email client) breaks that belief, especially on mobile and for the officer variant.
4. **Tutor expectation-setting:** personas meet the Ask-the-Desk pointer cards on the static site and in the app (which route to the web library). Probe comprehension: where do they expect the tutor to live, what do they expect it to know (only Desk material vs the open internet), and does the "pace, never a promise" framing land? Repeat inside the webapp after first real tutor use.
5. **License comprehension:** after viewing a buy page and a library header ("Licensed to {name} ({email})"), ask buyers in their own words: what can you do with what you bought — share it with a crewmate? Print it? Use it on two devices? The goal is informed buyers, not gotchas; any answer of "I can just give my login to my partner" is a copy finding.
6. **The Corner's one-tap promise (findability only, per the charter's care rules):** the N5 spouse/partner task from charter L15, run on **each** surface — footer line on static, native Help Now in the app (including offline: airplane-mode the PWA and repeat), webapp footer. Record taps and wrong turns; no persona simulates a crisis.
7. **Profession hub orientation:** cold-land personas (cadet, career switcher, 62-year-old career-changer) on the hub: can they sort themselves ("Where are you?"), reach interview help in ≤3 taps, and state what the section will NOT do (no placement, no counseling)? Include the Watch-Outs prevention question to the rural volunteer persona from the charter.
8. **Account lifecycle under stress:** new-account empty states on every surface (profile with no runs, library with no purchases, Mission honest-empty), then the returning-member-with-expired-token case (the known `pd_sb_token` first-load lockout that self-heals on reload) — does the persona recover unaided, or read it as "my purchases are gone"?
9. **Dark mode as a night-shift product:** the N3 night-shift persona studies at 3 AM on a phone across all three surfaces — is dark mode consistent (same surfaces dark, no light islands), and do the app and site feel like one product at night?
10. **Streak/freeze comprehension across surfaces:** a persona who missed a day on the app, then checks the site and webapp — is the held streak (freeze spent) explained identically everywhere, and do they understand the one-per-month rule without being taught twice?

---

## 6. Builder-bias flags

Claims in the record that rest on the builder's own summary rather than independent verification. (Not accusations — the Desk's own law is "nobody verifies their own work," and these are the places the second signature is missing.)

1. **The Profession Hub and Department Build report is self-verified end to end.** Its proofs (BUILD OK run twice, app tests 96/96, webapp build/lint green, 418 F3 canaries, X6 census 144/144, Corner commerce census 0, both verification logs) were all produced by the building lane. Unlike the Retention Top 5, Account Deletion, Nav Pathway, and Security F3 — each of which has a separate cross-verification file — **no cross-verification dossier for the hub build exists on disk.** Every number in it should be treated as builder-asserted until an independent lane re-runs them on the committed bake (B1 first).
2. **Fix Loops A, B, and C carry builder-run proofs only.** Fix Loop B's endpoint rig and guard attack battery, and Fix Loop C's censuses and contrast recomputations, are thorough and specific — and were all run by the loops' own builder. No independent cross-verification file for Loops A/B/C exists. The license/vault posture in §2 of this review is therefore "verified present on disk by this reviewer" (routes, lines, envelopes exist as described) but "not independently behavior-proven" beyond the builders' rigs.
3. **The Consolidated Scorecard's ≈90.1 is stale as a current-state claim.** It was compiled on bake `16b3589` and its own text itemizes the remainder against that tree. The hub build, the HazMat desks, the four-tab nav, Fix Loops A/B/C, and Packet Integration all landed after or outside it. Any reuse of "≈90.1" (or "every fixable defect is fixed") for the current tree inherits the builder-era baseline without re-measurement.
4. **Fix Loop C's "H8 — App stylesheet stale fork. FIXED." overstates its own diff.** The loop added the missing HazMat/dark block (real, verified), but the fork itself — 307 diff lines between the site and app sheets — was never censused. The word FIXED rests on the builder's scoping of the item, not on a parity measurement (see G12).
5. **`files/Learning Loop - 2026-10-17.md` asserts instrumentation "(added to the integration build)" that does not exist.** The parenthetical presents a plan as a completed integration step; the three named artifacts are absent (G6). This is the clearest case in the layer of a summary claiming a state the disk contradicts.
6. **The App Store Readiness dossier's F3 judgment ("partially fixed") was inherited, then overtaken.** It quotes the Security fix round's re-judgment; by the time Fix Loop B landed, both the state and the gate had moved, but the dossier — the document the store path will be sequenced from — still carries the older verdict as its §1.3 hard gate (G10).
7. **Member Join build report's own caveat is easy to lose.** It states plainly that the parallel BYOB tiered extension "is not verified by this report" and that tmp-build tooling re-sync was owed — yet the integration proceeded and later reports cite the join placements as verified (commit `987a1a2`) without the caveat traveling with them. The placements themselves are fine on disk; the BYOB-anchor extension it flagged remains an open verification debt in the platform layer.
8. **Properly verified, for contrast (NOT bias flags):** the tutor's five decisive claims (independent Webapp Lead rig, `hidden_files/AI Tutor Build - 2026-10-17.md` + hardening round), Account Deletion (separate cross-verification file, 39/39), Retention Top 5 (separate cross-verification + manager sign-off), and QOTD N=390/STEP=89 (re-verified directly from `files/app/qotd-pool.js` in this review). The pattern is consistent: where a second lane signed, the claims held up in this pass; the flags above are exactly the places no second lane has signed yet.

---

## 7. Proposed backlog deposits (tagged SECTION) — for the Coordinator to append centrally

- **[SECTION] PLAT-1 Commit-before-audit discipline** — No build report may be cited as state until its stack is committed; the Coordinator's integration checklist gains a "committed? cross-verified?" pair of fields per build. (Closes the G1/G2 pattern, not just this instance.)
- **[SECTION] PLAT-2 Webapp officers parity + a standing three-surface route census** — A scripted route census (static pages ↔ app pages ↔ webapp routes, with ruled exceptions listed) run in the pipeline, so a missing `/officers` fails the bake instead of a reviewer's memory. (G3)
- **[SECTION] PLAT-3 Tutor-in-the-App contract-first build** — Spec and API contract (B12) land and are cross-verified before any app tutor code is written; acceptance runs name their tutor mode explicitly (mock vs live). (G4)
- **[SECTION] PLAT-4 Learning Loop instrumentation as a launch-window build** — Funnel events, Flag-this-question, and the aggregate per-question stats view ship in the first post-sitting build if they miss the sitting, so the launch window's data is captured retroactively wherever the attempts data allows. (G6)
- **[SECTION] PLAT-5 License detective layer** — Session-signal logging (Gap 1c) plus a quarterly L11-L self-census re-run as a Keeper item, so license posture is re-proven on a cadence, not only at audits. (G7)
- **[SECTION] PLAT-6 Bridge-before-first-sale rule** — No crew pack may be sold (test mode included) until the bridge ops package (ledger, activation confirmation, rollup template, disclosure letter) exists as files; the rule goes in the Refund Ops Runbook's family of ops docs. (G8)
- **[SECTION] PLAT-7 Store-dossier freshness rule** — The App Store Readiness dossier is refreshed at every sitting-adjacent milestone (domain-live, F3-class remedy, iOS fix round), with a dated "facts verified against the bake" line, because the Play clock makes stale sequencing expensive. (G9/G10)
- **[SECTION] PLAT-8 Stylesheet divergence census as a Designer-lane standing item** — One classified diff (intentional vs drift) per surface pair, refreshed each Designer rotation, replacing the sync-or-fork argument with a list. (G12)
- **[SECTION] PLAT-9 Keeper-instruction drift check** — Each Keeper run opens by verifying its own instruction file against the current tree (page names, redirects, routes); a stale instruction is a run-stopping finding, reported, never improvised around. (G13)
- **[SECTION] PLAT-10 Requests-intake ledger** — A single tracked intake (date, surface, ask, disposition) fed by the Keeper's inbox step; the weekly review the copy promises becomes auditable. (G14)

---

*End of Lane 5 review. Companion lanes own: cert-desk content (per-desk SME lanes), prices/copy meaning (Conversion), question accuracy (SME). This review judged only whether the cross-cutting layer is complete, honest, and proven — and where it is not, said so with the file path attached.*
