# L3 — Games Lane — Grand Consensus Audit RE-RUN (RR-L3)

**Run identity:** Goal HEAD `c48c94f` (content HEAD `adb8427` + results-report commit; working tree clean except two cron-updated log files) · baked tree `~/workspace/tmp-build/views/` stamped Oct 18, 2026 15:06 UTC (bake day = audit day, UTC day 20744) · surfaces audited: baked static site tiers (`visitor` / `member` / `plus`) + baked static app (`views/app/`) + webapp full-bank surfaces for TEI (the only place TEI ships).
**Method key:** *Played* = engine driven start-to-finish by scripted DOM interaction (jsdom against the baked files, served from disk / local HTTP; jsdom is the house substitute for a browser) — answers were clicked through the real controls, choosing options by the **live reshuffled run's remapped key**, so a perfect score proves the shipped key grades correctly at every shuffled position, and an all-wrong run proves the inverse. *Harness* = the project's own suites re-run by this lane. *Data-verified* = scripted cross-check of shipped data against its source of truth.

---

## Instruments re-run by this lane (counts as emitted NOW)

| Instrument | Result |
|---|---|
| Site QA (`tmp-build/qa.py`, source level) | **ALL CHECKS PASSED** — 52 pages (incl. track-game click-path, retention/freeze harness, dead-button audit, position-balance guards) |
| Baked a11y guard (`qa.py --baked`) | **PASSED** — 148 baked pages, 144 aria-live regions (floor 132) |
| App test suite (`files/app/tests/run-tests.mjs`) | **116 passed, 0 failed** |
| F3 guard on the baked app (`f3_guard.py views/app`) | **CLEAN** — v2 vault encrypted (member + PLUS envelopes), **509 canaries clean** (114 member, 395 plus; count grew from 418 with the Wave 2 banks) |
| TEI audit (`webapp/scripts/tei-audit.mjs`) | **106 passed, 0 failed** — unit key validation, golden byte-identical grading, E2E over HTTP (payload key-free, non-owner 403, all-or-nothing, forged-safe), multi/order SSR, sample single-only, QOTD data phase |
| Retention audit (`webapp/scripts/retention-audit.mjs`) | **ALL GREEN** — incl. the RD-4 wrapper backwards-clock cases |
| This lane's jsdom play rigs (baked artifact) | site games **30/31** (the one FAIL was this auditor's own read race — the track-game score element is re-created empty when Q2 renders; substance re-proven by a focused state probe, see Tracks) · site timed **14/14** · flashcards + QOTD **30/30** · tier locks + shipped app **28/28** · app unlocked play **15/15** · TEI/word-search unit plays **12/12** |

---

## CRITICAL RE-CHECK — Run 1's L3-01 (S1, tier scrub) — FIXED AND PROVEN

Run 1 found the visitor/member static bytes carried the full PLUS/member game datasets in plaintext. The fix (`tier_scrub.py`, fail-closed at bake time in `build_all.py`) was re-audited by **this lane's own byte census on the baked views** — first with Lane 3's original fragments, then with an exhaustive whole-tree probe (every distinctive string of every PLUS dataset searched across *every file* of the lower tiers, so no alternate leak path can hide):

**Marker census (fragments from `tier_scrub.py`, re-run by RR-L3):**

| dataset fragment | visitor | member | plus |
|---|---|---|---|
| Crossword grid row (CW) / CW2 head / Racer set (RQ) / Word Search bank (WSBANK) | **0 / 0 / 0 / 0** | **0 / 0 / 0 / 0** | 1 / 1 / 1 / 1 |
| Spot the Violation (VQ) / Mini-Exam (MQ) / Track games (TQ) — member sets | **0 / 0 / 0** | 1 / 1 / 1 (intact) | 1 / 1 / 1 |
| FC_DECKS marker (flashcards.html) | **0** | 1 (intact) | 1 |
| Timed-bank stem (timed-bank.js) | **0** (153-byte stub, `const TBANK=[]`) | 1 (intact) | 1 |
| PLUS QOTD archive `<b>Answer:` | **0** | **0** | 2 |

**Whole-tree probe (stronger than the marker census):** TBANK stems **0/50** anywhere in the visitor tree · Racer rationales (the keys' explanations) **0/10** in visitor *and* member · crossword answer words **0/12 + 0/12** in visitor *and* member · word-search bank words **0/20** in visitor *and* member · archive `.live` inners are **empty (length 0, 0)** in visitor/member vs 756/503 chars in plus. PLUS view fully intact: plus `timed-bank.js` is **byte-identical (md5) to the site source**, member `timed-bank.js` likewise; all datasets present at full size (RQ 10, VQ 6, MQ 10, TQ 36, CW/CW2 12+12 words, FC 6 decks × 15). App surface: every marker **0** in the whole baked app tree (plaintext), vault.enc.json present (599,839 bytes), F3 guard clean above. The only lower-tier hits the probe produced trace to ruled free surfaces, not the scrubbed datasets: flashcard/track stems appearing inside the free cert-page sample arrays (`spfi2Q`) and the free CERTQ teasers (see RR-L3-07).

**Play proof per tier (jsdom, real clicks):** visitor games.html — all 14 locked sections hide `.live` and show lock notes, datasets evaluate to the stubs (RQ 0, VQ 0, MQ 0, CW size 0, TQ 0 questions), a forced `tqStart('F2')` renders no questions and does not crash · visitor timed-test — TBANK `[]`, both modes locked · visitor flashcards — zero deck buttons · visitor/member archive — answers `display:none` behind the PLUS lock note · member — PLUS sections (5) locked with the PLUS note, member sets intact and playable (Mini-Exam starts, Sprint starts from TBANK, 6 flashcard decks) · plus — zero lock notes, open badges, archive answers visible. **L3-01 is CLOSED.**

## Run 1's L3-02 (S3, one-day QOTD bake) — FIXED, with the recorded deviation re-verified

Static tiers now carry the windowed map; the app keeps the F3 today-only shape. Re-verified on the baked files: static `PD_QOTD_WINDOW` = **38 items, days 20737–20774 = bake day −7…+30**, every item **byte-equal to the canonical pick** for its day (38/38 stem + options + key); `pdQotdFor` serves in-window days and returns **undefined at 20736 and 20775** (both edges, played in-page). App `qotd-pool.js`: window `{}`, `PD_QOTD_TODAY` day 20744 identical to canonical. One wording correction to the re-run brief, recorded as RR-L3-03 below: the window is **not keyless item-by-item** — see the observation.

## QOTD — canonical algorithm re-derived (constants NOW)

Re-derived from `qotd_pool.py` by execution, not by quoting reports: **N=480, STEP=89, EPOCH=20742**; gcd(89, 480)=1; pool composition ff1 150 + **emt 130** (the 20 TEI items excluded exactly) + ff2/fi1/fi2/cfi 50 each = 480; **480 consecutive days → 480 distinct picks** (full cycle, no early repeat). Baked engines on all four surfaces (visitor/member/plus/app) carry STEP 89 / EPOCH 20742 / N 480 with `QOTD_POOL=[]`. The baked TODAY item (day 20744, the EMT opioid/BVM item, key 0) is identical to `pick(20744)` and renders on qotd.html, the site home, and the app home — one pick on every surface. Webapp parity: replicating `lib/questions.ts`'s pool derivation from the shipped JSON banks gives 480 singles whose **stems match the static pool in identical order, 480/480**.

**Streak/freeze — played through the shipped wrappers:** the baked `pdStreakAdvance` matrix **8/8** (started / same-day no-op / continued / freeze / freeze-already-spent reset / two-day reset / **month-boundary freeze keyed to the missed day** — Jan 30 → Feb 1 answer stamps `fzDay 2026-01-31`, `fzMonth 2026-01`, streak 12→14 / **backwards clock: stored `last` unchanged, event `already`, no punishment**); `retention.js advanceStreak` is output-identical to the pool engine on all 8 cases. Played end-to-end on qotd.html: first answer starts streak 1, same-day revisit shows the rep-in line and a re-answer **does not double-count**, a seeded 2-day gap answers into **"Freeze used — streak held at 8"** with `fzDay` = yesterday, and the freeze rule line prints verbatim (*"One freeze a month — life happens. It covers a missed day automatically."*).

---

## Engine-by-engine results (16/16 played)

| # | Engine | Surface(s) | Result |
|---|---|---|---|
| 1 | Lookup Racer (PLUS) | site games · app demo | Perfect **10/10** both surfaces; double-click consumes exactly one round/one point; **natural 15.0 s round timer** fired untouched and scored the round missed ("Time or wrong pick.") |
| 2 | Spot the Violation | site · app | Perfect **6/6** and all-wrong **0/6** both surfaces (see RR-L3-04 pattern note) |
| 3 | Crossword № 1 | site | **84** input cells; perfect fill **"12 of 12 words fully correct"**; one bad letter drops the score. Data check: 12 words, **0 letter errors vs grid, 0 orphan cells** |
| 4 | Crossword № 2 | site | **64** input cells; perfect fill **12/12**; one bad letter drops it. Data check: 12 words, 0 letter errors, 0 orphans |
| 5 | Word Search (daily-seeded) | site | All **8/8** listed words located in the rendered grid and clicked first→last to *"8 of 8 found. Full board — nice hunting."*; end→start click does **not** count. Generator replicated verbatim for **1,865 consecutive days: every day places all 8 listed words** (no unfindable-word day) |
| 6 | Mini-Exam (10Q) | site · app | Perfect **10/10**, all-wrong **0/10**, weakest domain named; **expiry scores the full denominator (2 of 10)** and finishes — no ghost run |
| 7–12 | Six track games (F2→FI-II, F1→FI-I, FF1→FF-I, FF2→FF-II, CFI, EMT) | site | Perfect **6/6 each**; double-click probe on FF1: run state stays {i:1, s:1} after repeat clicks on disabled buttons (no duplicate-run exploit); mid-run restart resets cleanly to Question 1 |
| 13 | Member Sprint (25Q) | site timed-test · app demo | Perfect **25/25 — 100%** both surfaces; 1800 s budget; double-submit consumes one question; **expiry: 3 of 25 — 12% (time expired)**, full denominator, finished |
| 14 | Exam Sim (50Q, PLUS) | site timed-test · app demo | Perfect **50/50 — 100%** both surfaces, incl. after pause/resume; 7200 s budget; **expiry: 0 of 50 — 0% (site), 1 of 50 (app)**; restart into the other mode fully resets (ti=0, clock=7200, Q1 of 50) |
| 15 | Flashcards — Due-at-the-Desk | site flashcards · app demo | See due-math table below — full matrix played through the shipped UI on the site, plus the app twin's Learn path and deck finish |
| 16 | Question of the Day + streak/freeze | site qotd + home · app home · webapp pool | See QOTD section above |

**Pause honesty (both timed surfaces, played):** pausing freezes the clock (tsec unchanged over a real 1.5–1.7 s wait), blocks scoring (site: `tans` refuses while paused and the body is pointer-locked; app likewise), and is disclosed — site in-run message verbatim: *"⏸ Paused — the clock is stopped. Life happens. (On the Exam Sim, the pause is noted on your result.)"*; Exam Sim end screen on **both** surfaces: *"⏸ Paused 1× during this run — an exam-true run can't pause, so read this score as practice, not a verdict."* App Desk Check then **excludes** the paused Sim from measurement and says so verbatim (*"A paused Exam Sim counts as practice, not measurement, so it is left out of this verdict."* — verified live: after a Sprint + a paused 100% Sim the verdict read "Only 1 measured run"; a clean Sim raised it to 2).

**Answer keys:** every played run above was answered through the live reshuffle (site `shuffleOpts`/`tqShuffleOpts`, app `remapOpts`), so perfect/zero scores across 16 engines × 2 surfaces prove keys survive option re-dealing with no position drift. Timed-bank keys were played from the baked `timed-bank.js` itself (md5-identical to source).

**Flashcard due math — exercised through the SHIPPED wrappers (seeded piles driven through the real UI, site; app twin spot-played):**

| Case | Expected | Observed |
|---|---|---|
| Mark Learn | due +1d, stage 0 | ✓ (storage `pd_flashcards_v1`: due = today+1, stage 0; fresh Know marks carry no schedule) |
| Know at due, stage 0 | due +3d, stage 1 | ✓ |
| Know at due, stage 1 | due +7d, stage 2 | ✓ |
| Know at due, stage 2 | graduates (due/stage cleared, stays in Know pile) | ✓ |
| Missed Know at review (marked Learn) | restarts: +1d, stage 0, moves to Learn pile | ✓ |
| Learn-pile card, Know at due, stage 0 | due +3d, stage 1, moves to Know pile | ✓ |
| Due card ordering | the 5 seeded due cards lead the session (deck header notes the due lead; queue = 5 due + 10 fresh) | ✓ |
| Know *before* the due day | schedule unchanged (shipped `onMark`, both surfaces' twin) | ✓ |
| Pile persistence | piles survive in `pd_flashcards_v1` / `pd_app_flashcards_v1`; Review offered for the learning pile; app deck plays to its finish state | ✓ |

**Locks:** see the Critical Re-Check — UI locks *and* byte locks now hold on every tier and every PLUS engine. On the app as shipped, the vault state is **locked**: TBANK/RACER/VIOLATIONS/MINIEXAM/FLASHCARDS/TRACKQ are all `null`, no decks build, Sprint and Racer starts are inert. The free diagnostics play as shipped (6 certs × 15), and F-1 persistence re-verified on the app: 3 answers + Next persist `pd_app_diag_run_ff1` {picks: 3, i: 3}; a fresh window offers the rendered resume card ("3 of 15 answered") and resume lands on **Question 4**.

**TEI (NEW since Run 1) — LIVE in the EMT bank, played:** the shipped EMT bank carries exactly **20 TEI items (emt-131…emt-150: 12 multi, 8 order)**, all with `answerIndex` = −1 sentinel; `validateQuestion` passes on **all 550 shipped bank records**. Played scoring through the shipped `lib/tei.ts`: exact key correct **20/20**; one-missing fails **20/20**; one-extra fails **12/12** multi; adjacent swap fails **8/8** order; empty and unanswered score wrong **20/20** — all-or-nothing holds everywhere. Keys spot-match the Wave 2 approval table (e.g. emt-131 order 2→6→3→5→1→4 = stored [1,5,2,4,0,3]). Grading lives in bank index space; `QuizEngine` translates display→bank at the boundary (`originalIndexFor`), the multi branch renders checkboxes with a live *"n of N selected"* count (`aria-live="polite"`) and submit disabled at zero, and the **order branch** renders rows with ↑/↓ buttons whose `moveOrder` swaps adjacent entries with bounds no-ops, drag as the mouse path, the initial arrangement = the displayed (shuffled) order so an untouched item submits what the student saw. The re-run TEI audit (**106/106**, this lane) proves the same over HTTP on the built webapp: public payloads carry `type` but **no key field**, non-owners get 403 with no key material, forged payloads grade safely, and the sample page serves **single-only** fixtures. Static/app surfaces carry **no TEI data at all** (grep census: `answerIndices`/`correctOrder` = 0 files in the baked views) — TEI surfaces only on webapp full-bank surfaces, and sample + QOTD stay single-only by design ( EMT sample/QOTD filter yields exactly the 130 singles).

**Spot the Violation framing:** PASS, re-verified verbatim on the bake: fi1.html and fi2.html Practicals state *"ICC Fire Inspector I/II has no practical exam"* (written, open-book only) and label the game *"practice for the job, not for an exam station."* The games page and app demo make no practical-exam claim for it (zero "practical" hits in either on this bake). **HazMat Awareness, HazMat Operations, and Driver/Operator carry NO games** — zero engine markup on the three baked desks (only the global nav link to games.html).

---

## Findings

### RR-L3-01 — Run 1 L3-01 (was S1) — RESOLVED
Tier scrub fixed and independently re-proven by this lane's marker census + whole-tree probe + per-tier plays (numbers in the Critical Re-Check above). Visitor PLUS datasets = **0** on every named dataset; member PLUS = **0** with member sets intact; PLUS view fully intact.

### RR-L3-02 — Run 1 L3-02 (was S3) — RESOLVED (with the Fix Sweep's recorded deviation)
Static windowed QOTD map (−7…+30, 38 items, all canonical) + app today-only shape, both re-verified on the baked files and in-page at both window edges.

### RR-L3-03 — S4 Observation — the QOTD window items carry their own day's key
The static window's 38 items each include the `a` answer index (38/38) — the re-run brief's word "keyless" is accurate for the **pool** (`QOTD_POOL=[]` on all four surfaces; the 480-item keyed pool ships nowhere) but not item-by-item for the window. This is the recorded design, not a leak: each window item is the Desk's free daily publication for its own day, and the free QOTD grades in the browser, which requires the day's key on the client (the same posture as today's item in the F3 remedy). It exposes no PLUS dataset — QOTD is free on every tier; the PLUS archive is separately scrubbed to 0. Recorded so the Coordinator can rule if "keyless" was meant literally; making the window keyless would break QOTD grading on static tiers for every day except bake day.

### RR-L3-04 — S4 Observation — Spot the Violation's correct action is uniform
Played: always choosing the option beginning "Write it up — …" scores **6/6 on both surfaces** without reading the scenarios. The keys are *correct* (every scene is a violation whose correct call is a write-up, each with its own rationale), so this is a pattern-resistance note, not a key defect: a future wave could vary the correct-action phrasing if the team wants the score to resist pattern play.

### RR-L3-05 — S4 Observation — timed engines give per-question rationale feedback, incl. the Exam Sim
On both timed surfaces, answering shows the item's rationale immediately (`tscore` = the rationale line) in Sprint, Mini-Exam, and Exam Sim alike — one shared feedback engine, consistent and unconcealed; the Sim's exam-true framing is carried by its pause disclosure (verified verbatim). Carried forward from Run 1's L3-03: the pause/measurement asymmetry stands as recorded there (a paused Sprint/Mini still counts as measured in the app Desk Check; every printed rule matches the code — re-verified for the Sim exclusion, which is the only exclusion the printed standard claims).

### RR-L3-06 — S4 Observation — vault source-context check vs const-declared datasets (dev context only)
`vault.js plaintextPresent()` reads `window.TBANK`/`window.RACER`, but the source datasets are `const`-declared (lexical, never window properties), so the internal source-tree preview never auto-readies via that path. The production path is unaffected and was played end-to-end in this audit: `applyDatasets` (the decrypt step) → settle ready → `pdKeyedBoot` builds all 8 decks. No customer surface is involved; noted for the Webapp Lead's backlog.

### RR-L3-07 — S4 Observation — track-game questions also live as free cert-page teasers (by ruling)
The free CERTQ teasers on the cert pages are stem-identical to the six track-game sets (verified 6/6 on FI-II) and carry keys as free try-it quizzes. That is the ruled teaser surface (registry-kept, SME-passed 36/36, outside every bank/pool/corpus per the gate record) — the scrubbed games.html datasets are clean — but it means track-game *content* is not member-exclusive in substance. A product-design fact for the Coordinator, not a scrub failure.

**Finding counts:** S1 ×0 · S2 ×0 · S3 ×0 · S4 ×5 (RR-L3-03…07, all observations with dispositions stated; none is a defect against a shipped promise or a charter question). Run-1 blockers RR-L3-01/02 are resolved. Run-1 observations L3-03/L3-04 stand as carried in RR-L3-05 and the session-pickup note below.

**Engines that could NOT be exercised:** none. All 16 in-scope engines were played start-to-finish. App timed/game engines were played on the baked demo's own engine code after the production unlock path was simulated (`applyDatasets` with the source datasets the vault decrypts — dataset identity with the vault payload is proven by the app suite's F3 decryption/golden-scoring tests, re-run green by this lane, and by the F3 guard's 509-canary sweep); the baked app's locked visitor state was played as-shipped. Site games/timed runs keep no state across refresh (clean restart, no ghost, no partial credit) — re-confirmed incidentally across rigs; no shipped copy promises game-run pickup (F-1 persistence, verified above, belongs to the diagnostics).

---

## Verdict

**PASS** — Run 1's only product S1 (the tier leak) is fixed and re-proven at the byte level by this lane's own census (visitor PLUS = 0, member PLUS = 0 with member sets intact, PLUS fully intact); the one-day QOTD bake is fixed on static tiers with the app deviation re-verified; every engine starts, plays, scores, and finishes with correct keys at shuffled positions, honest timers at expiry, verbatim pause disclosure, exact flashcard due math, and exact QOTD/streak/freeze semantics incl. the backwards-clock case; and the new TEI formats render and score all-or-nothing where they ship, nowhere they shouldn't. The five S4 observations are recorded with dispositions and block nothing; if the Coordinator counts any observation as an open finding, this verdict converts to FAIL on that item alone.

`L3 Games — verdict: PASS — auditor: RR-L3 lane — date: 2026-10-18 — engines played: 16/16`
