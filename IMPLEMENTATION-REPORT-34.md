# Implementation Report — Increment 34: Career Passport audit F1–F6 cured

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `d2860d4` (Increment 33,
verified first-hand at start). Local commit only — no push, no merge, no
deploy, no sends, no spend, no deletions. Authority: Batch 36 item 1
under the Standing Development Authorization, Eric Miller Dec 23, 2026
standing orders (full tempo Dec 24–25, use resources when needed).
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12-of-152 lessons / 0 tree — grains not
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk to
Dispatch dark, ERG quarantine fenced, original-pool gate closed
(`rulingReference` null, untouched), Kids Corner move NOT executed,
Inc28/29 packages NOT attempted.

Source of findings: Career Passport Polish Audit, Batch 35 Item 4
(Catalog `1r_I9gWL8XtFBhkQ-QnWYcBBtQsVVRaO2`; workspace copy
`batch35-item4-passport-audit/`), audited at Inc32 HEAD, report-only
because Increment 33 was mid-change in the tree. This increment cures
the provable defects. **Disposition: F1–F6 all cured; none filed.**
Every cure was reproduced first-hand before the edit and verified
after, on fresh production builds served locally `GATE_ENABLED=0`,
playwright-core driving headless Chrome 159 (Inc24/31/32/33 pattern;
probe `inc34-logs/passport-probe.mjs`) over six seeded store states on
`/academies/passport`: empty, partial (1 census lesson), non-census
(1 census + 1 retired ID), complete (152 census), negative legacy
(stored legacy −5 + 1 census), flashcard marks (0 finalized).

## 1. Reproduction (before, baseline build)

All six findings reproduced exactly as audited (`inc34-logs/passport-before.json`):

- **F1** Ledger heading read "HazMat Technician · 12 lessons · outside
  the ruled launch sequence" — no development-only flag (the
  Progress-by-academy card had it).
- **F2** Non-census state: practice chip "2 lessons finalized" vs
  progress chip "1 of 152 census lessons finalized", and the retired
  record rendered as a card linking `/academies/RETIRED-OLD-LESSON-99`
  (dead route).
- **F3** Complete state: progress panel went chip → per-academy cards
  with no top-level complete-state line (resume line null).
- **F4** Both client components hardcoded the literal chip text
  "serverVerified: false" / "credentialAward: false" (source read).
- **F5** (a) marks state carried one `role="status"` (announces on
  mount); (b) practice-card link `aria-label="Open lesson <id>"` did
  not start with its visible text; (c) 14 `<section aria-label>`
  landmarks duplicated their headings.
- **F6** Negative-legacy state rendered "−4 practice XP" — the stored
  −5 balance dragged the total below the 1 event credit; the legacy
  chip hid, the total did not.

Zero page errors in all six states, before and after.

## 2. Cures

- **F1** (`app/academies/passport/page.tsx`): the ledger HazMat
  Technician heading appends "· development-only in this build",
  mirroring the academy card. Text-only.
- **F2** (`page.tsx` + `components/PassportPractice.tsx`): census
  lessonIds pass as server props (the AcademyProgress pattern).
  Non-census finalized records are preserved exactly as recorded,
  labeled "Preserved record — this lessonId is outside the current
  census", rendered unlinked (no dead route), and a panel note states
  the preserved count, that they are not counted in census totals, and
  why they are unlinked. Census cards unchanged. Credit/XP unchanged
  (preservation keeps its credit; only labeling/linkage changed).
- **F3** (`components/PassportAcademyProgress.tsx`): when no resume
  target remains, an additive counts-only complete line renders at the
  top — 152 of 152, boundary restated from props, "No credential is
  awarded by completing it". Empty/partial states untouched.
- **F4** (`page.tsx` + both components): `PASSPORT_BOUNDARY` passes as
  props; every boundary chip/line renders
  `String(boundary.serverVerified)` / `String(boundary.credentialAward)`.
  Rendered text identical today ("false"/"false"); the faces now
  follow the registry. (Header comments still name the current values.)
- **F5** (a) `role="status"` removed from the flashcard summary — it
  no longer announces on mount/hydration; the text is unchanged and
  reads in place. (b) Practice-card link label is now
  "`<lessonId>` — open lesson" (label-in-name: starts with the visible
  text). (c) Heading-duplicating `aria-label`s removed from all 14
  Passport sections (practice, progress, ledger, 11 track sections);
  heading navigation carries the same names. Breadcrumb nav label and
  ledger-link labels untouched.
- **F6** (`lib/practice-state.ts`, `readRawEnvelope`): a stored legacy
  balance must be positive on read — the same rule `readLegacyScalar`
  already applies to the scalar. A zero/negative stored value
  (reachable only via a hand-edited store; no write path produces
  one) is ignored on read, so `practiceXp` can never read below the
  event credit. The envelope on disk is left untouched; a positive
  legacy scalar, if present, still migrates/raises as before.

Journey: +6 pins `J-passport-audit.1–.6` (one per finding, grow not
weaken). One existing pin updated consciously: `J-study.15` named the
hardcoded literal "serverVerified: false" in PassportAcademyProgress;
it now pins the boundary-prop rendering form — same assertion strength,
new mechanism.

## 3. Playwright before/after (headless, body-text comparison)

Same probe, fresh builds before and after (`inc34-logs/passport-before.json`,
`passport-after.json`). Body-text SHA changes in all six states, and
every change is exactly accounted for by the cures — nothing else moved:

| State | Body chars before → after | Accounted diff |
|---|---|---|
| empty | 101,852 → 101,885 (+33) | F1 heading suffix only; practice-panel text byte-identical |
| partial | 100,802 → 100,835 (+33) | F1 only |
| non-census | 100,915 → 101,224 (+309) | F1 + preserved-record note/label; card links 2 → 1 (dead link gone) |
| complete | 116,596 → 116,963 (+367) | F1 + complete-state line |
| negative legacy | 100,803 → 100,835 (+32) | F1 + "−4" → "1" practice XP; after-SHA identical to partial-after |
| marks | 102,014 → 102,047 (+33) | F1 only; `role="status"` count 1 → 0 |

+33 is exactly " · development-only in this build". The
negative-legacy after body is SHA-identical to the partial after body —
the corrupt balance now reads as no balance. Section landmarks:
14 labeled → 0 labeled, headings unchanged. Page errors 0/0 all states.
Headless evidence only: **browser/real-device/screen-reader NOT TESTED**.

## 4. Verification (logs in `inc34-logs/`)

Full regression on the after build, all exit 0:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, boundary BOUNDARIES HOLD |
| Playwright headless before/after | 6 seeded states, diffs exactly accounted (§3), 0 page errors |
| Journey battery | 433/0 (+6 J-passport-audit, J-study.15 mechanism updated, none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152 slots |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND |
| Gate posture probe | ALL POSTURES AS SPECIFIED |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| tsc --noEmit | 0 (empty log) |
| ESLint (app+components+lib) | 24 problems (20E/4W, 14 files) — Inc33 after-count, zero new |

- **No content bytes changed**: SHA-256 manifest of all 235 files under
  `webapp/data/` identical before/after and to the standing pin,
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (`inc34-logs/data-manifest-before.txt` / `-after.txt`, diff empty).
- **Holds intact**: zero `origpool:` in the Passport prerender; gate-on
  signed-out 401 (prerender probe + gate posture); boundary values
  still false/false from the registry; counts-only standing (no `%`
  introduced on any Passport face).
- Orphan `next-server` processes on 3120–3123 (left by a prior lane's
  harness servers; first leak/gate runs failed EADDRINUSE on them)
  were killed and both probes re-run clean; probe ports 3151/3152 and
  harness ports 3120–3123 verified clear at close. No check weakened
  or skipped.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP evidence only, labeled as such). Independent
  acceptance (Slappy2) still owed for Increments 12–34.

## 5. Filed items

None from F1–F6 — all six cured above. Standing filed items from
Increment 33 (Kids Corner root ruling; streamed-gate hydration race)
are unchanged by this increment and remain Eric/design decisions.
