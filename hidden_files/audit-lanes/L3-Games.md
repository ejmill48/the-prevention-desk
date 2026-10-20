# L3 — Games Lane — Grand Consensus Audit

**Run identity:** Goal HEAD `8f46638` · baked tree `~/workspace/tmp-build/views/` (bake stamped Oct 18, 06:48 UTC) · surfaces audited: baked static site tiers (`visitor` / `member` / `plus`) + baked static app (`views/app/`).
**Method key:** *Played* = engine driven start-to-finish by scripted DOM interaction (jsdom against the baked files, served over local HTTP; this VM's Chromium refuses loopback, so jsdom is the accepted substitute) — answers were clicked through the real controls, choosing options by the **live reshuffled run's remapped key**, so a perfect score proves the shipped key grades correctly at every shuffled position, and an all-wrong run proves the inverse. *Harness* = the project's own suites re-run by this lane. *Data-verified* = scripted cross-check of shipped data against its source of truth.

---

## Instruments re-run by this lane (counts as emitted NOW)

| Instrument | Result |
|---|---|
| App test suite (`files/app/tests/run-tests.mjs`) | **116 passed, 0 failed** (matches the 116/116 post-tutor-build baseline) |
| Site QA (`tmp-build/qa.py`, source level) | **ALL CHECKS PASSED** — 52 pages; includes track-game click-path runtime test, retention/freeze harness, fi2 sample runtime test, dead-button audit, position-balance guards |
| Baked a11y guard (`qa.py --baked`) | **PASSED** — 148 baked pages, 144 aria-live regions (floor 132) |
| This lane's jsdom play harnesses (baked artifact) | games.html **43/43** · timed-test.html **19/19** · app demo.html **27/28** (the one FAIL was this auditor's own wrong expectation — the readiness average correctly included an 8% expiry run; substance re-verified, see Flashcards/QOTD notes) · flashcards + QOTD + cert F-1 **24/24** · final spot-checks **4/4** |

One harness defect found and fixed *in this lane's own tooling* during the audit (a wrong score-element ID in my crossword loop made Crossword № 2 appear to score 11/12); the product was proven correct by five independent re-runs (12/12). Recorded here so no later reader mistakes the artifact for a product finding.

---

## Engine-by-engine results

| # | Engine | Surface(s) | Method | Result |
|---|---|---|---|---|
| 1 | Lookup Racer (PLUS) | site games.html · app demo | Played | Perfect 10/10 both surfaces; double-click consumes exactly one round/one point; **natural 15.0 s round timer** left untouched fired on its own and scored the round missed ("Time or wrong pick.") — matches the printed "15 seconds a round, 10 rounds" |
| 2 | Spot the Violation | site · app | Played | Perfect 6/6 and all-wrong 0/6 both surfaces |
| 3 | Crossword № 1 | site | Played + data-verified | 84 input cells; perfect fill scores "12 of 12 words fully correct"; one bad letter drops exactly its word(s). Data check: 12 words, 0 letter errors vs grid, 0 orphan cells |
| 4 | Crossword № 2 | site | Played + data-verified | 64 input cells; perfect fill 12/12; per-word corruption bisection (crossing words drop 2, others 1) all correct. Data check: 12 words, 0 letter errors, 0 orphans |
| 5 | Word Search (daily-seeded) | site | Played + generator replication | All 8 listed words found in the rendered grid and clicked start→end to "8 of 8 found. Full board — nice hunting." Generator replicated for 500 consecutive days: **500/500 days place every listed word** (no unfindable-word day). Interaction matches the printed instruction verbatim ("Click a word's first letter, then its last letter" — end→start correctly does not count) |
| 6 | Mini-Exam (10Q) | site · app | Played | Perfect 10/10, all-wrong 0/10, weakest domain named; budget 24:00 = printed "2.4 minutes each, 24 minutes on the clock"; double-submit consumes one question; **expiry scores the full denominator** (site 2 of 10, app 2 of 25-class scoring verified on Sprint) and sets finished — no ghost run |
| 7 | Exam 67 Sprint → FI-II (track F2) | site | Played | Perfect 6/6; all-wrong 0/6 |
| 8 | Code Basics Sprint → FI-I (track F1) | site | Played | Perfect 6/6 |
| 9 | Size-Up Challenge → FF-I (track FF1) | site | Played | Perfect 6/6; double-click = one question/one point; mid-run restart resets cleanly to Question 1 (no ghost) |
| 10 | Senior Firefighter → FF-II (track FF2) | site | Played | Perfect 6/6 |
| 11 | Which Standard? → CFI (track CFI) | site | Played | Perfect 6/6 |
| 12 | Patient Call → EMT (track EMT) | site | Played | Perfect 6/6 |
| 13 | Member Sprint (25Q) | site timed-test · app demo | Played | Perfect 25/25 — 100% both surfaces; 1800 s budget; double-submit consumes one question; **expiry: 3 of 25 — 12% (site), 2 of 25 — 8% (app)** — full denominator, finished flag set |
| 14 | Exam Sim (50Q, PLUS) | site timed-test · app demo | Played | Perfect 50/50 — 100% both surfaces, incl. after a pause/resume; 7200 s budget; **expiry: 0 of 50 — 0%**; mid-run restart into a different mode fully resets state |
| 15 | Flashcards — Due-at-the-Desk | site flashcards.html · app demo | Played + seeded-wrapper exercises | See due-math table below |
| 16 | Question of the Day + streak/freeze | site qotd.html · site index · app index · baked pool engine | Played + engine matrix | See QOTD section below |

**Pause honesty (both timed surfaces, played):** pausing freezes the clock (tsec unchanged over a 1.6 s real wait), blocks scoring (site: `tans` refuses while paused; app: answer buttons disabled while paused), and is disclosed — site in-run message verbatim: *"⏸ Paused — the clock is stopped. Life happens. (On the Exam Sim, the pause is noted on your result.)"*; Exam Sim end screen on **both** surfaces, byte-identical: *"⏸ Paused 1× during this run — an exam-true run can't pause, so read this score as practice, not a verdict."* App Desk Check then excludes the paused Sim from measurement and says so verbatim (*"A paused Exam Sim counts as practice, not measurement, so it is left out of this verdict."* — verified live: verdict stayed "Only 2 measured runs" with the paused 100% Sim recorded, and firmed only after a clean Sim).

**Answer keys:** every played run above was answered through the live reshuffle (site `shuffleOpts` / `tqShuffleOpts`, app `remapOpts`), so perfect/zero scores across 16 engines × 2 surfaces prove keys survive option re-dealing with no position drift. This lane also read-verified the Racer (10/10) and Violation (6/6) keys against their printed citations during code review, and the app suite's golden-scoring tests (decrypted bank grades identically: perfect/zero/mixed) passed in the 116.

**Flashcard due math — exercised through the SHIPPED wrappers (seeded piles driven through the real UI, both surfaces):**

| Case | Expected | Observed (site + app) |
|---|---|---|
| Mark Learn | due +1d, stage 0 | ✓ (due 2026-10-19 from 2026-10-18) |
| Know at due, stage 0 | due +3d, stage 1 | ✓ |
| Know at due, stage 1 | due +7d, stage 2 | ✓ |
| Know at due, stage 2 | graduates (due/stage cleared, stays in Know pile) | ✓ |
| Missed Know at review (marked Learn) | restarts: +1d, stage 0, moves to Learn pile | ✓ |
| Due card ordering | due cards lead the next session, flagged "⏰ due review" | ✓ |
| Pile persistence | Know/Learn piles survive in `pd_flashcards_v1` / `pd_app_flashcards_v1` | ✓ (deck played to "Deck progress saved" finish; Review/Restart wired) |

(Know *before* the due day changing nothing, and pre-change pile migration, are pinned by the qa.py retention harness and app checks — both re-run green by this lane.)

**QOTD:** constants in the baked engine are exactly **N=390, STEP=89, EPOCH=20742**; gcd(89, 390)=1 (full cycle, no early repeat). The baked `PD_QOTD_TODAY` item for day 20744 is **byte-identical** to the canonical pool pick `pool[((20744−20742)·89) mod 390] = pool[178]` (the EMT BVM/aspiration item, key index 3), and that same question renders on qotd.html, the site home page, and the app index — one pick on every surface. With the full pool present, the baked `pdQotdFor` matches the canonical formula for **all 390 cycle days**. Streak/freeze through the shipped wrappers: bake-file streak matrix 8/8 (started / same-day no-op / continued / freeze / second-miss reset / two-day reset / month rollover / **backwards clock: stored `last` unchanged, streak unpunished**); freeze **keyed to the missed day** (Jan 31 miss answered Feb 1 → `fzDay 2026-01-31`, `fzMonth 2026-01`, streak +2=14); played end-to-end on qotd.html: first answer starts streak 1, re-click cannot double-count, a seeded 2-day gap answers into "Freeze used — streak held at 7" with the freeze stamped to yesterday, and the freeze rule line prints verbatim.

**Locks (UI level, played per tier):** games.html, timed-test.html, flashcards.html, and the QOTD Archive render the correct state on every tier — visitor: all member + PLUS engines hidden with lock notes; member: member engines open, PLUS engines (Racer, both Crosswords, Word Search, Exam Sim, PLUS Archive incl. archive answers) still hidden; plus: everything open. On the app, the visitor state is stronger: the vault stays locked (TBANK/RACER/MINIEXAM null), Sprint start is inert, no decks build, and the two PLUS bank decks refuse even after unlock on a visitor-tier body. (The byte-level caveat is finding L3-01.)

**Placement (LAB-13):** each track game sits under its own bank's heading and questions (Exam 67 Sprint→FI-II … Patient Call→EMT), verified by content; QOTD is the one cross-pathway commons (pool spans all six certs, verified). **HazMat Awareness, HazMat Operations, and Driver/Operator carry NO games** — no engine markup, no invented game on any of the three baked desks (only the global nav link to games.html).

**Addendum — Spot the Violation framing:** PASS. The baked fi1.html and fi2.html Practicals sections state verbatim that ICC Fire Inspector I/II has **no practical exam** (written, open-book only) and label Spot the Violation *"practice for the job, not for an exam station"* / *"Job-skills practice."* The games page and app demo make no practical-exam claim for it (the single word "practical" in games.html is a question option, "Optional if impractical"). It is never presented as exam prep for a practical the ICC does not run.

**F-1 run persistence:** verified where the fix applies — the 15-Q diagnostics. App: answered 3, storage holds `pd_app_diag_run_ff1` with 3 picks; a fresh load offers "You left this diagnostic in progress" and resume lands on Question 4. Site: baked fi2 sample saves `pd_run_fi2` {i:3, picks:[…]} and the baked page offers "Pick up where I left off" after refresh; `pd_run_` + resume copy present on all six baked cert pages. Site games/timed runs themselves keep no state (localStorage empty after every play) — a mid-run refresh restarts them cleanly with no ghost or partial credit; no shipped copy promises game-run pickup.

---

## Findings

### L3-01 — S1 Critical — Static-surface tier locks are presentational only: PLUS/member game data ships in the visitor/member bytes
On the baked static site, the UI locks hold in normal use (played-verified above), but the locked content itself is delivered to every tier: the visitor and member `games.html` contain the complete Lookup Racer set **with answer keys**, both crossword grids **with answers**, the word-search bank, all six track-game banks, and the Mini-Exam bank in page source; the 50-question timed bank ships as plaintext `timed-bank.js` to all tiers; the member flashcard decks (`FC_DECKS`, 6 decks × 15 cards with answers) ship inside the visitor `flashcards.html`; QOTD Archive answers sit in the visitor bytes under `display:none`. No account of any tier is needed to extract PLUS/member game content from the baked artifact — view-source or a direct file fetch is a complete lock bypass for these engines.
*Context the Coordinator should weigh:* the baked views carry `_PREVIEW_ONLY_DO_NOT_HOST` markers and `view.js` is headed "VIEW BUILD — fixed membership view for owner preview. Not production code," but the production static sources (`files/site/`) share the same data-in-page model, so the exposure is not an artifact of the preview bake alone. The **app surface does not have this defect** — its datasets ship AES-256-GCM-encrypted in `vault.enc.json`, the visitor state is inert (played-verified), and the app suite's vault tests (wrong-key/member-key/PLUS-key separation, tamper failure) pass. This finding is also evidence for L11-L's license census.

### L3-02 — S3 Medium — The baked QOTD serves exactly one day
The baked `qotd-pool.js` (all three site tiers + the app) is the F3 public engine: pool emptied, only `PD_QOTD_TODAY` for day **20744** baked in. On the bake day every surface renders the canonical question (verified). On any other day the same baked surfaces render the fallback *"Today's question is on the website — this device could not load it offline."* instead of a question. Engine, constants, and pick are correct (all-390-days formula proof above), and the archive proves Oct 16–17 served correctly — but this bake cannot stand alone as the QOTD surface past its bake day; go-live depends on the daily serving path (full-pool production file or a daily re-bake) being the thing actually hosted. Coordinator to confirm which artifact ships.

### L3-03 — S4 Low (observation) — Pause disclosure/measurement exclusion is Exam-Sim-only, by printed design
A paused Member Sprint or Mini-Exam still enters the app Desk Check average as a measured run (site timed runs record nothing). Every printed rule matches the code exactly — the site pause note says the *Exam Sim's* pause is noted on the result, the app hero and readiness detail single out the Sim — so nothing printed is dishonest. Recorded so the Coordinator can confirm the asymmetry is intended rather than an oversight.

### L3-04 — S4 Low (observation) — Games/timed runs do not persist across refresh on the static site
A mid-run refresh loses a site game/timed run entirely (clean restart; no ghost, no partial credit, no exploit found). F-1 persistence is verified for the diagnostics it was built for (above). Not a defect against any shipped promise; noted for the session-pickup record.

**Finding counts:** S1 ×1 · S2 ×0 · S3 ×1 · S4 ×2 (both observations).

**Engines that could NOT be exercised:** none. All 16 in-scope engines were played start-to-finish (app timed/game engines were played on the baked demo's own engine code after injecting the datasets the vault decrypts — byte-identity of those datasets with the vault payload is proven by the app suite's F3 decryption/golden-scoring tests, which this lane re-ran; the baked app's locked visitor state was played as-shipped).

---

## Verdict

**FAIL** — on finding L3-01 (S1, unresolved). Every engine plays, scores, times, and locks *in the UI* correctly, keys are right at every shuffled position, timers are honest at expiry, and the QOTD/streak/freeze and flashcard-due semantics are exact — but the PLUS/member lock does not hold at the byte level on the static surface, and under Charter §1 a lane with an open S1 cannot sign. If the Coordinator adjudicates the static preview views out of lock scope (production entitlement living in the app/webapp), this lane will re-check L3-01 against that ruling on the corrected bake.

`L3 Games — verdict: FAIL — auditor: L3 audit agent (Coordinator-run) — date: 2026-10-17 — engines played: 16/16`
