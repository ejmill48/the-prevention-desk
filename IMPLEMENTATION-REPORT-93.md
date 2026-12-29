# Implementation Report 93 — FI1 Join Guard applied (literal ** rendering)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `6e6bacb`
(Increment 92, journey 722/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-93.md` in Drive/Catalog
(exact-name search, 0 results), no Inc93 commit in tree — no collision.
Authorization: Eric Row 21 scope (isolated tree, local-only), overnight
charge Dec 25, 2026 — apply the FI1 Join Guard patch + guard staged in
`~/workspace/overnight-fi1-join-guard-dec25/` (report Catalog
`1FLHdI8FpJ3-W_C5XsnDiCi3iAKs5yoni`, patch 863 B SHA `45157890…`,
guard 2,858 B SHA `c075d5a5…`) to the isolated tree, run journey/build.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Lane A preview faces fi1-m1 (12 raw `**` hits) / fi1-m2 (10) / fi1-m3
(0) are journey-data faces not present in the isolated tree; FI1 bound
bodies here already rendered 0 literal `**` (M1/M2/M3/M4 all 0). The
shared renderer defect behind the class: `inline()` in
`webapp/lib/canonical.ts` matched bold as `\*\*([^*]+)\*\*`, so any
bold containing nested `*italic*` or code failed to match and its `**`
stayed literal on the face. Same pattern in `objectivesPlainText`
(`webapp/lib/objectives-coverage.ts`, search plain-text form).
Census at baseline with the OLD pattern (`inc93-logs/census-before.txt`):
**10 literal `**`** across bound bodies — CFI-M3-L01 (2), CFI-M3-L03
(2), CFI-M4-L01 (2), CFI-M4-L02 (2), HM_OPERATIONS-M4-L01 (2). Guard
script copied in first and run pre-patch
(`inc93-logs/join-guard-before.log`): FAIL on the renderer-pattern
assertion only, exit 1 — defect reproduced in-tree.

## 2. Cure — staged patch + guard applied verbatim

- `webapp/lib/canonical.ts` inline(): bold pattern `\*\*(.+?)\*\*`
  (lazy; adjacent bolds stay separate), with the staged comment.
- `webapp/lib/objectives-coverage.ts` objectivesPlainText(): same.
- New guard `webapp/scripts/join-guard-fi1-literal-check.mjs`
  (2,858 B, SHA `c075d5a5…`, byte-identical to staging): asserts
  renderer pattern present, synthetic nested cases, FI1 M1–M4
  literal `**` = 0, all 151 bound bodies literal `**` = 0.
- Journey pins J-join-guard (+5, none weakened) pin both patterns,
  guard presence, nested rendering, and the zero census.

Presentation only — no lesson/bank content bytes changed; objectives
words unchanged, emphasis now renders. Census after
(`inc93-logs/join-guard-after.log`): **literal `**` 10 → 0 estate-wide;
FI1 M1 0 / M2 0 / M3 0 / M4 0**. Lane A fi1-m1/m2 faces still owed
browser re-check on next changed preview — this cure reaches Lane A
only via the Row 1C lane merge.

## 3. Verification (logs in `inc93-logs/`)

| Check | Result |
|---|---|
| Join Guard | **9/9 PASS, exit 0** (pre-patch FAIL pattern-only, exit 1) |
| Journey battery | **727/0** (+5 J-join-guard; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc92 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 1024 MB) |
| ESLint changed files | exit 0, 0 problems |
| ESLint whole-estate | **completed**: 112 problems (17E/95W), log identical to Inc92 |
| Production build | **exit 0**, BOUNDARIES HOLD, 558/558 pages |
| Served smoke | **19/0** (alt port 3594) |
| Delivery leak probe | **NO LEAKS FOUND** (alt port 3595) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** (alt ports 3596–3598) |
| Prerender-warning probe | **17/0** (alt ports 3599–3600) |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  build, and HTTP-level served evidence only; Lane A fi1-m1/m2 served
  faces NOT TESTED — browser re-check owed on next changed preview).
  Slappy2 acceptance still owed Inc11–93.

Files changed (2 lib files + guard script + journey harness + this
report). `inc93-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc93 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): FI1 Join Guard applied — canonical inline() +
objectivesPlainText bold pattern now allows nested emphasis, literal
** 10→0 estate-wide, FI1 M1/M2/M3/M4 each 0, guard script landed,
journey 727/0, data unchanged; build exit 0 (558 pages), whole-ESLint
112 identical, served 19/0, leak NO LEAKS, gate ALL POSTURES,
prerender 17/0. Lane A fi1-m1/m2 browser re-check owed on next
changed preview (cure reaches Lane A only via Row 1C merge).
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–93."

## 5. Filed, not cured

Kids decorative SVGs (8, Kids fence), ERG-drill breadcrumb pair (ERG
fence), WellbeingW4Draft row + success legacy tab rows, Kids Corner
generic-div aria-labels (5) + breadcrumb separators (61 bare) + grid
required-children + Kids selected/correct state, arrow glyphs (648,
design call), ErgWalk right/wrong closer (ERG fence), kids-consent
email inputMode (1 site, Kids fence), site-map 48, lint remainder 21
(app+components; 112 at `eslint .` grain), red-token conflict
(#B3271E vs #C1272D), brand-image 404s, contrast: unchanged,
Eric/design/product scope. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9: policy/Eric-gated,
not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
