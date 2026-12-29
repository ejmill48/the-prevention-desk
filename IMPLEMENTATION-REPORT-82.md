# Implementation Report 82 — Resume free-text expiry/end input hints

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `d005052`
(Increment 81, journey 668/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-82.md` in Drive/Catalog
(exact-name search, 0 results), no Inc82 commit in tree — no collision.
Authorization: Eric Row 21 yes, Inc61+ scope.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Owed re-verification first (Inc81 build/tsc/whole-ESLint)

Memory at attempt: ~680–750 MB available of 8 GB under parallel-lane
pressure. Attempts this increment, all disclosed:

- tsc --noEmit (`NODE_OPTIONS=--max-old-space-size=384`):
  **OOM-killed, exit 137** — NOT completed.
- ESLint whole-estate chunked (lib/components/scripts,
  `--max-old-space-size=256`): **OOM-killed, exit 137 each** —
  NOT re-verified; standing 21 carried.
- Production build: **NOT attempted** — available memory below the
  level at which Inc81's two single-worker attempts were killed;
  attempting would repeat a known kill. Owed when memory frees,
  with tsc and whole-ESLint.
- ESLint changed file (`app/profile/resume/page.tsx`,
  `--max-old-space-size=256`): **exit 0, 0 problems**.

## 2. Audit — reproduced first

Filed class since Inc60: resume free-text expiry/end + legacy month
values. Re-census at baseline (`inc82-logs/census-before.txt`): the
certification Expiry field is free text (placeholder only, no input
hints) because it must accept "does not expire"; the experience End
field is free text with no placeholder and no hints because it must
accept "present". Start is already `type="month"`. Converting
expiry/end to `type="month"` would break the non-date values the
labels promise, so that is explicitly not done; legacy month values
stay filed.

## 3. Cure — input hints only, values preserved

Both fields gain `autoCapitalize: "none"` and `spellCheck: false`
through the existing `inputRow` opts (no new plumbing); End gains
placeholder `2028-03 — or "present"` matching the Expiry pattern.
Copy, labels, handlers, stored values unchanged. Journey
J-resume-date-hints pins added (+4).

Census after (`inc82-logs/census-after.txt`): **filed free-text
expiry/end fields without input hints 2 → 0**; legacy month values
and combined City-State + residence/reference purpose tokens remain
filed.

## 4. Verification (logs in `inc82-logs/`)

| Check | Result |
|---|---|
| Journey battery | **672/0** (+4 J-resume-date-hints pins; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc81 (exit 1 by design) |
| ESLint changed file | 0 problems (256 MB cap) |
| Production build | **NOT attempted** — memory gate, see §1; owed |
| tsc --noEmit | **NOT completed** — OOM-killed exit 137; owed |
| ESLint whole-estate | **NOT re-verified** — chunked OOM exit 137; standing 21 carried; owed |
| Served smoke / leak / gate / prerender probes | **NOT run** — no fresh build to serve |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source and
  harness evidence only). Slappy2 acceptance still owed Inc11–82.
  Build/tsc/whole-ESLint re-verification owed when memory frees.

Files changed (1 source file + journey harness + this report).
`inc82-logs/` untracked, as prior increments.

## 5. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc82 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): resume free-text expiry/end input hints —
autoCapitalize/spellCheck + End placeholder, does-not-expire/present
preserved, filed sites 2→0, journey 672/0, data unchanged;
build NOT attempted (memory gate), tsc/whole-ESLint OOM-killed
again, NOT re-verified, owed. Browser/device/screen-reader NOT
TESTED; Slappy2 acceptance owed Inc11–82."

## 6. Filed, not cured

Heading-order remainder (11 faces), Kids Corner generic-div
aria-labels (5) + breadcrumb separators (61 bare) + grid
required-children + Kids selected/correct state, arrow glyphs
(648, design call), success legacy tab rows + WellbeingW4Draft row,
ErgWalk right/wrong closer (ERG fence), resume legacy month values,
resume combined City-State + residence/reference purpose tokens,
kids-consent email inputMode (1 site, Kids fence), site-map 48,
lint remainder 21, red-token conflict (#B3271E vs #C1272D),
brand-image 404s, contrast: unchanged, Eric/design/product scope.
Kids Corner move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 7. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
