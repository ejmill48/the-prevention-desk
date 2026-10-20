# Audit — Retention & Game Freshness — 2026-10-17

**Team:** Retention & Game-Freshness (new-team audit board). **Method:** code evidence only — every engine's selection mechanism read in source across site (`files/site/`), app (`files/app/`), webapp (`webapp/`), and the generators (`~/workspace/tmp-build/`). No edits made. Repeat horizon = runs/plays before a returning user has seen the full content set; "order-fresh" = same content, new sequence.

**Eric's test (Oct 17, 2026):** "The games are always changing and never the same ones" — and will people COME BACK?

## Score: 7 / 15 — Freshness 4/10 · Return hooks 3/5

The one genuinely rotating system (QOTD) is mathematically perfect. The timed engines on the static surfaces genuinely reshuffle question order. But most game engines are fixed sequences of 6–10 items that are fully memorized on the second play, **no engine anywhere shuffles answer options**, and on the webapp — the paid surface — there is no shuffle at all while the sales copy promises one (Finding F1, HIGH).

## Per-game table

| Engine | Surfaces | Selection mechanism (evidence) | Pool | Repeat horizon |
|---|---|---|---|---|
| Question of the Day | all 3 | Deterministic daily pick, `POOL[((day−EPOCH)×89) mod 300]`, day = UTC day № (`tmp-build/qotd_pool.py` pick/js_source; `webapp/lib/questions.ts:155-166`) | 300 | **300 days before ANY repeat** (verified: 300 unique indices over 300 consecutive days, gcd(89,300)=1) |
| Cert 15-Q samples | all 3 | FIXED set, FIXED order. Site: baked `packdata/<slug>.json` (15) played in file order, restart resets index to 0 (`gen_certs.py` sp_section). Webapp: `sampleFor()` is deterministic by design — "every visitor gets the same sample" (`questions.ts:83-118`). App: baked diagdata, same model | 15 of 50 | **Run 2 is identical** — same 15, same order, same answer positions |
| Cert-page mini game (CERTQ) | site | FIXED 6 questions per cert, sequential (`cert_questions.py` QUESTIONS=6/cert; cgShow/cgAns in `gen_certs.py` template) | 6 | Run 2 identical |
| Six track games | site | FIXED 6 per track, sequential, no shuffle (`games.html` TQ + tqStart/tqShow) | 6/track | Run 2 identical |
| Spot the Violation | site + app | FIXED scenes, sequential (site `games.html` VQ, 6 scenes; app `demo.html` vshow, VIOLATIONS in `data.js`) | 6 (site) | Run 2 identical |
| Mini-Exam | site + app | FIXED 10 FI-II questions, sequential (site `games.html` MQ; app `demo.html:187` `tq=MINIEXAM`, no shuffle call) | 10 | Run 2 identical |
| Lookup Racer | site + app | FIXED 10 rounds, sequential (site `games.html` RQ; app `demo.html` rshow/RACER) | 10 | Run 2 identical |
| Member Sprint (25Q) | site + app | **Shuffled draw**: Fisher-Yates over the 50-bank, slice 25 (site `timed-test.html:27-28` + duplicate engine in `members.html:44-45`; app `demo.html:154`) | 50 → 25 | Order fresh every run; ~12–13 questions shared between any two runs (expected overlap); full pool seen within ~3–4 runs |
| Exam Sim (50Q) | site + app | **Question order shuffled every run** over the full 50 (same startTest) | 50 | Order fresh every run; content identical by design (it IS the bank) |
| Exam System | **webapp** | **NO SHUFFLE.** `system/page.tsx:70` serves `toPublicSet(bankFor(cert))` in bank order; `QuizEngine.tsx` renders props in order (no shuffle anywhere in the component) | 50 | **Run 2 identical in order AND answer positions** |
| Exam Sim | **webapp** | **NO SHUFFLE.** `sim/page.tsx` serves `toPublicSet(timedBank())` in bank order into the same engine | 50 | Run 2 identical |
| Domain Drill (weakest-domain) | app | Adaptive: pool = weakest domain's 10, shuffled, all 10 served (`demo.html:108`) | 10/domain | Content repeats every drill; order varies. Genuinely adaptive selection — the best freshness design in the product |
| Crossword | site | ONE hardcoded grid/word set (`games.html` CW) | 1 puzzle | **One play, ever** |
| Word Search | site | Same 8 words every time; placement randomized per page load via Math.random (`games.html` WS IIFE) | 8 words | Layout fresh each load; word list memorized after 1 play |
| Flashcards | site | FIXED deck order; Know/Learning piles live for the session only (`flashcards.js:3,22`). Free decks = the same 15 as the sample (`gen_flashcards.py:26`); full 50-card decks PLUS (`gen_flashcards.py:57`) | 15 free / 50 PLUS | Same sequence every deck start; learning pile lost when the page closes |
| Flashcards | app | Deck ORDER shuffled at every deck start (`demo.html:245,255`); track decks from TRACKQ, FI-II Exam Bank deck = 50 | 15-ish track / 50 FI-II | Content horizon = deck size; order fresh |

**Cross-cutting: answer OPTIONS are never shuffled — on any engine, any surface.** Every shuffle found in the codebase permutes question order only (complete shuffle census: `timed-test.html`, `members.html`, app `demo.html`/`app.js` — nothing else shuffles anything). A returning user's memory of "question 3, second option" stays valid forever in the fixed engines.

## QOTD rotation — verified end to end

- **Constants match on all surfaces:** N=300, STEP=89, EPOCH=20742 (UTC day of 2026-10-16) — generator `qotd_pool.py`, emitted `qotd-pool.js` (site + app), and webapp `questions.ts:148-149`. Ran the generator: `pool N=300 STEP=89 EPOCH=20742`; computed 300 consecutive daily indices → **300 unique, zero repeats**, because gcd(89, 300) = 1 (the generator even auto-bumps STEP until coprime, `qotd_pool.py` build).
- **Anchor check passes:** webapp's documented anchor (day 20743 → pool[89], EMT umbilical-cord stem) matches the generator's pick for Oct 17, 2026 exactly.
- **Flip time:** the day number is `floor(Date.now()/86400000)` — the question flips at **UTC midnight = 5:00 PM PDT (4:00 PM PST in winter)**. It is a UTC flip, not a local-midnight flip; copy that says "a new question every day" is true, but any future "tomorrow morning" phrasing would be wrong by an evening.
- **Archive:** static/app archive is baked from the same picks, answers PLUS-gated, capped at the most recent 90 days and disclosed as such (`qotd_pool.py` archive_entries_html max_days=90; app archive page copy "Most recent 90 days"); it grows one entry per day via the daily rebuild. The webapp archive (`questions.ts:169-176`) is unbounded from EPOCH — same picks, no leak (server-gated, verified pattern from the payments round). Archive starts Oct 16, 2026, never backdated. **This is the strongest retention asset in the product, and it is real.**

## Timed-bank integrity — verified

- Both timed-bank copies (site `timed-bank.js`, app `bank.js`) hold the same 50 FI-II questions, 10 per domain × 5 domains, answer positions **13/13/12/12** (counted directly) — the post-permutation balance holds.
- Build guards exist and would fail a skew: `tmp-build/qa.py` answer-position guards (≤40% per position, all positions used, sample key balance ≤6/15) and app `checks.js:39-40` (timed bank ≤40%, every demo set uses all positions).
- BUT the guards certify the BANK, not the RUN. On the static/app timed engines the run-level shuffle makes position memory useless for question order — while option positions stay fixed per question. On the webapp there is no run-level variation at all (F1).

## Findings

- **F1 — HIGH (copy vs mechanism, paid surface).** Webapp Exam System and Exam Sim serve all 50 questions in fixed bank order with fixed answer positions — `QuizEngine.tsx` contains no shuffle and neither page adds one. Webapp sales copy sells the opposite: `webapp/lib/products.ts:54` — "Unlimited retakes — questions reshuffle every run" (an includes-line on every Exam System card), and the canonical product definition ("timed practice exams drawn from the full 50-question bank, reshuffled every run") repeats it. On the static timed engines the claim is half-true (question order yes, options no). On the webapp it is simply false today. This is exactly the claim family the drift sweep keeps catching — fix the engine (preferred, it is a small change) or the copy, before launch.
- **F2 — HIGH (learning integrity).** No option-order shuffling anywhere. In fixed-order engines (samples, track games, Mini-Exam, Racer, Violation, webapp sets) a second run tests memory of the first run's layout, not the code. The Desk Check verdict a user earns on a repeat run is inflated by position memory — a quiet threat to the "proven to work" story.
- **F3 — MODERATE-HIGH (Eric's order, unmet for most games).** Track games (6), cert mini-game (6), Spot the Violation (6), Mini-Exam (10), Lookup Racer (10) are fixed sequences on both surfaces that carry them. Their copy mostly states the counts honestly, so this is not a copy lie — it is the direct gap against "always changing and never the same ones." After one play, each of these is a memorization check.
- **F4 — MODERATE (archive overpromise).** `games.html:66` PLUS Archive copy lists "Crossword № 1 · Word Search № 1 · Crossword № 2 · Chapter 9 systems — PLUS members replay the full set any time." Only Crossword №1 and one word search are playable anywhere in the codebase; №2 exists only as that line of text. Either build the puzzles or cut the line.
- **F5 — MODERATE (streak parity gap).** The app tracks a QOTD streak (`app.js:54-66` PDStreak) and the webapp does too (`QotdWidget.tsx`, `pd_qotd_streak`). The static site — where the sample end screen tells the user "🔥 One question a day keeps the streak" (`gen_certs.py` sample end-screen) — has NO daily-streak tracking: `pdRenderQOTD` renders the question and nothing else. Site users are promised a streak nobody counts.
- **F6 — LOW (clock mismatch).** QOTD flips on the UTC day; the app streak uses local `toDateString()` and the webapp streak uses local YYYY-MM-DD. A 6 PM PDT answer is tomorrow's question on today's local date. Counting still works (once per local day), but streak day and question day disagree every evening. Worth aligning when the shuffle pass lands.
- **F7 — LOW (pool ceiling).** Every engine draws from ≤50 questions per cert (15 for free surfaces). Even perfect shuffling cannot outrun a 50-question ceiling: a daily Sprint user has seen the whole bank inside a week. The ruled bank-expansion waves (EMT→150, FF-I→100, parity trajectory) are the real long-term fix for this slice; freshness mechanics only buy order-novelty until they land.

## Return hooks — inventory

**Reasons to come back tomorrow that EXIST (code-verified):**
1. **QOTD** — a genuinely new question daily for 300 days, same on every surface, PLUS archive so a missed day is recoverable (the archive converts guilt into a PLUS feature instead of a broken chain).
2. **QOTD streaks** — app (PDStreak, home-screen chip) and webapp (streak in the QOTD widget, and signup copy promises it). Not on the static site (F5).
3. **Readiness that moves** — app Desk Check dashboard (per-domain mastery, last-3 average, 5-state verdict) fed by saved runs, plus the weakest-domain Drill that adapts to it. Static site: saved diagnostics in the library (`pd_diag_*`) and the published Desk Check standard on the timed page. Webapp: diagnostic save to library (localStorage model, pre-launch dev stack).
4. **Saved library** — sample packs, diagnostics, worksheets (calculators save to the library in the app), QOTD archive link: the account accumulates artifacts worth returning to.
5. **Content cadence (human-powered)** — Prevention Updates page + the Keeper's weekly tip/puzzle rotation exist as process, not as shipped rotating content (see gap 2).

**What's missing — the top 3 additions I would build (brand-legal: no fake urgency, no leaderboard promise):**

1. **Shuffle everything, options included (S — ~½–1 day, one engine pass).** Fisher-Yates question order + per-question option permutation (re-mapping the answer key at render) in the webapp QuizEngine/pages, the site games/sample engines, and the app demo engines; sample sets draw a fresh proportional 15 from the 50 per run on the member surfaces while keeping the visitor sample the fixed published one (the published sample weak-spot reports depend on a fixed sample — keep that one deterministic, it is an artifact, not a game). Fixes F1, F2, and most of F3 in one move and makes the existing "reshuffled every run" copy TRUE instead of editing the copy down.
2. **A real rotating puzzle program (M — ~2–3 days + SME review of new grids).** The word-search generator already builds a fresh grid from a word list — seed it daily from the glossary term bank so the puzzle is new every day at zero marginal content cost. Crossword needs a small set of prebuilt grids (6–10) rotated weekly, which also makes the PLUS Archive's "Crossword №2" line true retroactively. This gives PLUS a weekly content heartbeat that does not depend on the Keeper's manual rotation.
3. **Persistent learning piles + site streak parity (M — ~2–3 days on the localStorage model; account sync rides the sitting).** Persist flashcard Know/Still-learning piles across sessions (site `flashcards.js` is session-only today) and resurface due "still learning" cards first — that is spaced repetition, the single most evidence-backed return mechanic in exam prep. Add the QOTD streak counter to the static site (port the app PDStreak pattern) so F5's promise is kept on the surface that makes it, and put a "continue where you left off" card (last run, weakest domain, due cards) at the top of the profile/library on all surfaces.

*Runner-up (post-launch, not sized into the top 3):* a daily QOTD email/push nudge to Desk List members — the list exists, no send infrastructure does yet, and it depends on the welcome-sequence approval already owed.

## Scoring rationale

- **Freshness 4/10.** QOTD (300-day verified cycle) and the static/app timed shuffles + app drill/deck shuffles are genuinely good. Against that: 9 of 15 audited engine-surface combinations are fixed sequences, the crossword is a single static puzzle, options never move, and the paid webapp — where "reshuffled every run" is a printed selling point — does not reshuffle at all. Eric's "always changing, never the same ones" is true of exactly one system today.
- **Return hooks 3/5.** The daily QOTD + archive + streak (2 of 3 surfaces) + moving Desk Check + accumulating library is a real skeleton — most competitors have less. It loses points for the site streak gap, session-only learning piles, the one-puzzle reality behind plural puzzle copy, and no nudge channel. All three top additions are buildable inside the existing architecture without new content risk.

**Worst repeat offender:** the webapp Exam System / Exam Sim — the paid core, sold with a reshuffle promise, serving the identical 50 in identical order with identical answer positions on every run. **Top return-hook gap:** no persistent spaced repetition — the learning pile evaporates when the page closes, so the product's best daily habit loop resets to zero every session.

---

# RE-SCORE — 2026-10-17 (fresh verifier; did not build these fixes)

**Fix round integrated at commit 6004446 (BUILD OK); baked views fresh in
`~/workspace/tmp-build/views/`. Every claim below was re-proven by this
verifier, not read off the fix reports.** Method: (a) webapp booted from a
source-identical isolated copy (`/var/tmp/rescore-webapp`, rsync of the
committed tree — the goal tree's `.next` had concurrent builds in flight and
my first boot there served a corrupted mixed build: `/practice/[cert]/sim`
500'd on a missing client-reference manifest. After the standing purge —
`.next` + `node_modules/.cache` — and a clean build in isolation, every route
served correctly. Build hygiene note for the Coordinator, not a product
finding: parallel builds in one `.next` keep corrupting it.) Live proofs ran
with dev entitlement cookies (`fi2-system` + `plus-3mo`). (b–d) jsdom
harnesses (`runScripts: dangerously`, real DOM clicks) against the BAKED
views, in `/tmp/harness*.js`.

## New score: 12 / 15 — Freshness 8/10 · Return hooks 4/5 (was 7/15)

## (a) Webapp — F1/F2 live proof

- **Exam System, two loads:** seeds 469345263 vs 32585861. On BOTH loads the
  server-rendered first question (stem + all four options in rendered order)
  exactly equals the pure-function recomputation (`lib/quizrun.ts` compiled
  standalone) from that load's own seed — SSR and the client run are the same
  run. Full 50-question display order differs across loads; **option order
  differs for 48/50 questions**; option sets identical.
- **Exam Sim, two loads:** seeds 252126407 vs 1586868015. Same SSR==seed
  proof on both loads; order differs; **option order differs for 46/50**.
- **Grading still correct in original index space** (what the fixed client
  POSTs): system all-correct → HTTP 200, **50/50, 100%**; all-wrong →
  **0/50, 0%**; sim all-correct → **50/50, 100%**.
- **Sample unchanged:** two loads of `/practice/ff1` byte-identical, no
  `runSeed` anywhere, fixed 15 from the ff1 bank. The published sample
  reports' artifact is intact.

## (b) Static baked views — timed engines + small games

Two fresh jsdom loads per engine; runs compared aligned by question:

| Engine (bake) | Q order differs | Option order differs |
|---|---|---|
| Exam Sim — plus/timed-test.html | yes | 48/50 |
| Member Sprint — plus/timed-test.html | yes | 25/25 |
| Member Sprint — member/members.html (duplicate engine) | yes | 25/25 |
| Lookup Racer — plus/games.html | yes | 10/10 (×2 run pairs) |
| Spot the Violation — plus/games.html | yes | 5/6 |
| Mini-Exam — plus/games.html | yes | 10/10 |
| Six track games — plus/games.html | yes (all 6) | 6/6 each |
| Cert mini-game — plus/ff1.html | yes | 6/6 |
| App Exam Sim — app/demo.html | yes | 47/50 |
| App Mini-Exam — app/demo.html | yes | 10/10 |
| App Lookup Racer — app/demo.html | yes | 9/10 |
| App Spot the Violation — app/demo.html | yes | 6/6 |

- **Key-text invariant (the remap can't corrupt the key):** on the timed
  engine, Mini-Exam, Violation, and all six track games, the option sitting
  at the run's answer index carries the SOURCE bank's correct-answer text
  for every question; the source bank is byte-unmutated after a run. App Sim
  invariant also holds. App Domain Drill applies the same `remapOpts` in the
  baked source (read-verified; it is readiness-gated, so not driven live).
- **Visitor sample stays fixed:** the ff1 sample driven through the real UI
  (Start → answer → Next ×15) produces a byte-identical sequence across two
  fresh loads — stems and option order — exactly as required.

## (c) Puzzles — F4 proof

- **Crossword № 2 EXISTS and is playable** in the PLUS bake: 64 letter
  cells, 6 across + 6 down clues; filling the grid from its own solution and
  clicking Check scores **"12 of 12 words fully correct."** Crossword № 1
  unregressed (84 cells, also 12/12). The PLUS Archive line promising № 2 is
  now backed by a playable.
- **Word Search is date-seeded:** with `Date` mocked, today's board lists
  8 words and all 8 are actually placed in the 12×12 grid (verified in all
  8 directions); a same-day reload reproduces the identical set; tomorrow's
  set differs (5 of 8 words change).

## (d) Persistence + streak parity — F5 proof

- **Flashcard piles persist across sessions (site, member bake):** session 1
  marked 2 Know / 1 Still-learning via real DOM clicks → localStorage
  `pd_flashcards_v1` = `{"fi2":{"know":[1,8],"learn":[6]}}`. Session 2
  (fresh page, seeded with that storage): the picker shows "▶ in progress —
  2 known, 1 still learning"; opening the deck shows "— ▶ picked up where
  you left off", the cumulative line "✓ Know it: 2 · ↻ Still learning: 1 ·
  💾 piles saved on this device", and a resumed queue of **12 of 15**
  (sorted cards excluded); Review resurfaces exactly the 1 learning card
  ("Card 1 of 1").
- **Site QOTD streak exists and matches its copy (visitor home):** a fresh
  user's first answer stores `{"last":"2026-10-17","streak":1}` and displays
  "🔥 1-day QOTD streak — today's rep is in." Seeded yesterday+3: the page
  shows the keep-alive line ("…answer today's question to keep it alive"),
  and answering moves it to **4** with matching display. Seeded today+5:
  re-answering does NOT inflate (stays 5). The cert pages carry the streak
  copy ("keeps the streak — …") AND load the same `qotd-pool.js` machinery —
  the promise is now backed on the surface that makes it.

## Per-finding verdicts

- **F1 (webapp no shuffle; "reshuffle every run" copy) — CLOSED.** Live
  proof above: questions + options reshuffle per load on system and sim;
  the products.ts claim is now true; grading contract untouched and exact.
- **F2 (no option shuffling anywhere) — CLOSED.** Every engine tested on
  every surface now permutes options per run with the key-text invariant
  holding. Sole deliberate exception, unchanged from the audit's own
  recommendation: the visitor 15-Q samples stay fixed (published-report
  artifacts), verified identical across loads.
- **F3 (small games fixed sequences) — CLOSED (mechanism).** Every small
  game — Racer, Violation, Mini-Exam, six track games, cert mini-games, app
  twins — now builds a fresh shuffled run per play (order + options). What
  remains of F3's spirit is pool SIZE, scored under F7.
- **F4 (phantom Crossword № 2) — CLOSED.** № 2 is real, playable, and
  scores 12/12 in the PLUS bake; the word search rotates daily by seed.
- **F5 (site streak copy without tracking) — CLOSED.** Site streak is
  tracked, displayed, and state-correct (fresh/increment/keep-alive/
  no-double-count all exercised); copy matches mechanism.
- **F6 (UTC flip vs local streak day) — CLOSED.** Resolved by design in the
  fix round: streaks count LOCAL days on all surfaces (the site now matches
  the app/webapp rule); the question itself still flips at UTC midnight per
  Eric's one-global-QOTD ruling (5 PM PDT) — disclosed, ruled behavior, not
  a defect.
- **F7 (pool ceiling ≤50/cert) — OPEN, by Eric's ruling.** Not closable by
  mechanics: banks are still 50/cert (samples 15; small games 6–10 items;
  exactly 2 static crosswords). The expansion waves (EMT→150, FF-I→100,
  parity trajectory) are the cure and they gate on Eric's accuracy review
  of the drafted waves.

## Honest residuals + what the remaining points cost

- **Freshness 8/10.** −2 held entirely by content horizon (F7): even with
  perfect shuffling — which now exists everywhere — a daily Sprint player
  has seen the whole 50-bank inside ~a week, and the 6-item games are
  memorized content in fresh order after a few plays. No mechanism can
  score those 2 points; only shipped wave content can. With Wave 1 banks
  live (EMT 100 / FF-I 100) and a 6–10 crossword rotation, this slice could
  honestly reach 9–10.
- **Return hooks 4/5.** −1: the spaced-repetition loop is site-only — the
  baked app still has NO Know/Still-learning pile pattern at all (grep of
  baked app/demo.html: 0 hits for the pile system; its decks shuffle order
  only), so the flagship habit loop vanishes on the app surface; and the
  nudge channel (QOTD email/push) still doesn't exist (post-launch by
  design). App pile parity is a feature build, sized M in the original
  audit's addition #3 family.
- Nothing else from the original findings remains open. QOTD's 300-day
  verified cycle, the timed-bank integrity guards, and the app Drill's
  adaptive selection were confirmed again in passing and stand.

**— End of re-score. Retention & Game Freshness: 12/15. No finding from the
original audit remains open except F7, which is Eric's expansion-wave
ruling and cannot be closed by the freshness mechanics.**

---

# DELTA RE-CHECK — 2026-10-17 (fresh eyes; app pile parity only)

Scope: the FINAL bake (commit 16b3589, BUILD OK) in
`~/workspace/tmp-build/views/app/demo.html`. The re-score above docked
Return hooks −1 for two bundled reasons: the spaced-repetition pile loop
was site-only (the baked app had NO Know/Still-learning pattern), and no
nudge channel exists. Final Polish (Fix Round - Final Polish -
2026-10-17.md, item 3) built app pile parity. This re-check proves it in
the baked app itself — an independent jsdom drive over local HTTP against
the shipped demo.html + its real scripts, 29/29 checks passed — not from
the fix report.

**Proven in the bake:**

- **Persistence per deck.** On the free Firefighter I deck: flip → mark
  buttons appear with the "💾 piles saved on this device" score line;
  Know persisted `{"ff1":{"know":[1],"learn":[]}}` and Still-learning
  `{"know":[1],"learn":[0]}` under the app key `pd_app_flashcards_v1`
  (same {know, learn} index semantics as the site's `pd_flashcards_v1`).
- **Reload/resume.** A fresh page load seeded with session 1's storage
  shows the picker continue state ("▶ 1 known, 1 still learning") before
  the deck is touched; opening the deck builds a resume queue of 4 of 6 —
  both sorted cards excluded — with the "picked up where you left off"
  count line.
- **Review = exactly the learning pile.** Marking out the resumed queue
  reaches the finish state ("Deck progress saved: 5 of 6 known, 1 still
  learning"); Review starts a 1-card run whose only card is the same
  learning-pile card (index and front verified).
- **Restart clears.** Restart deletes the deck's saved piles, rebuilds a
  full 6-card queue, and the picker continue state disappears.
- **PLUS lock intact.** As visitor, deck 0 (FI-II Key Numbers) shows the
  locknote front, builds no queue, never reveals mark buttons, and stray
  Know/Learn clicks write nothing. With the PLUS tier class set (the
  state the real app assigns members), deck 0 opens with its full
  10-card queue and marks persist under their own slug (`fi2num`).

**Revised score — Retention & Game Freshness: 12.5/15** (was 12/15).

- **Freshness 8/10 — unchanged.** F7's content-horizon cap is exactly
  where it was: banks are still 50 questions per cert, small games still
  draw from 6–10 items, and the expansion waves (EMT→150, FF-I→100) ship
  only behind Eric's accuracy review. No mechanic earns those 2 points.
- **Return hooks 4.5/5 (+0.5).** The pile loop — the flagship daily
  habit — now exists on all three surfaces (site, webapp pattern, and the
  app), so the larger half of the re-score's docked point is earned back.
  The remaining −0.5 is the nudge channel (QOTD email/push), which does
  not exist yet; it is post-launch by design (no accounts or sending
  before the store opens), a designed absence rather than a defect, but
  the slice is scored as it stands today and today there is no nudge.

**— End of delta re-check. Retention & Game Freshness: 12.5/15. The only
remaining deductions are F7 (−2, Eric-gated expansion waves) and the
post-launch nudge channel (−0.5).**
