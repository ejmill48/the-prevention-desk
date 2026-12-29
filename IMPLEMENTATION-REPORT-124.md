# Implementation Report 124 — Bare checklist ballot-box glyph cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `03bfbd9`
(Increment 123, journey 877/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ scope, isolated tree,
local-only). Inc123 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–123 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of the print-checklist ballot-box glyph
(`inc124-logs/census-before.txt`): exactly **25 in-scope glyphs**
on 20 lines across 6 files stood bare in JSX text — FI1 tab-map
(1), FF1 kit test-day/skills lists (10), FI2 kit exam-room list
(6), resume before-you-submit card (5), miss-journal card (1),
SkillSheetCard step line (2). Assistive tech announces the glyph
("ballot box") before every checklist item, on top of the list
semantics already present. Standing correct pattern already
in-tree: the 3 Kids Corner checklist glyphs already ride
`<span aria-hidden="true">☐</span>` (Kids fence, untouched).

## 2. Cure — glyph aria-hidden, words unchanged

- All 25 glyphs wrapped `<span aria-hidden="true">☐</span>`
  (standing Kids checklist pattern); visible glyph and every
  visible word unchanged, no new copy, claim, or address —
  kit exam-room wording itself untouched, presentation only.
  6 source files + journey harness + this report.
- Journey pins J-checklist-glyph (+5, none weakened).

Census after (`inc124-logs/census-after.txt`): bare in-scope
checklist glyphs **25 → 0**.

## 3. Verification (logs in `inc124-logs/`)

| Check | Result |
|---|---|
| Journey battery | **882/0** (+5 J-checklist-glyph; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc123 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (7 files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc123** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only).
  Slappy2 acceptance still owed Inc11–124.

Files changed (6 source files + journey harness + this
report). `inc124-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc124 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): bare checklist ballot-box glyph cured — fresh
census found 25 in-scope ☐ glyphs (FI1 tab-map, FF1/FI2 kits,
resume card, miss-journal card, SkillSheetCard) announced before
every checklist item, while the 3 Kids checklist glyphs already
hide the glyph aria-hidden; all 25 now aria-hidden, visible words
unchanged, no new copy/claim/address; bare checklist glyphs 25→0,
journey 882/0, data unchanged; tsc exit 0, changed-file ESLint
exit 0, whole-ESLint completed 112 log identical to Inc123,
production build exit 0 558/558 (config restored byte-exact),
served smoke 19/0, prerender 17/0; delivery-leak + gate-posture
probes NOT completed (fixed ports 3120/3121 occupied by other-lane
servers) — owed on port-free retry. Browser/device/screen-reader
NOT TESTED; Slappy2 acceptance owed Inc11–124."

## 5. Filed, not cured

Checklist-glyph remainder: none in census (Kids checklist glyphs already aria-hidden, fence untouched), Locked-reason remainder: ErgDrill locked Timed reason title-only
(ERG fence), StudioClient archetype note title-only (note text is
its own surface call), BottleGame token title, Summary-mark
remainder: quantity plus-N summary excluded (plus carries count),
Success legacy redirect-source tab rows + W4 draft filed unchanged
(Inc53 pin, rechecked Inc122), Clipboard remainder: failure
announcement copy (button truthfully stays "Share this board" on
failure; a spoken failure line is its own copy call, not guessed),
Visual-bar remainder: none in census (progressbar sites correct,
Kids topbars fenced), calc-out computed-result announcement
(save button inside the region — own surface call), form-result
remainder: AskTheDesk note (Talk to Dispatch dark fence),
non-form-class result lines (interview/path/CompPersonas plain
`msg`, MiniSim/FieldModeDrills cite-class errors, AccuracyProof
line, InspectionGame citeMsg, OccupancyWorked feed, TheCall done
line — each its own surface call, not guessed), error-boundary
announcement/focus (error.tsx + global-error.tsx replace content
with no live region or focus move — replacement-face focus
management is its own call), modal remainder: non-modal dialogs
(DispatchChatBox, HoverTutor, aria-modal="false") intentionally
not Tab-trapped; inert background for the film modal (not
guessed), Loading-fallback remainder: ERG-drill fallback (ERG
fence), junior-fire-academy Loading… fallback (Kids fence),
homepage QOTD descriptive fallback, fallback={null} sites,
per-second live-region remainder: none found in census, Kids
prerender heading skips (4, Kids fence), practice-text italic/code
markdown (not guessed), excluded share-card remainder (14),
Kids form-control name (1, Kids fence), controls without id,
Kids OpenGraph/Twitter (26 bare sites each, Kids fence), ERG same
four (2 bare sites each, ERG fence), layout OpenGraph url,
viewport themeColor export (chrome-color/design call), CSS-class
scroll regions (`.tutor-log` dark fence; `.fc-face`; `.cert-menu`/
`.certbar`; `.ob-rubric-wrap`/`.ob-deck` dead CSS), form
accessible names (27 forms unnamed), visible table captions,
9 pages without metadata export, new-tab announcement copy on the
14 non-SocialFollow anchors, external same-tab link rel,
autoCorrect on prose/search inputs, enterKeyHint on non-search
inputs, FlowMediaPlayer captions track without `default`, iframe
sandbox/referrerPolicy (behavior/security call), fetchPriority on
eager hero images, img loading remainder: Kids 6 + scene plates /
ProfilePhoto avatar, absent-page fragment links +
`/profile#ask-the-desk` (Inc94 §5), Kids decorative SVGs (8),
ERG-drill breadcrumb pair (ERG fence), WellbeingW4Draft row +
success legacy tab rows, Kids Corner generic-div aria-labels (5) +
breadcrumb separators (61 bare) + grid required-children + Kids
selected/correct state, arrow glyphs (648, design call), ErgWalk
right/wrong closer (ERG fence), kids-consent email inputMode
(1 site, Kids fence), site-map 48, lint remainder 21
(app+components; 112 at `eslint .` grain), red-token conflict
(#B3271E vs #C1272D), brand-image 404s, img width/height missing
on 24 (not guessed), hero/popup video autoplay-without-muted
(behavior/design call), DeleteAccount autoFocus (1 site),
div onClick surfaces (FlashcardsPlayer card, InspectionGame zoom,
HoverTutor scrim, Kids coloring stage), contrast: unchanged,
Eric/design/product scope. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
