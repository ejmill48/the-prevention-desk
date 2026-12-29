# Implementation Report 88 — Legacy month-value visibility (12 fields, 4 helpers)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `add054d`
(Increment 87, journey 697/0, build cleared) verified first-hand
before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-88.md` in Drive/Catalog
(exact-name search, 0 results), no Inc88 commit in tree — no collision.
Authorization: Eric Row 21 yes Dec 24, 2026 18:45 PST, Inc60+ scope.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Filed class since Inc57: a legacy stored value outside strict
YYYY-MM in a cured `type="month"` field renders blank in the native
control while remaining in state; any migration/normalization is a
data call, not guessed. Re-census at baseline
(`inc88-logs/census-before.txt`): **12 month fields** across four
profile helpers (background-packet 5, run-room 3, practice-application
3, resume 1), **0** of them surfacing a legacy value — the member sees
a blank picker with no sign a saved value exists.

## 2. Cure — visibility only, no migration

New shared component `webapp/components/LegacyMonthNote.tsx`:
`isLegacyMonthValue` is true only for a non-empty value failing
`/^\d{4}-(0[1-9]|1[0-2])$/`; the note renders nothing otherwise.
When legacy, it prints the saved value verbatim, explains the month
picker shows blank, and states the value stays saved as-is until the
member picks a month. Each of the four helpers renders it after the
label when `opts.type === "month"`; new `.field-note` CSS rule.
No handler, stored value, copy, or behavior changed; nothing is
migrated, normalized, or deleted — the Inc57 data-call fence holds.
Journey J-legacy-month pins added (+5).

Census after (`inc88-logs/census-after.txt`): **month fields without
legacy-value visibility 12 → 0** (4/4 helpers wired).

## 3. Verification (logs in `inc88-logs/`)

| Check | Result |
|---|---|
| Journey battery | **702/0** (+5 J-legacy-month; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc87 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped) |
| ESLint changed files | exit 0; 2 pre-existing warnings in run-room-client (lines 161/173, untouched), 0 new |
| ESLint whole-estate | **completed**: 112 problems (17E/95W), identical count to Inc87; 0 in new component |
| Production build | **exit 0**, BOUNDARIES HOLD, 558/558 pages |
| Served smoke | **19/0** |
| Delivery leak probe | **NO LEAKS FOUND** (alt port 3188; 3120 held by parallel lane) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** (alt ports 3189–3191) |
| Prerender-warning probe | **17/0** |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  build, and HTTP-level served evidence only; native month-picker
  rendering of a legacy value NOT TESTED on device). Slappy2
  acceptance still owed Inc11–88.

Files changed (4 profile helpers + new component + globals.css +
journey harness + this report). `inc88-logs/` untracked, as prior
increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc88 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): legacy month-value visibility — 12 month fields /
4 helpers now print a saved non-YYYY-MM value with blank-picker
explanation, no migration, filed sites 12→0, journey 702/0, data
unchanged; build exit 0 (558 pages), whole-ESLint 112 identical,
served 19/0, leak NO LEAKS, gate ALL POSTURES, prerender 17/0.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–88."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
arrow glyphs (648, design call), success legacy tab rows +
WellbeingW4Draft row, ErgWalk right/wrong closer (ERG fence),
resume combined City-State + residence/reference purpose tokens,
kids-consent email inputMode (1 site, Kids fence), site-map 48,
lint remainder 21 (app+components; 112 at `eslint .` grain),
red-token conflict (#B3271E vs #C1272D), brand-image 404s,
contrast: unchanged, Eric/design/product scope.
Kids Corner move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
