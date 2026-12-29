# Implementation Report — Increment 13: Career Passport per-academy progress aggregation

Dec 21, 2026 · Isolated tree `website-construction-2026-12-19/`, branch `isolated/integration-2026-12-19`, baseline HEAD `204b26f` (Increment 12). Local commit only — no push, no merge, no deploy. Posture unchanged: DEV_ONLY_UNVERIFIED, SME 0/152, scoredSimulationEligible:false, Talk to Dispatch DARK, ERG quarantine untouched, no bank bytes changed.

## 1. What this increment finishes

A stopped parallel attempt left the Career Passport aggregation surface uncommitted in this tree (Increment 12's report §Concurrency note names these exact files as not part of its commit and not graded there). Increment 13 reviews, corrects, verifies, and commits that surface — nothing else.

**The surface** (`webapp/components/PassportAcademyProgress.tsx`, new; wired in `webapp/app/academies/passport/page.tsx` between the practice panel and the lesson ledger):

- Per-academy progress aggregation over the device's existing practice-state store (`lib/practice-state.ts` — the Passport's only progress source, the same store the Increment 12 journey battery verified end-to-end, incl. its Passport-reflection leg). No new tracking store, no new data model: a read-time aggregation of the store's finalized events, keyed by lessonId exactly as the store records them (`finalizedLessons()`).
- For each of the 11 academies of the canonical census (`slotsByTrack()`): finalized count vs. the academy's census total, the census-wide count (of 152), and a resume link to the first census lesson in that academy with no finalized attempt yet (or a review link when an academy is fully finalized on this device). A census-wide resume/begin line names the first academy in ruled-sequence order with an unfinished lesson.
- Standing Passport rules hold on the face: counts and words only — no blended percentage, no completion score; the boundary chips read `serverVerified: false` · `credentialAward: false`. The preserved legacy balance is a bare total with no per-lesson record and is deliberately NOT attributed to any academy (it stays labeled in the practice panel above). HazMat Technician is flagged development-only, as everywhere in this build; academies outside the ruled launch sequence are labeled as such.
- Store reads use the same `useSyncExternalStore` pattern as the shipped `PassportPractice` panel (dual-key cache over `PRACTICE_STATE_KEY` + `LEGACY_XP_KEY`, `pd-practice-state` event, empty server snapshot).

**Non-redundancy check:** the shipped `PassportPractice` panel shows device XP totals and the legacy line only — no per-academy aggregation exists anywhere else in the tree (grep-verified). The component duplicates nothing Increment 12 shipped.

## 2. Defects found → fixed (this surface only)

1. **Stale increment attribution.** Both the component header and the page's wiring comment credited the aggregation to "Increment 12" — the increment that explicitly did not ship or grade it. Corrected to Increment 13 in both files, so the record does not claim Inc 12 coverage that its own report disclaims.
2. **Orphaned harness servers (environment, not code).** The stopped attempt left four `next-server` processes from this webapp listening on ports 3120–3123; the delivery leak probe's first run in this increment failed to boot its server (`EADDRINUSE :::3120`) after completing its static scan. The orphans were identified (cwd = this webapp, started with the stopped attempt's harness runs) and killed; the leak probe was re-run clean (NO LEAKS). The gate-posture probe's own four boot servers were likewise cleaned up after the run. First (blocked) leak-probe output was overwritten by the clean re-run; the failure and its cause are recorded here.

No code defects were found in the component: all imports resolve against the current tree (`finalizedLessons` returns a `Map`, and the component's `.has()` reads are correct against it); the group shape it consumes is exactly `slotsByTrack()`'s; resume links use the ledger's own `/academies/<lessonId>` route.

## 3. Regression — all run Dec 21, 2026 in this tree, final tree state (logs in `inc13-logs/`)

| Check | Result |
|---|---|
| Production build (`npm run build` — assemble + boundary check + next build, 555 static pages; "Progress by academy" section confirmed present in the prerendered `/academies/passport` HTML) | exit 0 |
| Canonical route check | ALL CHECKS PASSED — census 152/152 bound, 0 fail-closed, 0 not-integrated |
| Journey battery | 228 passed, 0 failed |
| Practice-state harness | 65 passed, 0 failed |
| Delivery Guard harness | 33 passed, 0 failed |
| Miss-journal harness | 46 passed, 0 failed |
| Engines harness | 48/48 contract-valid |
| Ingestion gate harness | 18 passed, 0 failed, 0 blocked |
| Unified gate battery | 15 passed, 0 failed |
| Delivery leak probe | NO LEAKS (after the §2 orphan cleanup; first run blocked on the orphaned port, static scan clean) |
| Gate posture probe | ALL POSTURES AS SPECIFIED |
| Served smoke | 19 passed, 0 failed |
| tsc --noEmit | exit 0 |
| ESLint (touched files: `components/PassportAcademyProgress.tsx`, `app/academies/passport/page.tsx`) | 0 errors, 0 warnings |

Every number matches Increment 12's regression exactly — no check regressed, none was weakened.

## 4. Scope discipline

- The staged Inc03 R2 bank package at `incoming/increment-12-inc03r2-bank/` (gate-REJECTED) is preserved untouched — not wired, not deleted.
- The churned `inc12-logs/gate-posture.log` and `inc12-logs/leak-probe.log` left by the stopped attempt were reverted to HEAD before work began; Increment 12's log set stands as committed.
- Untracked `inc11-logs/` predates this increment and is not part of its commit.
- Files in this commit: `webapp/components/PassportAcademyProgress.tsx` (new), `webapp/app/academies/passport/page.tsx` (wiring + comment correction), this report, `inc13-logs/`.

## 5. NOT TESTED

- **Browser-level behavior of the aggregation surface — NOT TESTED.** The evidence is the production build (component compiles, section prerenders), the data/logic batteries above over the same store and census the component reads, and the served smoke. Real-browser / real-device interaction (storage events across tabs, resume-link click-through with a populated device store) is Slappy2's functional-acceptance step.
- Keyboard / screen-reader behavior of the new section — NOT TESTED (it reuses the page's existing card/chip patterns; no new interaction model).
- SME review of any content — not performed, not implied; SME stands 0/152.
