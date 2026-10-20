# Forensic Sweep — Lane 5: GAMES (flawless standard)

**Date:** Mon Oct 19, 2026 · **Repo:** `~/workspace/goals/side-business-red-tag-prep-exam-products` @ HEAD `95a486d`
**Live:** https://the-prevention-desk.vercel.app (DEV backend, LS test mode) — live fetches were refused by deployment protection (HTTP 401 on `/qotd`, 403 on `/api/qotd`); live-surface claims below rest on local copies + pool math, and the gap is named in NOT-DRIVEN.
**Fences honored:** audit only — no fixes, no commits, no deploys, no builds in the repo tree. Every drive ran on copies under `/tmp/lane5` (site, app, baked app views, TEI lib). The app test suite was run on a copy in `/tmp/lane5/app2`.

## Coverage method

- **jsdom drives** (estate rig pattern: `jsdom` from `~/workspace/tmp-build/rig`, https://localhost interceptor serving the copied tree, real localStorage, timers capped, virtualConsole + `window.onerror` captured on every run): **228 scripted checks, 226 pass, 2 fail — both fails were errors in my own test expectations, resolved by re-probe (see S3-1 and the mount count note in §7). Zero console errors / pageerrors in every completed run.**
  - `harness.mjs` (games.html): 57/57 · `harness2.mjs` (timed, samples, calculators, QOTD, flashcards): 100/100 · `harness3.mjs` (ERG, sheets, Lab): 47 pass / 2 expectation errors · `harness4.mjs` (app): 24/24.
- **TEI unit battery** on the real shared lib (`webapp/lib/tei.ts`, copied to /tmp, Node type-stripping) against the real EMT bank: **29/29**.
- **App test suite** (`files/app/tests/run-tests.mjs`) run on a copy: **142 passed, 0 failed** (matches the stated suite size).
- **Word Search placement sweep:** exact replication of the seeded placement algorithm over 1,095 day-seeds (730 past + 365 future): **0 days with an unplaced word** — completion is always reachable.
- **QOTD pool math:** static pool file is byte-identical site↔app (md5 `77194bfabf9e3b35753a88e1380d0398`); the webapp's runtime-derived pool (unflagged, single-only, cert order ff1/emt/ff2/fi1/fi2/cfi) was independently recomputed in Python: **N=480 on all three, STEP=89, EPOCH=20742; today's pick (UTC day 20745) = index 267, the same EMT stem on all three**; permutation check: 480 distinct picks over one full cycle.
- **Scoring spot-checks:** every drive answered from the bank's own keys read at runtime (shuffled runs re-read the remapped key per question), plus hand anchors: calculators (Business 150 @ 10,000 sf → 67 occupants / 2 exits / 20.1″ / 13.4″; ordinary extinguisher @ 22,500 → 15-A; light sprinkler @ 10,000 → 45 heads), Violation tallies recomputed from the bank's `c` flags, TEI keys exercised per-item (all 20 EMT TEI items: key correct, truncated key wrong).
- **CSS analysis** for tap targets and overflow at 360/390/430 (no layout engine in jsdom — widths computed from the shipped CSS).

## 1. Inventory — every playable game / interactive

**Static site (`files/site`)** — games.html hub: Mini-Exam (10Q), Lookup Racer (10Q), Spot the Violation (10 scenes), Crossword № 1 (16 words), Crossword № 2 (12 words), Word Search (8 words/day), 6 track games (F2/F1/FF1/FF2/CFI/EMT, 6Q each). timed-test.html: Member Sprint (25Q), Exam Sim (50Q). Cert pages: 15-Q sample packs × 6 (fi1, fi2, ff1, ff2, cfi, emt — **hazmat-awareness, hazmat-operations and driver-operator pages carry NO sample pack**; their interactives are the ERG drill/practicals and Lab packs respectively). flashcards.html: 6 free decks × 15 cards + PLUS full-bank section. qotd.html + homepage widget: Daily Size-Up. calculators.html: 3 calculators. hazmat-erg-drill.html: ERG Lookup Drill L1 (3 rounds, 12 cards, 3 modes). practicals/hazmat-practicals: skill sheets with per-step scoring (hma-1: 9 steps member; hma-2: 8 steps plus). lab.html: 10 packs (8 label packs × 5 modes, skeleton/airway anatomy label packs, 1 order pack mwsseq), 1 Gate Circuit (oxygen, 10 gates + exit test), 3 Radio Reports (LAB-E); "The Working Heart" is a **labeled placeholder — not built, copy says so** (`heartGate` string in lab-data.js).

**App (`files/app`, demo.html + index.html)** — 15-Q diagnostics × 6 certs (DIAG, with save/resume), Member Sprint 25Q, Exam Sim 50Q, flashcards (vault decks), QOTD (index), Lab + practicals engines (same lineage as site), Desk Check readout. Member/PLUS content sits behind the vault; driven via the estate's dev-key grant on the baked member view (see §8).

**Webapp (`webapp/`, Next.js)** — QuizEngine in 3 modes (sample 15Q × 6 certs, Exam System paid, FI2 Exam Sim 50Q server-graded), TEI interactions (multi/order) inside the EMT bank (12 multi + 8 order of 150), ErgDrill component, Lab components (LabLabeling, LabSequencer, RadioReport, GateCircuit), Calculators component, QotdWidget. **Not driven headlessly — see NOT-DRIVEN (§8); static verdicts given per surface.**

**Kid games: census = ZERO built.** No playable kid game exists on any surface, and none is listed in any games hub. "Kids Corner" appears only as an "in preparation" card (site index/start-here/profession, app index, webapp home) pointing at Start Here. Matches the placement law; no stray listing found.

## 2. Per-game verdict table

Verdicts: **FLAWLESS** = complete scripted runs passed with zero errors · **DEFECT** = finding attached (severity) · **NOT-DRIVEN** = static verdict only (§8).

| Game | Surface | Verdict | Evidence (short) |
|---|---|---|---|
| Mini-Exam 10Q | site games.html | FLAWLESS | all-correct 10/10, all-wrong 0/10, weakest-domain named, retake resets, timer expiry ends at 0:00, 0 errors |
| Lookup Racer 10Q | site games.html | FLAWLESS | 10/10 and 0/10 runs, per-question timer expiry auto-advances to Finish 0/10, restart relabels |
| Spot the Violation 10 | site games.html | FLAWLESS | 10/10 with 0 false/0 missed; all-wrong tallies match bank `c` flags exactly (4 clean scenes → false write-ups) |
| Crossword № 1 | site games.html | DEFECT (S3) | scoring flawless: wrong=0 words, correct=full, case-insensitive, all inputs marked good — cells 24–30px (S3-2) |
| Crossword № 2 | site games.html | DEFECT (S3) | same as № 1 |
| Word Search | site games.html | DEFECT (S3) | full play-through by reading the rendered grid and clicking endpoints: 8/8 + "Full board"; 1,095-day placement sweep clean — cells 24–30px (S3-2) |
| Track games × 6 (F2/F1/FF1/FF2/CFI/EMT) | site games.html | FLAWLESS | each: 6/6 all-correct, 0/6 all-wrong, restart resets index+score, rationales render |
| Sample packs × 6 (15Q) | site cert pages | FLAWLESS | each: 15/15 correct, 0 wrong, feedback = why + SOURCE CHECK citation, diag save works, restart resets |
| Sample pack resume | site fi1 (representative) | FLAWLESS | save after 5 → reload offers resume "5 of 15 answered" → resume lands Q6 at 5/5 → completes 15/15 → save cleared |
| Member Sprint 25Q | site timed-test.html | FLAWLESS | 25/25, 0/25, pause blocks answers + freezes clock 1.3s, resume works, restart resets |
| Exam Sim 50Q | site timed-test.html | FLAWLESS | mid-run silence verified (no right/wrong class, no rationale in DOM, "Answer recorded."), 50/50 + scaled-75 line, review lists all 50; expiry after 3 answers scores 3/50 and marks 47 Not answered |
| Flashcards (6 decks × 15) | site flashcards.html | FLAWLESS | full deck sort (5 know / 10 learn), piles persist, Review re-runs learning pile only, all-known after review |
| Daily Size-Up | site qotd.html (+pool) | FLAWLESS | renders today's pool pick, correct/wrong paths, citation, streak=1, buttons lock after one answer |
| Calculators × 3 | site calculators.html | FLAWLESS | all hand anchors exact; blank → 0 (no NaN); negative clamped (S4-1 parity note only) |
| ERG Lookup Drill L1 | site hazmat-erg-drill.html | FLAWLESS | rounds A/B/C in Learn, re-deal of misses (2/3 clean after 1 miss), figures+followup+self cards, Drill-mode clean round unlocks Timed, Timed auto-advance 6/6, progress persists |
| Practicals sheet hma-1 | site hazmat-practicals.html | FLAWLESS | incomplete-score warning, all-clean verdict + rep recorded, one break resets streak |
| Practicals sheet hma-2 | site | NOT-DRIVEN | static: sound (same engine as hma-1, 8 steps) |
| Lab label pack — Ladder (Learn/Drill/Recall/Apply/Timed/Closer) | site lab.html | DEFECT (S3) | all modes driven clean incl. Recall unlocking Timed and 5/5 closer — Timed found-count overflow (S3-1) |
| Lab label packs × 7 (scba, hose, ppe, pumppanel, aerial, mws, skeleton, airway = 8 incl. anatomy) | site lab.html | NOT-DRIVEN | static: sound (identical engine + data shape as ladder; mounts verified, 10 pack mounts total) |
| Lab Gate Circuit — Oxygen | site lab.html | FLAWLESS | clean clear first-try all 10 gates; exit test on shuffled layout 2 clean |
| Lab Radio Reports × 3 | site lab.html | DEFECT (S2) | radio1 driven: truth run = 6/6 "Covers the ground." + model shown — multi-select select-all exploit (S2-1, all 3 radios share the rubric) |
| Lab Sequencer — mwsseq | site lab.html | FLAWLESS | Drill clean in exact order, Timed locked→unlocked, closer offered (queue-key nit S3-3 touches its closer) |
| Lab core (PDLabCore) | site lab.js | DEFECT (S2/S3) | 14 unit checks: drill/circuit/order/closer/gates correct; radio rule = S2-1; drill requeue feeds S3-1 |
| Daily Size-Up | app index.html | FLAWLESS | same stem as site for the day-key, correct path + streak, buttons lock |
| Diagnostics × 6 (DIAG) | app demo.html | FLAWLESS (ff1, emt driven in full; fi2/ff2/cfi present, same engine) | 15/15, 0/15, save/resume (3 of 15 → resume restores i=3/right=3 → completes 15/15), citation feedback |
| Member Sprint 25Q | app (baked member view) | FLAWLESS | 25/25 after real vault unlock (dev member grant) |
| Exam Sim 50Q | app (baked member view) | FLAWLESS | silence spot-check 5 mixed answers; full-run scoring = same engine as app Sprint (driven) + site Sim (driven in full) |
| Flashcards | app (baked member view) | FLAWLESS | deck0 (10 cards) completed: 3 learning / rest known, Review offered, piles saved |
| Lab + practicals | app | NOT-DRIVEN | static: sound (app lab.js/practicals.js are the site engines' app build; app suite 142/142 covers app data layer) |
| QuizEngine — sample / system / sim (incl. TEI UI) | webapp | NOT-DRIVEN | static: **sound** (§5, §6; TEI scoring driven at lib level 29/29) |
| Exam Sim server path (deadline + grade marks) | webapp API | NOT-DRIVEN | static: **sound** (§6, file:line) |
| ErgDrill / Lab components / Calculators / QotdWidget | webapp | NOT-DRIVEN | static: **sound**, except the two shared-core properties S2-1 and S3-1 apply by code identity (lab-core.ts:121; LabLabeling.tsx:204–209) |

## 3. Findings

**S1 (unplayable / scores wrong / crashes): NONE.** No game crashed, no completed run mis-scored on its primary path, zero console/page errors across all driven runs.

### S2 — 1

**S2-1 · Radio Reports: multi-select fields score "hit" on select-all (extras unpunished).**
`files/site/lab.js:124` — `truth.every((t) => picked.includes(t))` — and the identical port `webapp/lib/lab-core.ts:121`. Verified two ways: (a) PDLabCore unit drive — radio1 with **all 4 options picked on both multi fields** (truth sets are `[0]` and `[0,1]`) returned every element `hit`, verdict "Covers the ground."; (b) the truthful run and the select-all run are indistinguishable to the rubric. Effect: on all 3 radio scenarios, a student can guarantee the Actions and Needs elements (2 of 6) by selecting everything, inflating the coverage readout the Lab's "never a percentage" verdict rests on. Single-answer fields are unaffected.

### S3 — 3

**S3-1 · Lab Timed mode: "parts found" can exceed the parts in the set; timed best never records on such a run.**
Root: `drillAnswer` (`files/site/lab.js:45`; port `webapp/lib/lab-core.ts:35`) appends a re-queue copy of a missed target while the target also stays at the queue front for the immediate retry — the part is then found **twice**. Probe-verified on the ladder pack: a 10-part Timed run with 1 miss served 12 prompts and finished **"11 parts found, 1 miss"**; the saved record carried no `timedBest`, because the record gate requires `cleanCount === Math.min(10, total)` (`files/site/lab.js:374–380`; webapp `LabLabeling.tsx:204–209` builds the same text/gate). Drill (untimed) is cosmetically unaffected (its finish text uses misses only); the header comment's "re-queued exactly once" is literally what the code does — the defect is the double-find consequence in Timed accounting.

**S3-2 · Crossword and Word Search tap targets are 24–30px (< 44px standard).**
`files/site/styles.css:57` (`.xw td` 30×30px), `:61–62` (`.ws td` 30×30px), `:72` (@media ≤560px: cells `6vw`, min 24px, max 30px). At 360/390/430 widths the cells render 24–30px. All other game controls measure ≥44px (`.optbtn`/`.gbtn` ≈47px by padding+line-height, `.labhot` explicit `min-width/min-height:44px`, `.prac-mode` `min-height:44px`, `.prac-opt` ≈51px; webapp `.optbtn` padding 11px ≈49px, TEI checkbox glyph 19px sits inside a full-width row target). The 18-column crossword (540px natural) fits phone widths only via internal horizontal scroll (`.xw,.ws{display:block;overflow-x:auto}` at :72) — no page-level overflow, but the puzzle itself scrolls sideways at 360–430px.

**S3-3 · Lab shared closer: review-queue key collapses for closers whose questions have no `id`.**
`files/site/lab.js:570` — `queueAdd("closer:" + (qs[i].domain || tag) + ":" + qs[i].id || i, …)`: `+` binds tighter than `||`, so the `|| i` fallback is dead code. Circuit closers carry `id`+`domain` and are unaffected; the mwsseq order-pack closer questions carry only `q/o/a/n/app`, so **every** missed closer question queues under the single key `closer:<tag>:undefined` — multiple misses surface as one Due item instead of one per question. Scoring of the closer itself is correct (verified 5/5 and miss paths at core level).

### S4 — 2

**S4-1 · Calculators: the extinguisher "units" example differs across surfaces for identical input.** Headline math agrees everywhere (verified anchors, both surfaces). But for ordinary hazard @ 22,500 sf the site prints an example of `ceil(15/2) = 8` extinguishers rated 2-A (`files/site/calculators.html`, `ext()`), while the webapp prints `ceil(22500/11250) = 2` "units by area" (`webapp/components/Calculators.tsx:41`, rendered :171). Both are defensible minimums under different framings; a student comparing surfaces sees two different unit counts for the same room.

**S4-2 · Stale code comment.** `files/site/games.html` track-games script header says "one engine, five tracks"; six tracks ship. Comment only — no user-visible text is wrong.

**Timers (all driven):** Mini-Exam clock stops at exactly 0:00 and ends the run (never negative); Racer per-question bar expiry auto-answers and advances; Sprint/Sim clocks freeze under pause and cannot be answered through; Lab/ERG timers pause on `document.hidden` by code (A-4) and Lab Timed expiry finishes the run; webapp QuizEngine derives `secondsLeft` from a wall-clock deadline with `Math.max(0, …)` clamps (QuizEngine.tsx:107, 352, 779) and auto-submits at 0 (:977) — no runaway-interval or negative-time behavior found anywhere. One benign note: static timed-test `startTest` does not clear a pending answer-feedback timeout from a previous run; the stale timeout only re-renders the new run's current question (verified by code read) — no skip, no score effect.

**State persistence (all driven):** sample-pack runs, app diagnostics, flashcard piles (site + app), Lab run autosave/resume + due queue, ERG round records, QOTD streak — every save/resume path tested restored exactly the recorded picks/score, and completion cleared the in-progress save.

## 4. Daily Size-Up — cross-surface verdict

Constants agree everywhere: **N=480, STEP=89, EPOCH=20742**, pool = unflagged single-answer items in cert order ff1/emt/ff2/fi1/fi2/cfi. Site pool file ≡ app pool file (identical md5); webapp derives its pool at runtime (`webapp/lib/questions.ts:308–309` + the QOTD block at :283–296) and my independent recomputation from the shipped banks produced the same 480-item pool and the same pick for UTC day 20745 (index 267, EMT anaphylaxis stem) as both static files. Flip logic agrees: site/app share `pdQotdFor`/`pdRenderQOTD` from the identical pool file; webapp `qotdForDay` implements the same `((day − EPOCH) × STEP) mod N`. Streak advances on any answer (right or wrong) by design ("one answer per day keeps it alive") and locks after one answer — driven on site and app. **Live confirmation is the one gap:** the deployed site refused text fetches (401/403), so "same question live today" is verified by pool identity + math, not by fetching the live page.

## 5. TEI — verdict

Scoring rule (all-or-nothing multi, exact-order) **proven on real bank items** by driving the actual shared engine `webapp/lib/tei.ts` (29/29): all 150 EMT records validate; 12 multi + 8 order items; for sampled items and exhaustively across all 20 TEI items — exact key grades correct; missing-one, extra-selection, one-swap, reversed, truncated and empty all grade **wrong**; wire sanitization dedupes/drops junk. Key hygiene by code read: `PublicQuestion` carries no key fields; keys reveal only in the post-grade review under the same entitlement gate. QuizEngine presents TEI correctly by code read, including the honest touch that an **untouched order item submits an empty sequence** (never graded on its shuffled starting arrangement) via `orderTouched` (QuizEngine.tsx:130–138, 311–317). The EMT sample and the QOTD pool are single-only by design, so TEI is met only inside the paid EMT system.

## 6. Exam Sim (webapp) — server path code verdict: SOUND

The full server path was **not executed** (it needs a booted Next server with its dev store / Supabase; booting writes into the tree, which this lane is fenced from). Code-level verdict with evidence:

- **Server-clamped deadline:** `clampSimDeadline` (`webapp/lib/runstate.ts:176–187`) takes the **earliest** of (prior anchored deadline, client-claimed deadline, server bound = now + limit + 120s slack) — a forged client deadline can only shorten its own run. Applied at every save: `webapp/app/api/runs/route.ts:104`.
- **Anchored grading:** at grade time, if the saved run's clamped deadline passed beyond the 120s grace, the grade runs on the **saved** answers and consumes the run — late-POSTed answers are not graded (`webapp/app/api/grade/route.ts:141–147`, consumption at :193–199).
- **Atomic grade claim (no double-grade):** `claimGradeMark` (`webapp/lib/grademarks.server.ts:100`) inserts the computed result into `grade_marks` with insert-if-absent on the (user_id, submission_id) primary key (:130); only the claim winner records the attempt, losers are answered from the winner's result, and if the claim store is unavailable the grade is returned **without** recording an attempt (route.ts, claim block). The mark lives outside the run record, so the anchored consumption cannot burn it (RC-1 header, grademarks.server.ts:1–60).
- Client mirror of the same discipline: QuizEngine deadline is wall-clock, resume reads the saved `deadlineAt` (not frozen seconds), auto-submit at 0.

## 7. Two-Find Discipline (per family)

**Exam games (sample packs / app diagnostics)**
- (a) THE TOP THING: mid-run save/resume that **recomputes** the score from saved picks on resume (`spfi1rebuild` and app `diagResume`) — a resumed run cannot carry an inflated score, and the save clears itself on completion. Driven end-to-end on both surfaces.
- (b) WHY-IS-THIS-HERE: the sample packs **never shuffle questions or options** — the same 15 replay in identical order forever, while every sibling game (Mini-Exam, Sprint, track games) re-deals and re-maps. After one play the pack is a memorized sequence, not a re-test.

**Track games (games.html)**
- (a) THE TOP THING: Spot the Violation's clean scenes — 4 of 10 scenes are "no finding," scored on a separate **false write-up** tally vs missed findings. It teaches the second half of inspection judgment (when *not* to write) that no other game touches.
- (b) WHY-IS-THIS-HERE: three of the six are named "Sprint"/"Challenge" but the track engine has **no clock at all** — nothing is timed, counted down, or pace-scored. The speed promise in the names earns nothing.

**Lab**
- (a) THE TOP THING: the Recall gate on Timed — speed is *earned* (Recall ≥ 80% unlocks Timed; mastery = clean Recall in two different sessions), enforced in the state machine (`timedUnlocked`/`mastered`), not just printed in copy. It makes the progression itself the lesson.
- (b) WHY-IS-THIS-HERE: the Radio Reports **free-text transmission box** — labeled "your own words — not scored, kept for the comparison," and nothing ever reads it back except the model reveal on the same screen. It collects effort the system never uses. (The unscored unit/address fields at least gate one rubric element; the textarea gates nothing.)

**Flashcards**
- (a) THE TOP THING: honest self-sorting wired to a due schedule — still-learning cards resurface first next session (RD-2 due-lead), piles persist per deck, and the Review button re-runs *only* the learning pile. Driven: split piles, persistence, review-pile-only re-run, all on both site and app engines.
- (b) WHY-IS-THIS-HERE: the site deck **"↻ Restart this deck" (fcAgain)** — one click deletes the deck's piles *and* its due schedule with no confirmation. A control whose only job is destruction, placed next to the Review button it can be mistaken for.

**Exam Sim**
- (a) THE TOP THING: exam-true silence with a complete post-run review — no right/wrong signal, no rationale in the DOM mid-run (verified), then every question with key + citation after, including "Not answered" items on an expired run. On the webapp this is backed by the server-anchored deadline + atomic grade claim (§6).
- (b) WHY-IS-THIS-HERE: the **Pause button on the static Exam Sim** — an "exam-true" run that can be paused, with only a footnote ("Paused ×N — read this score as practice") while the same end screen still prints the pass-line verdict ("at or above the scaled-75 pass line"). The button and the verdict language work against each other.

**TEI**
- (a) THE TOP THING: the scoring rule is printed to the student *before* answering, and an untouched ordering item submits empty rather than being graded on its shuffled starting arrangement — the format never scores an answer the student didn't give.
- (b) WHY-IS-THIS-HERE: **none found in the engine.** Honestly: the closest is placement, not mechanics — TEI items are excluded from the free sample and QOTD (single-only guards), so the format is invisible until the paid EMT system; as a *showcase* the mechanic earns nothing. The engine itself has no dead control.

**Daily Size-Up**
- (a) THE TOP THING: one question for the whole Desk, identical on all three surfaces, drawn by a full-cycle permutation (STEP 89 coprime with 480 — verified 480 distinct days before any repeat). It is a shared daily ritual with a mathematically honest no-repeat promise.
- (b) WHY-IS-THIS-HERE: the **monthly streak freeze** — a missed day is silently covered and the streak inflates by +2 with a "Freeze used" note most users will never connect to anything they did. It forgives invisibly; the two-line freeze explainer rides under every question to explain a mechanic that fires at most once a month.

**Calculators (as interactives)**
- (a) THE TOP THING: live recompute on every input with the parity anchors documented in the code itself (webapp Calculators.tsx header: the three worked anchors) — the math is checkable against the comment, and it checks out on both surfaces.
- (b) WHY-IS-THIS-HERE: the **Save-worksheet button** — it stores a one-line summary string only (`pd_calc_<kind>` / `pd_cal…`), not the inputs, so a "saved worksheet" can never be reopened, edited, or re-run. The save earns a library entry and nothing else.

## 8. NOT-DRIVEN list (by name) + blockers

1. **Webapp QuizEngine (sample/system/sim UI), ErgDrill, LabLabeling/LabSequencer/RadioReport/GateCircuit, Calculators, QotdWidget** — blocker: interactive drive requires building/booting the Next app; a build writes `.next` into the tree and this lane is fenced to /tmp copies (a full /tmp copy-build + boot was not attempted within this lane's run). Static verdict: **sound**, with S2-1/S3-1 applying by code identity where the shared core is used, and TEI grading driven directly at lib level.
2. **Webapp Exam Sim full server path** (grade route + run-state store + grade marks against a live store) — blocker: same boot requirement, plus store writes. Static verdict: **sound** (§6, file:line).
3. **Live QOTD / live webapp pages** — blocker: deployment protection refused text fetches (401 `/qotd`, 403 `/api/qotd`). Verified instead: pool identity site↔app (byte-identical file), webapp pool recomputed from shipped banks, same pick for today on all three.
4. **Practicals sheet hma-2; Lab label packs scba/hose/ppe/pumppanel/aerial/mws/skeleton/airway; Radio radio2/radio3; app Lab + app practicals; app DIAG for fi2/ff2/cfi** — blocker: none technical; these share engines already driven in full on a representative of each family (hma-1, ladder, radio1, ff1/emt diagnostics). Static verdict: **sound** (identical engines and data shapes; mounts and bank sizes verified). Not claimed as play-throughs.
5. **Baked-app Exam Sim full 50-answer run** — silence driven (5 mixed answers) and full-run scoring driven on the identical site engine + app Sprint; the baked app's own full Sim run was not separately completed. Static/flow verdict: sound.

*Expectation-error note (not findings): my harness initially asserted 11 Lab pack mounts (actual: 10 — 2 member + 8 plus) and a drill queue length of 3 after a miss (actual designed behavior: 4, the S3-1 mechanism). Both were test-author errors, corrected on re-probe.*

## IDEAS (not findings)

Backlog-format improvement ideas from this lane. **These are not defects and imply no verdict change.**

- Shuffle sample-pack question + option order per run, like every sibling game — Owner: Cert Desk Managers
- Require the truth set *exactly* on radio multi fields (extras = "wrong") and print "pick all that apply — extras count against you" — Owner: Material Review
- Count Timed `found` per distinct part id so the finish line can never exceed the set size — Owner: Lab / Platform & Ops
- Raise crossword/word-search cell size toward 40px+ on touch (fewer columns per view or pinch-friendly board) — Owner: Design
- Add a confirm step to flashcard deck Restart (piles + schedule wipe) — Owner: Design
- Drop the Pause button from Exam Sim, or suppress pass-line verdict language on paused runs — Owner: Sales & Marketing (copy) + Platform & Ops
- Save calculator inputs with the worksheet summary so a saved worksheet reopens editable — Owner: Platform & Ops
- Give the radio transmission box a job: word-count/element-coverage lint before the readout — Owner: Lab / Material Review
- Surface one TEI item in the free EMT sample so buyers meet the format before purchase — Owner: EMT Desk Manager
- Name the track games' untimed nature in the card copy (or add an optional pace clock) — Owner: Design
- Show the streak freeze as a visible "freeze banked/used" chip on the QOTD card instead of a footnote — Owner: Design
- Unify the extinguisher example framing across site/app/webapp calculators (one units convention) — Owner: Material Review
