# Implementation Report 12 — Increment 12: Functional Student Journeys, All 11 Academies

**Date:** Dec 21, 2026 · **Tree:** `~/workspace/website-construction-2026-12-19/` · **Branch:** `isolated/integration-2026-12-19` · **Baseline:** `55b2287` (Increment 11) · **Order executed:** Eric's Product Construction Directive (Dec 21, 2026 18:30 PST) — website: complete functional student journeys across all 11 academies. Isolated tree only. No push, no merge, no deployment, no spend. Fences held: CLOSURE_ACTIVE · RC1 HOLD · Talk to Dispatch DARK · scoredSimulationEligible: false · SME 0/152 · ERG quarantine intact · originals preserved.

**States, kept distinct:** built (below) / verified (by the batteries in §4, run first-hand in this tree) / approved (nothing — SME 0/152; Slappy2 independent functional acceptance is the next step, per the directive).

**Concurrency note (custody honesty):** a parallel lane worked this same tree during this increment — `components/PassportAcademyProgress.tsx`, the `app/academies/passport/page.tsx` aggregation wiring, the reader empty-state copy refinement, and the staged Inc03 R2 bank package at `incoming/increment-12-inc03r2-bank/` (gate REJECT, not wired — its own RECEIPT.md carries that record). Those files are **not part of this increment's commit and are not graded here**; they were present in the tree for the final regression build (§4), which passed with them in place. One collision occurred: a `next build` from the parallel lane was in flight during one re-run ("Another next build process is already running"); the build was re-run after it cleared, exit 0.

---

## 1. What was built

**1a. Journey battery — `webapp/scripts/journey-academies-harness.mjs` (new).** One named journey per academy (J-ff1, J-emt, J-hm_awareness, J-hm_operations, J-hm_technician, J-ff2, J-fi1, J-fi2, J-cfi, J-do, J-fo1), driving the shipped modules themselves — `lib/canonical.ts` and `lib/practice-state.ts` compiled standalone exactly as the tree's existing harnesses compile their modules (the `@/` alias is resolved in the compiled output with the webapp's own tsconfig mapping). Per academy: hub group + canonical label → every slot resolves via `slotById` → every bound body resolves byte-exact at its serving location (player → `public/canonical-bodies`, lesson-md → `data/canonical/bodies` via `readMarkdownBody`, sha256 == pin; a quarantined body must be byte-exact at its held location and **absent** from the servable tree) → practice sample (items parse, keys in range, **keys equal the bank's own declared key** derived in-harness from the raw envelope, no quarantined item, deterministic across calls, full 5+3 sample) → flashcard deck (bound cards, front+back present, no quarantined card) → progress (real store: first finalize = 1 credit, per-item detail records and reads back, replay of the same attempt idempotent at 0) → Passport reflection (the finalized lesson stands in the same store + canonical data the Passport renders from, XP total increments by exactly 1 per academy, every event serverVerified/credentialAward false). Plus global posture checks: census 152, 11 academies, SME 0/152, Passport boundary flags false, HazMat Technician outside the ruled sequence, no `scoredSimulationEligible: true` anywhere in the canonical data. **Result: 228 passed, 0 failed.**

**1b. Bank-dialect fix in the reader normalizer — `webapp/lib/canonical.ts` (see §2, Defect 1).**

**1c. Flashcards surface — `flashcardsFor()` in `lib/canonical.ts`, `components/CanonicalFlashcards.tsx` (new), wired through `CanonicalLessonReader` by `app/academies/[lessonId]/page.tsx`.** The recovered banks bind a 65-card deck per academy, but no canonical surface exposed the cards — the lesson page could only quote the deck's size from the totals. `flashcardsFor(trackId)` serves the bound deck itself (verbatim front/back/citation, quarantined cards excluded by the same fence as practice items, [] when no deck is bound). The reader now renders a minimal deck player (one card, flip, previous/next) below the practice section on every lesson page. Verified in the production build's prerendered HTML: the deck section is present on lesson pages, FO1's included.

**1d. Honest practice empty state — `CanonicalLessonReader`.** When an academy has no servable items, the reader previously rendered no practice section at all (a silent absence). It now renders an explicit section: no bank bound, nothing substituted, nothing invented, the body stands on its own until a bank passes the gate and is bound. (Copy refined by the parallel lane, §Concurrency note.) After the §2 fix, **no current academy lands in this state** — it stands for any future unbound track, and the journey battery asserts the corresponding data-layer contract (items == [] ∧ totals == null) for any such track.

## 2. Defects found → fixed, with failing-then-passing evidence

**Defect 1 — the practice reader could not read most of its own banks (CRITICAL, student-facing).** The recovered banks carry four item dialects: (i) `question` + options object + `correct_answer` letter; (ii) `question` + options array + `answer_index` number; (iii) `stem` + options array + `correct_index` number (Session 11 banks); (iv) `prompt` + `choices` + `correct_key` letter (supplemental banks; knowledge checks also spell the stem `prompt` with `correct_index`). The reader's normalizer understood only dialect (i), with two consequences:

- **Mis-keyed practice (6 academies).** For dialect (ii) — the original banks of CFI, DO, EMT, HazMat Awareness, HazMat Operations, HazMat Technician — the absent letter key fell through to `"ABCD".indexOf("")`, which is `0`: every such item was served with its key forced to **A**, whatever the bank's declared answer. A learner answering the bank's real key was told they were wrong, with the bank's rationale printed against the wrong key.
- **Empty practice (FO1).** The FO1 original bank spells every stem `stem` and its key `answer_index` — no item parsed, so FO1 lessons served **zero** practice items despite the bound bank holding 70 questions. (The standing belief "FO1 has no bank" is true only of the legacy `data/questions/` surface, which has no FO1 file; the canonical recovered bank `recovered-fo1.json` has been bound since Increment 03, same recovery provenance as the other ten banks. The gap was the reader, not the bank.)
- **Silent sample shrinkage (all academies).** The sampler sliced the first 5 questions / 3 checks *before* validating them, so dialect (iii)/(iv) items inside the window silently shrank the sample instead of the sample advancing to the next valid item.

**Fix (reader normalizer only — no bank byte changed):** stem resolved as `question ?? stem ?? prompt`; options as `options ?? choices` (array or letter-keyed object); key resolved from the letter key, else `answer_index`, else `correct_index`, else an exact `answer_text` match; validation (stem present, key in range) now runs **before** slicing, so the sample is the first 5+3 items that actually parse. **Evidence:** the journey battery run against the pre-fix `lib/canonical.ts` (git stash) reports **36 failures** (mis-key assertions on the six dialect-(ii) academies, FO1's empty sample, the missing deck); against the fixed file, **228 passed, 0 failed**. Every academy now serves the full 8-item sample with the bank's own keys, FO1 included.

**Defect 2 — flashcards bound but unreachable.** §1c. The deck data was bound at Increment 03 and quoted in totals on every lesson page, but no function or surface served a single card. Fixed by building the minimal surface from the bound data; no content authored.

**Seams checked, no defect found:**
- **DO-M2-L01 body path** (the #19 reconciliation discrepancy): the supplemental record's `bodyFile` reads `bodies/DO-M2-L01__player.html`; the byte-exact file (sha256 `9ca9e5a0…` == pin) sits at `webapp/public/canonical-bodies/`, which is exactly where player bodies serve from. The journey battery resolves every player body at its serving location and every markdown body through `readMarkdownBody` — all 152 bodies verify byte-exact, DO-M2-L01 included. The discrepancy is a record-spelling artifact, not a serving defect; nothing was moved (moving it would break the pin's serving path).
- **HM_AWARENESS-M2-L02 quarantine:** body byte-exact at `data/canonical/quarantined/` (sha256 == pin), absent from both servable dirs; the lesson page serves the fence section and the academy's non-quarantined practice (asserted in the battery; the prerendered page carries "Lesson body quarantined"). The 5 fenced bank items (2 questions, 1 flashcard, 2 scenarios by ID) are excluded from every served sample and deck — asserted per academy.
- **HazMat Technician:** present in the index, flagged outside the ruled sequence (development-only), SME pending like every track; its journey runs on the same DEV_ONLY_UNVERIFIED posture as the other ten — nothing about it is presented as launch-sequence or approved.
- **Practice credit / Passport:** the store's once-only credit, attempt idempotency, and detail recording hold across all 11 academies in sequence (XP total 11 after 11 journeys, exactly 1 per academy) — no wiring change needed.

## 3. Per-academy journey results (battery, this run)

| Academy | Lessons | Bodies byte-exact | Practice sample | Keys = bank's own | Deck sample | Progress → Passport |
|---|---|---|---|---|---|---|
| Firefighter I | 18 | ✓ (all) | 8/8 | ✓ | 12 cards | ✓ credit 1, idempotent |
| NREMT EMT | 20 | ✓ | 8/8 | ✓ | 12 | ✓ |
| HazMat Awareness | 6 | ✓ (1 quarantined, fenced) | 8/8, fenced items excluded | ✓ | 12, fenced card excluded | ✓ |
| HazMat Operations | 10 | ✓ | 8/8 | ✓ | 12 | ✓ |
| HazMat Technician (dev-only) | 12 | ✓ | 8/8 | ✓ | 12 | ✓ |
| Firefighter II | 14 | ✓ | 8/8 | ✓ | 12 | ✓ |
| ICC Fire Inspector I | 16 | ✓ | 8/8 | ✓ | 12 | ✓ |
| ICC Fire Inspector II | 18 | ✓ | 8/8 | ✓ | 12 | ✓ |
| NFPA Certified Fire Inspector | 14 | ✓ | 8/8 | ✓ | 12 | ✓ |
| Driver/Operator | 12 | ✓ (incl. DO-M2-L01) | 8/8 | ✓ | 12 | ✓ |
| Fire Officer I | 12 | ✓ | **8/8 (was 0)** | ✓ | 12 | ✓ |

Deck sample = first 12 of 65 bound cards per academy (64 eligible for HazMat Awareness after the fenced card). Practice sample = the reader's standing 5 questions + 3 checks.

## 4. Regression — all run Dec 21, 2026 in this tree, final tree state (logs in package)

| Check | Result |
|---|---|
| Production build (`npm run build` — assemble + boundary check + next build, 555 static pages) | exit 0 |
| Journey battery (new) | **228 passed, 0 failed** |
| Canonical route check | ALL CHECKS PASSED — census 152/152 bound, 0 fail-closed, 0 not-integrated |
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

**Diff (this increment's commit, baseline `55b2287`):** `webapp/lib/canonical.ts` (dialect-complete normalizer, validate-before-slice, `flashcardsFor`), `webapp/components/CanonicalFlashcards.tsx` (new), `webapp/components/CanonicalLessonReader.tsx` (deck wiring + honest empty state), `webapp/app/academies/[lessonId]/page.tsx` (deck prop on both reader mounts), `webapp/scripts/journey-academies-harness.mjs` (new), this report, `inc12-logs/`.

## 5. Gaps left honest

- **Flashcard deck depth:** the surface serves a 12-card sample per lesson page (the reader's standing sample posture, same as practice). The full 65-card decks are bound and counted; a full-deck study mode is not built — no data gap, a surface gap, recorded rather than padded.
- **Scenarios/exercises in the banks** (14–18 per academy in the totals) still have no canonical-layer surface; the Session 20 engine links remain the interactive-practice route where they exist. Not built here; no content invented for them.
- **Per-lesson item splits** still do not exist — practice and flashcards bind at academy level, and every surface says so on its face.
- **FO1 bank provenance** stands exactly as bound at Increment 03: recovery baseline, provisionally accepted, DEV_ONLY_UNVERIFIED, Slappy2 verification pending. The parallel lane's Inc03 R2 FO1 bank package was gate-REJECTED and not wired (its receipt carries the record); nothing in this increment changes FO1's provenance posture — this increment fixes the *reader*, and the reader now serves the bank that was already bound.

## 6. NOT TESTED

- **Browser click-through of any journey** — NOT TESTED. This lane may not run a browser check; the journey evidence is the data/logic battery above plus the production build's prerendered HTML (deck section and quarantine fence confirmed present in the static output). Real-device / real-browser journey verification is Slappy2's functional-acceptance step under the directive.
- Keyboard / screen-reader behavior of the new deck player — NOT TESTED (it reuses the tree's existing button/card patterns; no new interaction model).
- SME review of any content — not performed, not implied; SME stands 0/152.

## Package

`website-construction-increment-12-2026-12-21.zip` — this report, COMMIT.txt, the increment's changed files, and the full log set (`inc12-logs/`), with an internal MANIFEST.sha256. The parallel lane's uncommitted files (§Concurrency note) are not in this package; they travel with that lane's own handoff.
