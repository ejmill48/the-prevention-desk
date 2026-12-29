# Implementation Report 80 — Word-search cells keyboard-operable (1 grid)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `7c72f5e`
(Increment 79, journey 658/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-80.md` in Drive/Catalog
(exact-name search, 0 results), no Inc80 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc61+ scope), isolated tree, local-only.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Filed class since Inc76: word-search click-only cells + grid semantics.
Census (`inc80-logs/census-before.txt`, baseline HEAD bytes): every
letter cell was a bare `<td onClick>` — no keyboard path, no accessible
name beyond the letter, selected (`sel`) and found (`found`) state by
CSS class only; the struck word list likewise class-only. **1 filed
grid** (all cells), 0 keyboard-operable.

## 2. Cure — real buttons, announced state, visible copy unchanged

Each cell now contains a real `<button type="button" class="ws-cell">`
(new `.ws-cell` rule: fills the cell, transparent, inherits font/colour,
no border/padding — presentation preserved) carrying the same click
handler. Accessible name: "Row N, column M, letter X", plus ", in a
found word" once found; `aria-pressed` marks the selected first
endpoint. Struck words in the word list append sr-only "(found)".
Visible copy, handlers, game logic, and server check unchanged;
endpoint-pick semantics identical for mouse and keyboard (Tab + Enter/
Space). Journey J-wordsearch-cells pins added (+5); J-button-type census
pins updated at same strength for the one new source button
(762→763 total, 736→737 type=button, 0 typeless, 26 submit unchanged).

Census after (`inc80-logs/census-after.txt`): **filed click-only grid
1 → 0**.

## 3. Verification (logs in `inc80-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **663/0** (+5 J-wordsearch-cells pins; none weakened) |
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
| check-site-map | 48 problems, log identical to Inc79 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint | changed files 0 problems; whole-estate chunked run OOM-killed under parallel-lane memory pressure — standing 21 carried, **whole-estate re-verification NOT completed this increment** |

- Build ran single-worker (`experimental.cpus: 1` applied
  temporarily and restored byte-exact, tracked config unchanged,
  SHA-256 verified both sides).
- Served/leak/gate/prerender probes ran from untracked copies in
  `inc80-logs/` differing from tracked/Inc79 scripts only in port
  literals (3272/3273/3281–3283/3287–3288). Tracked scripts
  untouched.
- **No content bytes changed**: `git diff`/`status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–80.

Files changed (2 source files + journey harness + this report).
`inc80-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc80 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): word-search cells are real buttons named by
row/column/letter with pressed + found state, filed click-only grid
1→0, journey 663/0, build 558 pages, data unchanged; leak NO LEAKS +
gate ALL POSTURES; whole-estate ESLint re-run OOM-killed (changed
files clean, standing 21 carried). Browser/device/screen-reader NOT
TESTED; Slappy2 acceptance owed Inc11–80."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
arrow glyphs, success legacy tab rows + WellbeingW4Draft row,
ErgWalk right/wrong closer (ERG fence), resume free-text expiry/end
+ legacy month values, resume combined City-State +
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
