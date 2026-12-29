# Implementation Report 91 — Inline marker-less list semantics (62 sites)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `79a9b7e`
(Increment 90, journey 712/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-91.md` in Drive/Catalog
(exact-name search, 0 results), no Inc91 commit in tree — no collision.
Authorization: Eric Row 21 yes, Inc60+ scope (filed class from Inc90 §5).
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Inc90 cured the 24 class-based marker-less lists and filed the
inline-styled remainder (62, mostly breadcrumb `ol`s). Safari/VoiceOver
drops list semantics from a `ul`/`ol` whose markers are removed with
`list-style: none` — the list, its item count, and item positions go
unannounced. Census at baseline (`inc91-logs/census-before.txt`):
**62 inline-styled marker-less lists** across 56 files, none carrying
`role="list"`. Two fenced sites excluded and untouched: the ERG-drill
breadcrumb pair (ERG fence) and the WellbeingW4Draft row (filed
separately with the success legacy tab rows). Kids sites: none in
this class.

## 2. Cure — role="list" on the 62 inline sites

Each of the 62 lists gains `role="list"` — the documented restore for
the Safari semantics drop, same cure as Inc90. No copy, style, class,
handler, stored value, or visual presentation changed (markers stay
removed; inline styles byte-identical apart from the added role).
Journey J-inline-list-semantics pins added (+5, none weakened),
including pins that the ERG/Wellbeing fenced sites stay untouched.

Census after (`inc91-logs/census-after.txt`): **inline marker-less
lists without role="list" 62 → 0** (fenced exclusions as above).
Marker-less list class is now exhausted at source grain outside the
fences.

## 3. Verification (logs in `inc91-logs/`)

| Check | Result |
|---|---|
| Journey battery | **717/0** (+5 J-inline-list-semantics; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc90 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 1024 MB) |
| ESLint changed files | 3 pre-existing warnings only (run-room/get-hired window.location, same as whole log), 0 errors, 0 new |
| ESLint whole-estate | **completed**: 112 problems (17E/95W), identical to Inc90 |
| Production build | **exit 0**, BOUNDARIES HOLD, 558/558 pages |
| Served smoke | **19/0** (alt port 3487) |
| Delivery leak probe | **NO LEAKS FOUND** (alt port 3488) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** (alt ports 3489–3491) |
| Prerender-warning probe | **17/0** (alt ports 3492–3493) |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  build, and HTTP-level served evidence only; Safari/VoiceOver list
  announcement NOT TESTED). Slappy2 acceptance still owed Inc11–91.

Files changed (56 pages/components + journey harness + this report).
`inc91-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc91 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): inline marker-less list semantics — 62 inline
list-style:none lists (mostly breadcrumb ols) now carry role=list so
Safari/VoiceOver keeps announcing them as lists, filed sites 62→0,
journey 717/0, data unchanged; build exit 0 (558 pages),
whole-ESLint 112 identical, served 19/0, leak NO LEAKS, gate ALL
POSTURES, prerender 17/0. Browser/device/screen-reader NOT TESTED;
Slappy2 acceptance owed Inc11–91."

## 5. Filed, not cured

ERG-drill breadcrumb pair (ERG fence), WellbeingW4Draft row + success
legacy tab rows, Kids Corner generic-div aria-labels (5) + breadcrumb
separators (61 bare) + grid required-children + Kids
selected/correct state, arrow glyphs (648, design call), ErgWalk
right/wrong closer (ERG fence), kids-consent email inputMode (1 site,
Kids fence), site-map 48, lint remainder 21 (app+components; 112 at
`eslint .` grain), red-token conflict (#B3271E vs #C1272D),
brand-image 404s, contrast: unchanged, Eric/design/product scope.
Kids Corner move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
