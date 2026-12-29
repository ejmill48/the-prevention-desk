# Implementation Report 77 — SizeUp visited chip announces read state (1 site)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `c80b65d`
(Increment 76, journey 643/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-77.md` in Drive/Catalog
(exact-name search, 0 results), no Inc77 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc61+ scope), isolated tree, local-only.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Inc48 exposed visual-only selected state estate-wide and left exactly
one site filed: the SizeUp walk-around side chip, where `picked` class
+ a bare "✓" glyph mark a side already read. `aria-pressed` would
misstate visited as current/pressed (the chip navigates; it does not
toggle), so it was correctly withheld — but the read state itself was
announced only by the glyph, if at all. Census
(`inc77-logs/census-before.txt`, baseline HEAD bytes): **1 filed
visited chip, bare-check form present, sr-only read text absent**.

## 2. Cure — announced state, visible copy unchanged

The visited chip now renders the check as decorative
(`aria-hidden="true"`) plus `<span className="sr-only">(read)</span>`,
reusing the face's own wording ("all four sides have been read" /
"All four sides read"). Accessible name: side name + "(read)" once
visited, side name alone before — label-in-name preserved, no
`aria-pressed` added (visited ≠ current), handlers/layout/visible
copy unchanged. Journey J-sizeup-visited pins added (+5); the two
J-pressed-state pin texts updated to the cured state at same strength
(census counts unchanged: 65 buttons, exactly 1 without aria-pressed).

Census after (`inc77-logs/census-after.txt`): **filed SizeUp visited
chip without announced state 1 → 0**.

## 3. Verification (logs in `inc77-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **648/0** (+5 J-sizeup-visited pins; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 |
| Delivery leak probe | **NO LEAKS FOUND** |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** |
| check-site-map | 48 problems, log identical to Inc76 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 — zero new**, problem keys identical to Inc76 |

- Build ran single-worker (`experimental.cpus: 1` applied
  temporarily and restored byte-exact, tracked config unchanged).
- Served/leak/gate/prerender probes ran from untracked copies in
  `inc77-logs/` differing from tracked scripts only in port
  literals (3232–3238) and the webapp path segment; tracked
  scripts untouched.
- ESLint run in chunks with capped heap (components split after an
  OOM kill on the whole-directory run; split runs cover the same
  files, keys compared whole).
- **No content bytes changed**: `git diff`/`status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–77.

Files changed (1 source file + journey harness + this report).
`inc77-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc77 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): SizeUp visited chip announces read state
(sr-only '(read)', check decorative, no aria-pressed), filed chip
1→0, journey 648/0, lint 21 zero-new, build 558 pages, data
unchanged; leak NO LEAKS + gate ALL POSTURES on alternate ports
3232–3238. Browser/device/screen-reader NOT TESTED; Slappy2
acceptance owed Inc11–77."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
breadcrumb ol/li, arrow glyphs, success legacy tab rows +
WellbeingW4Draft row, word-search click-only cells + grid semantics,
right/wrong closer + placed chips, resume free-text expiry/end +
legacy month values, resume combined City-State +
residence/reference purpose tokens, kids-consent email inputMode
(1 site, Kids fence), heading-order skips (13), site-map 48, lint
remainder 21, red-token conflict (#B3271E vs #C1272D), brand-image
404s, contrast: unchanged, Eric/design/product scope. Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02, plate
E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
