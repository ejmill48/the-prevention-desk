# Implementation Report 76 — WordGames grid scroll wrappers named + keyboard-focusable (2 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `380afe2`
(Increment 75, journey 638/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-76.md` in Drive/Catalog
(exact-name search, 0 results), no Inc76 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc61+ scope), isolated tree, local-only.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Inc52 cured the 5 data-table scroll wrappers and Inc75 the 3 non-table
wrappers; the 2 WordGames grid wrappers were held apart both times
(interactive cells). Census (`inc76-logs/census-before.txt`, baseline
HEAD bytes): **10 scroll wrappers estate-wide (app+components),
8 named+focusable, 2 bare — both WordGames (crossword, word search)**.
Each grid table already carried an aria-label (`puzzle.title` /
"Word search grid"); the wrapper a keyboard user must scroll at narrow
widths was neither named nor focusable.

## 2. Cure — region semantics only, visible copy unchanged

Each WordGames wrapper gains `role="region"`, `tabIndex={0}`, and the
aria-label moved from its table to the wrapper (existing copy reused
verbatim, table left unnamed inside the named region — the Inc52
pattern, no duplicate announcement), so keyboard users can scroll the
wide grid. Layout, handlers, cell behavior, visible copy unchanged.
Word-search cell click-only interaction is unchanged and remains filed
(grid semantics, not this class). Journey J-wordgames-scroll pins
added (+5).

Census after (`inc76-logs/census-after.txt`): **filed WordGames bare
scroll wrappers 2 → 0; 10/10 estate-wide named+focusable — the
scroll-wrapper class is complete**.

## 3. Verification (logs in `inc76-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **643/0** (+5 J-wordgames-scroll pins; none weakened) |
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
| check-site-map | 48 problems, log identical to Inc75 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 — zero new**, problem keys identical to Inc75 |

- Build ran single-worker (`experimental.cpus: 1` applied
  temporarily and restored byte-exact, tracked config unchanged).
- Served/leak/gate/prerender probes ran from untracked copies in
  `inc76-logs/` differing from tracked scripts only in port
  literals (3222–3228); tracked scripts untouched.
- ESLint run in three chunks (app/components/lib) with capped heap.
- **No content bytes changed**: `git diff`/`status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–76.

Files changed (1 source file + journey harness + this report).
`inc76-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc76 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): WordGames grid scroll wrappers named +
keyboard-focusable, filed bare wrappers 2→0 (10/10 estate-wide,
scroll-wrapper class complete), journey 643/0, lint 21 zero-new,
build 558 pages, data unchanged; leak NO LEAKS + gate ALL POSTURES
on alternate ports 3222–3228. Browser/device/screen-reader NOT
TESTED; Slappy2 acceptance owed Inc11–76."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
breadcrumb ol/li, arrow glyphs, success legacy tab rows +
WellbeingW4Draft row, word-search click-only cells + grid semantics,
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
