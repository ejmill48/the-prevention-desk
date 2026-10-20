# Fix Round — Static/App Freshness (Retention F2/F3/F4/F5) — 2026-10-17

Scope: sources only. `build_all.py` was NOT run; nothing was committed. The integration build regenerates cert pages, the QOTD pool file, and the three baked views from these sources.

Files changed:
- `files/site/games.html` — option shuffling, small-game rotation, Crossword № 2, Word Search daily rotation
- `files/site/timed-test.html` — option shuffling (Member Sprint / Exam Sim)
- `files/site/members.html` — option shuffling + one scoring-alignment fix (see Bonus)
- `files/site/flashcards.js` — persistent Know / Still-learning piles
- `files/site/flashcards.html` — intro copy discloses the saved piles
- `files/app/demo.html` — option shuffling (timed engines + Domain Drill), Mini-Exam / Racer / Violation rotation
- `~/workspace/tmp-build/qotd_pool.py` — static QOTD streak tracking (item 5)
- `~/workspace/tmp-build/gen_certs.py` — cert mini-game rotation (item 2)
- `~/workspace/tmp-build/qa.py` — runtime harness updated for the rotated track games (see Validation)

---

## 1. Option shuffling — BUILT (F2)

A Fisher–Yates helper shuffles each question's options and remaps the correct-answer index, on a per-run COPY — source banks are never mutated (machine-verified: the site timed bank is byte-identical before/after a run build).

- **Site timed engines** (`timed-test.html`, `members.html`): `startTest` maps the drawn questions through `shuffleOpts`. Questions already shuffled; options now shuffle too.
- **App timed engines** (`demo.html`): `remapOpts` applied in `startTest` (Member Sprint / Exam Sim) and in `startDrill` (PLUS Domain Drill — same engine family, included for consistency).
- **Honesty rules preserved and re-verified by harness:** expiry still scores the FULL denominator (unanswered = misses — 5 answered of 25 at expiry renders "5 of 25 — 20%"), the pause note still renders verbatim ("Paused 1× — pausing is practice, not a verdict: …"), end screens still name the weakest domain.
- **Visitor 15-Q samples stay FIXED** — untouched on all surfaces, deliberately: the published sample weak-spot reports are artifacts of those exact runs.

## 2. Small-game rotation — BUILT (F3)

Every run now builds a fresh run array: item order shuffled + options shuffled/remapped, drawn from the existing pool. Pools are small (6–10 items), so order/option variety is what this delivers — no new questions were invented.

- **Site games.html:** Lookup Racer (10), Spot the Violation (6), Mini-Exam (10), and all six track games (FF1/F1/F2/FF2/CFI/EMT, 6 each). The track-game block uses block-local shuffle helpers because qa.py extracts that script block standalone — it stays self-contained.
- **Cert mini-games** (`gen_certs.py` template, all six cert pages): run built on Start (`cgRun`), same remap pattern.
- **App demo.html:** Mini-Exam, Lookup Racer, Spot the Violation all build per-run arrays; scoring reads the run, not the source pool.
- No engine needed the options-only fallback — every data structure took full order + option rotation safely.

## 3. Crossword № 2 + Word Search rotation — BUILT (F4)

**Crossword № 2** ("Chapter 9 systems") now exists on `games.html` as a second PLUS puzzle block, so the PLUS Archive line "Crossword № 2 · Chapter 9 systems" is finally true. 12 words, all sourced from our own reviewed content (glossary definitions; terms already keyed in Crossword № 1 / the question banks) — no new SME claims: DETECTOR, DEFLECTOR, DISCHARGE, SEPARATION, VALVE, RISER, WATCH, PERMIT, TRAVEL, LOAD, AREA, PUMP. The grid was built and machine-verified programmatically: every word reads back off the placed grid, every letter cell is covered by a word, 18×18, 6 across / 6 down, 64 letter cells. The crossword code was refactored into one generic builder used by both puzzles (№ 1 unchanged).

**Word Search** now rotates daily: a date-seeded RNG (UTC day number) draws 8 words/day, length-first, from a 20-term glossary bank and places them with the same seeded RNG — same board all day for everyone, a new board tomorrow. Section copy updated to say exactly that ("a fresh set drawn from the Desk glossary every day"). Harness-verified: all 8 listed words are actually placed in the 12×12 grid, the click-to-find path scores, and a fresh page load on the same day reproduces the identical word set.

## 4. Persistent flashcard piles — BUILT (site); app parity FLAGGED

`flashcards.js` rewritten around per-deck saved piles in localStorage (`pd_flashcards_v1`: `{deckSlug: {know:[indices], learn:[indices]}}`, saved on every mark, all storage access wrapped in try/catch):

- Opening a deck with saved piles resumes with only the un-sorted cards (shuffled); the deck name carries "— ▶ picked up where you left off" and the score line shows cumulative totals + "💾 piles saved on this device".
- The deck picker shows a visible continue state per deck: "▶ in progress — X known, Y still learning".
- "Review the ones I'm still learning" resurfaces exactly the saved learning pile; marking Know it inside review moves the card between piles (persisted).
- "Restart this deck" explicitly clears that deck's saved piles. The flashcards page intro now discloses the behavior ("your piles are saved on this device").

**App parity — FLAGGED, not built:** the app flashcard deck (demo.html) has no Know / Still-learning pile pattern at all — it is a simple flip deck whose order already shuffles when a deck is chosen. There is no pile state to persist; adding the full pile UX to the app is a feature build, not a parity tweak, and is left for a later round.

## 5. Static QOTD streak parity — BUILT (F5)

Implemented at the generator (`qotd_pool.py` → the shared QOTD pool file used by the site, members page, and app surfaces):

- Streak state in localStorage (`pd_qotd_streak_v1`: last-answered day + count), tracked in **LOCAL calendar days** — matching the app's PDLib behavior and resolving F6 in the site's favor (the question itself still flips at UTC midnight per the global-QOTD ruling; only the streak day is local).
- Answering today's QOTD (any answer — same rule as the app) counts the day: consecutive local day → +1; older last-rep → honest reset to 1; same day → no double count.
- Display: a streak line under the QOTD options — after answering: "🔥 N-day QOTD streak — today's rep is in."; when yesterday was the last rep: "🔥 N-day QOTD streak — answer today's question to keep it alive."; nothing shown before the first-ever answer (no unearned claim).
- This closes the gap the audit found: the static sample end-screen's "the streak starts with reps like this one" now points at a real, tracked streak.

## Bonus alignment fix (same files, same honesty family)

`members.html`'s end-of-test scoring still counted only domains the student had answered; `timed-test.html` had already been fixed to score every domain in the run (unanswered = misses). `members.html` now mirrors it exactly, so the two timed pages can never disagree about the same run again.

---

## Validation

- **Syntax:** `node --check` passed on every inline script block of games.html (4), timed-test.html (2), members.html (2), app demo.html (1), and flashcards.js. `py_compile` passed on qotd_pool.py and gen_certs.py; the QOTD pool JS regenerated from the edited generator (237,040 chars) passes `node --check`.
- **Targeted runtime harnesses** (DOM-stub, in /tmp/fixround/ — all green):
  - Games: Racer/Violation/Mini-Exam/track games ×6 — all-correct runs score full marks; every run item's remapped correct option still holds the original correct TEXT; CW1 and CW2 both check "12 of 12"; word search places all 8 listed words, click-find scores, same-day set deterministic.
  - Timed (both site pages): remap fidelity per question; source bank unmutated; expiry = full denominator; pause note verbatim; Sim 50/50.
  - Cert mini-game (template extracted from gen_certs.py with real FI-II data): run builds, remap faithful, 6/6.
  - QOTD streak: fresh → answer → streak 1 (local day); same-day re-answer no inflation; yesterday/streak 3 → keep-alive prompt → answer → 4; 3-day-old streak → resets to 1.
  - Flashcards: mid-deck piles persist; fresh session shows the picker continue state; resume queue excludes sorted cards; cumulative totals correct; review = learning pile only; Restart clears.
  - App demo: Sprint 25/25, Sim 50/50, Mini-Exam 10/10, Racer 10/10, Violation 6/6, Domain Drill remap faithful.
- **App test suite:** `node tests/run-tests.mjs` — **41 passed, 0 failed**.
- **Site qa.py (against sources):** 37 pages checked; **6 problems, all the same check on the six cert pages** ("sample section or own pack link missing"). Traced and NOT from this round: a parallel lane's uncommitted working-tree edits to the generated cert pages changed the sample-pack link from `<slug>-pack.html` to `sample-pack.html` (HEAD passes this check). The integration build regenerates cert pages from gen_certs.py, which still emits the `<slug>-pack.html` link, so this clears at integration. **Zero problems in any file this round touched** — including qa.py's own track-game runtime check, which was updated to drive the new shuffled run arrays and passes.

## Flags / residuals

1. **App flashcard parity** — flagged above (no pile pattern exists in the app to persist).
2. **Build-tooling sync copies** — `hidden_files/build-tooling/` copies of qa.py, qotd_pool.py, and gen_certs.py are now stale; refresh at the next Keeper re-sync (the qa.py copy in particular still drives the track games the old way and would fail against rotated sources).
3. **Baked views lag source** — the baked previews still show the pre-fix engines until the integration `build_all.py` run; expected, per the round's sources-only scope.
4. Word Search cross-day difference is by construction (day-seeded); same-day determinism is the property machine-verified here.
