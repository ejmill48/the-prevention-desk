# Implementation Report 75 — Non-table scroll wrappers named + keyboard-focusable (3 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `ec72961`
(Increment 74, journey 633/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-75.md` in Drive/Catalog
(exact-name search, 0 results), no Inc75 commit in tree — no collision.
Authorization: Eric Row 21 yes Dec 24, 2026 18:45 PST, Inc61+ scope.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Inc52 cured the 5 data-table scroll wrappers (named region +
tabIndex 0) and filed the non-table wrappers. Census
(`inc75-logs/census-before.txt`, baseline HEAD bytes): **10 scroll
wrappers estate-wide (app+components), 5 named+focusable, 5 bare —
3 non-table (lesson asset figure, assembly checkpoint overlay,
inspection scene plate) + 2 WordGames grids held apart since Inc52**.

## 2. Cure — region semantics only, visible copy unchanged

Each non-table wrapper gains `role="region"`, an aria-label reusing
existing copy (asset title / checkpoint overlay cue / inspection
scene room), and `tabIndex={0}`, matching the Inc52 pattern of record,
so keyboard users can scroll the wide content. Layout, handlers,
visible copy unchanged. WordGames grids untouched (interactive cells,
held apart). Journey J-scroll-regions pins added (+5).

Census after (`inc75-logs/census-after.txt`): **filed non-table
scroll wrappers without region/tabIndex 3 → 0; 8/10 named+focusable,
2 WordGames grids apart**.

## 3. Verification (logs in `inc75-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **638/0** (+5 J-scroll-regions pins; none weakened) |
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
| check-site-map | 48 problems, log identical to Inc74 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 — zero new**, problem keys identical to Inc74 |

- Build ran single-worker (`experimental.cpus: 1` applied
  temporarily and restored byte-exact, tracked config unchanged).
- Served/leak/gate/prerender probes ran from untracked copies in
  `inc75-logs/` differing from tracked scripts only in port
  literals (3202–3208); tracked scripts untouched.
- ESLint run in three chunks (app/components/lib) with capped heap.
- **No content bytes changed**: `git diff`/`status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–75.

Files changed (3 source files + journey harness + this report).
`inc75-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc75 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): non-table scroll wrappers named + keyboard-focusable,
filed bare wrappers 3→0 (8/10 estate-wide, WordGames grids apart),
journey 638/0, lint 21 zero-new, build 558 pages, data unchanged;
leak NO LEAKS + gate ALL POSTURES on alternate ports 3202–3208.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–75."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
breadcrumb ol/li, arrow glyphs, success legacy tab rows +
WellbeingW4Draft row, WordGames grid wrappers (2, interactive),
right/wrong closer + placed chips, SizeUp visited chip, resume
free-text expiry/end + legacy month values, resume combined
City-State + residence/reference purpose tokens, kids-consent email
inputMode (1 site, Kids fence), heading-order skips (13),
site-map 48, lint remainder 21, red-token conflict (#B3271E vs
#C1272D), brand-image 404s, contrast: unchanged, Eric/design/
product scope. Kids Corner move/root, F2/F3, seating/
bank-of-record, pricing, R-02, plate E1–E9: policy/Eric-gated,
not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
