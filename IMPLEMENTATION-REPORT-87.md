# Implementation Report 87 — Heading-order lab remainder (3 faces, 10 sites)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `1656ae6`
(Increment 86, journey 692/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-87.md` in Drive/Catalog
(exact-name search, 0 results), no Inc87 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc60+ scope).
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Owed re-verification — cleared

Memory freed during the increment (~560 MB at start, ~900 MB by the
lint/build attempts, >2 GB after). Both items owed since Inc81 were
attempted heap-capped and completed:

- Whole-estate ESLint (`eslint .`, 640 MB cap): completed, exit 1 by
  design — **112 problems (17 errors, 95 warnings)**, of which
  app+components = **21, exactly the standing count, unchanged**;
  scripts = 91 warnings. **Zero problems in any changed file.**
- Production build (`npm run build`, 640 MB cap): **exit 0** —
  ingestion boundary BOUNDARIES HOLD, compiled successfully,
  **558/558 static pages generated**.
- Served/leak/gate/prerender probes ran on the fresh build (below).

## 2. Audit — reproduced first

Filed class since Inc43, remainder 3 lab faces after Inc86.
Re-census at baseline (`inc87-logs/census-before.txt`): each lab page
renders an h1 and no h2; its sole-usage stateful component then
opens at h3 — casebook home/case views (h3 + two h4 lists),
fix-the-work gate/chain views (h3 + two autopsy h4s), right-hospital
readout/patient views (h3; the reveal h3 correctly nests under the
patient heading once promoted). All provable from source.

## 3. Cure

Promoted 10 sites, copy verbatim, inline margin styles retained:
6 h3→h2 with the Inc86 `sub-heading` class (casebook home + case
views, fix-the-work gate + chain views, right-hospital readout +
patient views);
4 h4→h3 with new class `minor-heading` (casebook Cases/Filed pages,
fix-the-work autopsy blocks). New CSS `section h3.minor-heading`
replicates the bare h4 presentation (display face, 1em, weight 700,
UA 1.33em margins; inline margins still win) — Inc43
presentation-preserving rule. Right-hospital reveal heading stays
h3, now correctly nested under the patient h2 (no over-promotion).
Journey J-heading-lab pins added (+5); the Inc43 J-heading-order.4
remainder pin updated at same strength (lab faces now promoted).

Census after (`inc87-logs/census-after.txt`): **filed lab
h1→h3/h4 skips 10 sites → 0; heading-order remainder 3 → 0 faces**
— the Inc43 filed class is exhausted at source grain. Kids Corner
heading items remain fenced/filed separately (below).

## 4. Verification (logs in `inc87-logs/`)

| Check | Result |
|---|---|
| Journey battery | **697/0** (+5 J-heading-lab; J-heading-order.4 updated same strength; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc86 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped) |
| ESLint changed files | **exit 0, 0 problems** |
| ESLint whole-estate | **completed**: 112 problems; app+components 21 = standing, unchanged; 0 in changed files |
| Production build | **exit 0**, BOUNDARIES HOLD, 558/558 pages |
| Served smoke | **19/0** |
| Delivery leak probe | **NO LEAKS FOUND** |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** |
| Prerender-warning probe | **17/0** |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (standing manifest pin `9943d190…a32426d` carried,
  not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  and HTTP-level served evidence only; computed-style proof of the
  classes awaits a browser probe). Slappy2 acceptance still owed
  Inc11–87. Build/whole-ESLint re-verification debt is now cleared;
  it re-accrues only if later increments change code without a
  fresh build.

Files changed (3 components + globals.css + journey harness + this
report). `inc87-logs/` untracked, as prior increments.

## 5. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc87 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): heading-order lab remainder — casebook/
fix-the-work/right-hospital titles promoted presentation-preserved,
skips 10 sites→0, heading remainder 3→0 faces, journey 697/0, data
unchanged; build exit 0 (558 pages), whole-ESLint completed
(app+components 21 standing unchanged, 0 in changed files), served
19/0, leak NO LEAKS, gate ALL POSTURES, prerender 17/0.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–87."

## 6. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
arrow glyphs (648, design call), success legacy tab rows +
WellbeingW4Draft row, ErgWalk right/wrong closer (ERG fence),
resume legacy month values, resume combined City-State +
residence/reference purpose tokens, kids-consent email inputMode
(1 site, Kids fence), site-map 48, lint remainder 21
(app+components; +91 script warnings at `eslint .` grain),
red-token conflict (#B3271E vs #C1272D), brand-image 404s,
contrast: unchanged, Eric/design/product scope.
Kids Corner move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 7. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
