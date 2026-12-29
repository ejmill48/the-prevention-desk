# Implementation Report — Increment 14: companion seating (Original Content First)

Dec 22, 2026 · Isolated tree `website-construction-2026-12-19/`, branch `isolated/integration-2026-12-19`, baseline HEAD `70f7233` (Increment 13). Local commit only — no push, no merge, no deploy. Authority: Eric's Dec 22, 2026 OWNER PRIORITY — ORIGINAL CONTENT FIRST directive + his Dec 22 20:38 order. Posture unchanged: DEV_ONLY_UNVERIFIED, SME 0/152, scoredSimulationEligible:false, Talk to Dispatch DARK, ERG quarantine untouched, no bank bytes changed, FO1 recovered set unchanged (the 165-item original-bank selection stays HELD pending Secretary Entry 22072; nothing relabeled ORIGINAL).

## 1. The seating gap (audit, first-hand)

The recovered banks bind 780 questions, 110 checks, 715 flashcards, 178 scenarios, and 34 exercises across the 11 academies — but the lesson faces seated only a fixed head slice of each academy bank, identical on every face: **5 questions, 3 checks, 12 flashcards, 0 scenarios, 0 exercises** (scenarios and exercises had no reader at all). Distinct reachable companions before this increment: 55/780 questions, 33/110 checks, 132/715 flashcards, 0/178 scenarios, 0/34 exercises. A connection gap, not an inventory gap — the directive's type case.

Mapping audit: no per-lesson mapping exists in the records for questions/checks/flashcards/scenarios. The checks' `lesson_id` values are placeholders (`ff1-les-01` ×5, likewise per academy), not canonical lesson codes, so no per-lesson split is invented from them; binding stays academy-level and the faces say so. The one real per-lesson mapping in the records is FI-II's 18 exercises, which carry canonical `lesson_code`s.

## 2. What this increment seats

- **Flashcards — full deck.** `flashcardsFor` serves the whole servable deck (65 per academy; HazMat Awareness 64 with the quarantined ERG card fenced) on every lesson face; the Inc 12 deck player steps through it.
- **Questions + checks — rotating windows.** `practiceItemsFor(trackId, lessonIndex, lessonCount)` seats a deterministic window per lesson, sized `max(5, ceil(servable/lessons))` questions and `max(3, ceil(servable/lessons))` checks, so each academy's faces together seat every servable item at least once. The default form (no lesson args) serves the full servable bank — the remediation catalog now spans the whole bank, so a miss recorded on any face resolves. Face copy states the rotating academy-level binding plainly.
- **Scenarios — new reader + surface.** `scenariosFor` normalizes the banks' three dialects (decision: tap-to-answer with the bank's debrief; narrative: reveal expected actions; checkpoints: side layout + critical checkpoints) and seats rotating windows (`max(2, ceil(servable/lessons))`) via the new `CanonicalScenarios` component. Quarantined scenarios (2, HazMat Awareness ERG fence) are excluded by the same overlay as practice items. Unscored; scoredSimulationEligible:false on the face.
- **Exercises — lesson-bound where the record binds them.** `exercisesFor(lessonId)` seats FI-II's 18 exercises on their own lessons (all 18 `lesson_code`s verified canonical slots; key status PRACTICE_KEY_PENDING_SME_APPROVAL shown on the face) via the new `CanonicalExercises` component, outside the finalize/detail contract.
- **FO1 check dialect.** The FO1 original checks spell the key `correct` as option text; the normalizer now accepts that bank spelling (same pattern as Inc 12), seating FO1-CHK-02..05. No bank bytes changed.

### Seated counts, before → after (distinct items reachable from lesson faces)

| Academy | Questions | Checks | Flashcards | Scenarios | Exercises |
|---|---|---|---|---|---|
| FF-I | 5 → 70/70 | 3 → 10/10 | 12 → 65/65 | 0 → 17/17 | — |
| EMT | 5 → 70/70 | 3 → 10/10 | 12 → 65/65 | 0 → 17/17 | — |
| HazMat Awareness | 5 → 68/70 | 3 → 10/10 | 12 → 64/65 | 0 → 15/17 | — |
| HazMat Operations | 5 → 70/70 | 3 → 10/10 | 12 → 65/65 | 0 → 17/17 | — |
| HazMat Technician | 5 → 70/70 | 3 → 10/10 | 12 → 65/65 | 0 → 17/17 | — |
| FF-II | 5 → 70/70 | 3 → 10/10 | 12 → 65/65 | 0 → 17/17 | — |
| FI-I | 5 → 72/72 | 3 → 10/10 | 12 → 65/65 | 0 → 14/14 | 0/8 unseated* |
| FI-II | 5 → 76/76 | 3 → 10/10 | 12 → 65/65 | 0 → 14/14 | 0 → 18/18 |
| CFI | 5 → 72/72 | 3 → 10/10 | 12 → 65/65 | 0 → 14/14 | 0/8 unseated* |
| Driver/Operator | 5 → 70/70 | 3 → 10/10 | 12 → 65/65 | 0 → 17/17 | — |
| Fire Officer I | 5 → 70/70 | 3 → 9/10 | 12 → 65/65 | 0 → 17/17 | — |
| **Total** | **55 → 778/780** | **33 → 109/110** | **132 → 714/715** | **0 → 176/178** | **0 → 18/34** |

### What remains unseated, and why

- **5 ERG-quarantined items** (2 HazMat Awareness questions, 1 flashcard, 2 scenarios): fenced by `data/canonical/quarantine.json`; correction owed by the production lane. The fence is the correct state.
- **FO1-CHK-01** (multi_select, two keyed options): the reader is single-key; seating it as single-key would mis-key it — the Increment 12 defect class. It seats when a multi-select interaction model exists.
- **16 CFI/FI-I code-navigation exercises**: unkeyed, `verification_status: UNVERIFIED`, target refs self-labeled [UNVERIFIED]. Seating them would present unverified citation targets as study content; they seat after PLI verification. (The recovery pass excluded them from its own counts on the same basis.)

## 3. Regression — all run Dec 22, 2026 in this tree, final tree state (logs in `inc14-logs/`)

| Check | Result |
|---|---|
| Production build (`npm run build`, 555 static pages — census unchanged; scenarios/exercises sections and seating copy confirmed in prerendered lesson HTML; quarantined IDs absent from the quarantined lesson's HTML) | exit 0 |
| Canonical route check | ALL CHECKS PASSED — census 152/152 |
| Journey battery | **274 passed, 0 failed** (228 at Inc 13 + 46 new seating checks: full-deck, rotation-coverage, scenario fence/key, exercise seating — no check weakened; the harness's independent key derivation learned the FO1 `correct`-text dialect it now verifies) |
| Practice-state harness | 65 passed, 0 failed |
| Delivery Guard harness | 33 passed, 0 failed |
| Miss-journal harness | 46 passed, 0 failed |
| Engines harness | 48/48 contract-valid |
| Ingestion gate harness | 18 passed, 0 failed, 0 blocked |
| Unified gate battery | 15 passed, 0 failed |
| Delivery leak probe | NO LEAKS |
| Gate posture probe | ALL POSTURES AS SPECIFIED |
| Served smoke | 19 passed, 0 failed |
| tsc --noEmit | exit 0 |
| ESLint (touched files) | 0 errors, 0 warnings |

Every Inc 13 number matches or grows by added checks only — no check regressed, none was weakened.

## 4. Scope discipline

- No bank bytes changed; original IDs preserved throughout; nothing relabeled; FO1 original-bank selection untouched (HELD, Secretary Entry 22072).
- ERG quarantine (HM_AWARENESS-M2-L02 body + 5 bank items) stays fenced in every reader, including the new scenario reader.
- The staged Inc03 R2 bank package at `incoming/increment-12-inc03r2-bank/` is preserved untouched — not wired, not deleted. Untracked `inc11-logs/` and `SLAPPY2-ACCEPTANCE/` predate this increment and are not part of its commit.
- Files in this commit: `webapp/lib/canonical.ts`, `webapp/components/CanonicalScenarios.tsx` (new), `webapp/components/CanonicalExercises.tsx` (new), `webapp/components/CanonicalLessonReader.tsx`, `webapp/components/CanonicalFlashcards.tsx`, `webapp/app/academies/[lessonId]/page.tsx`, `webapp/app/academies/remediation/page.tsx` (comment), `webapp/scripts/journey-academies-harness.mjs`, this report, `inc14-logs/`.

## 5. NOT TESTED

- **Browser-level behavior of the seating surfaces — NOT TESTED.** Evidence is the production build (components compile, sections prerender), the journey battery over the same readers the faces call (coverage, keys, fence), and the served smoke. Real-browser interaction (deck stepping through 65 cards, scenario answer/reveal, exercise answering) is Slappy2's functional-acceptance step.
- Keyboard / screen-reader behavior of the new sections — NOT TESTED (they reuse the reader's existing card/button patterns; no new interaction model).
- SME review of any content — not performed, not implied; SME stands 0/152. FI-II exercise keys stand PRACTICE_KEY_PENDING_SME_APPROVAL, as labeled on the face.
