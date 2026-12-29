# Implementation Report 101 — decimal number-input step cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `a28d2d7`
(Increment 100, journey 762/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-101.md` in Drive/Catalog
(exact-name search, 0 results), no Inc101 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc60+ scope); Inc100 §5 remainder
is design/Eric/Kids/ERG-gated, so the next class was censused fresh
from source, as Inc92/94/95/96/97/98/99/100 did. Local commit only — no
push, no merge, no deploy, no spend, no deletions, no permission
changes. Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED,
SME 0/152 tree grain (416 objectives / 12 lessons / 0 tree bodies —
three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — censused first

Static census (`inc101-logs/census-before.txt`) of `type="number"`
inputs across `app/`+`components/` `.tsx`:

- **5 number inputs total** — 3 decimal floor-area inputs in
  `components/Calculators.tsx` (occupant-load, extinguisher, sprinkler
  calculators; `inputMode="decimal"`, `min={0}`) and 2 integer inputs
  (signup birthYear, TheCall clock minutes; `inputMode="numeric"`).
- **None of the 5 carried a `step` attribute** (no `step=` anywhere
  in app/components). For the integer pair the default step of 1 is
  correct. For the decimal trio it is the defect: `inputMode="decimal"`
  invites a decimal floor area, but the default step base/min 0 with
  step 1 makes any non-integer value a stepMismatch under native
  constraint validation and steps the spinner by whole units only —
  the hint and the control disagree.
- Adjacent classes checked: img srcSet/sizes complete (13/13 img,
  all picture sources carry sizes); htmlFor targets 73/73 resolve;
  aria-controls/describedby/labelledby static targets 0 missing;
  aria-expanded buttons 9/9 carry aria-controls; dialogs 3/3 named
  with aria-modal; positive tabIndex 0; iframe titles 4/4; pages
  without metadata export 9 (client components — layout-wrapper +
  title copy call, filed not guessed).

## 2. Cure — step="any" on all 3 decimal sites

- 3 `step="any"` attributes added in `components/Calculators.tsx`,
  each directly after `inputMode="decimal"`, before `min={0}`.
- No id, label, value, handler, class, style, or copy bytes changed;
  calculation behavior unchanged (handlers already parse Number);
  native validation now accepts the decimal values the inputMode
  already invited. Integer inputs untouched.
- Journey pins J-decimal-step (+5, none weakened).

Census after (`inc101-logs/census-after.txt`): **decimal number
inputs without step="any" 3 → 0 (3/3).**

## 3. Verification (logs in `inc101-logs/`)

| Check | Result |
|---|---|
| Journey battery | **767/0** (+5 J-decimal-step; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc100 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc100** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — server boot failed EADDRINUSE on fixed port 3120 (other-lane next-server already listening; not killed) — owed on port-free retry |
| Gate posture probe | **NOT completed** — server boot failed on fixed port 3121 (same other-lane occupancy) — owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  build, and HTTP-probe evidence only). Slappy2 acceptance still
  owed Inc11–101.

Files changed (1 source file + journey harness + this report).
`inc101-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc101 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): decimal number-input step cured — all 3 decimal
floor-area inputs in Calculators gain step=any, without-step 3→0,
integer inputs unchanged, journey 767/0, data unchanged; tsc exit 0,
changed-file ESLint exit 0, whole-ESLint completed 112 identical to
Inc100, production build exit 0 558/558 (config restored byte-exact),
served smoke 19/0, prerender 17/0; delivery-leak + gate-posture
probes NOT completed (fixed ports 3120/3121 occupied by other-lane
servers) — owed on port-free retry. Browser/device/screen-reader
NOT TESTED; Slappy2 acceptance owed Inc11–101."

## 5. Filed, not cured

Delivery-leak + gate-posture probe retry (ports 3120/3121 free),
9 pages without metadata export (forgot-password, lab/studio,
profile + 6 profile children — client components, layout-wrapper +
title copy call), new-tab announcement copy on the 14
non-SocialFollow anchors (visible/aria copy call, not guessed),
external same-tab link rel (no rel needed same-tab), autoCorrect on
prose/search inputs, enterKeyHint on non-search inputs (form-flow
call), iframe sandbox/referrerPolicy (behavior/security call),
fetchPriority on eager hero images (LCP call), img loading
remainder: Kids 6 (Kids fence) + InspectionGame/KnotGame/TicScene
scene plates and ProfilePhoto avatar (position-dependent),
absent-page fragment links + `/profile#ask-the-desk` (Inc94 §5),
Kids decorative SVGs (8), ERG-drill breadcrumb pair (ERG fence),
WellbeingW4Draft row + success legacy tab rows (correctly
unchanged, Inc53), Kids Corner generic-div aria-labels (5) +
breadcrumb separators (61 bare) + grid required-children + Kids
selected/correct state, arrow glyphs (648, design call), ErgWalk
right/wrong closer (ERG fence), kids-consent email inputMode
(1 site, Kids fence), site-map 48, lint remainder 21
(app+components; 112 at `eslint .` grain), red-token conflict
(#B3271E vs #C1272D), brand-image 404s, img width/height missing
on 24 (intrinsic heights not measurable in isolated copy — brand
files absent; not guessed), hero/popup video autoplay-without-muted
(behavior/design call, not changed), contrast: unchanged,
Eric/design/product scope. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9: policy/
Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
