# Implementation Report 127 — Glyph-only reorder button names

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `c7ad796`
(Increment 126, journey 892/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ scope, isolated
local-only). Inc126 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–126 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of glyph-only buttons (`inc127-logs/census-before.txt`):
exactly **6 glyph-only button sites** estate-wide in app/components
— QuizEngine ordering ↑/↓, OccupancyWorked ranking ↑/↓, and the
PassMoment/SignInFilmPopup × close buttons. Four already carry an
aria-label naming the action (QuizEngine: `Move "<option>" up/down`,
the standing reorder pattern; both × buttons: Dismiss/Close). The
**2 OccupancyWorked ranking buttons carried no aria-label at all** —
repeated once per logged finding, so assistive tech met a column of
identical "↑" / "↓" buttons with no finding named and no position
stated, on the prioritize-the-log step where order is the whole task.

## 2. Cure — names only, visible glyphs unchanged

- OccupancyWorked ranking map now carries the index; the up button
  gained `aria-label=Move "<finding>" up — currently N of M`, the
  down button the same with "down" — the QuizEngine reorder-name
  pattern plus the current position the ranking step is about.
- Visible glyphs, classes, handlers, and move behavior unchanged;
  end-of-list buttons remain enabled no-ops as before (see §5);
  no new visible copy, claim, or address. 1 source file + journey
  harness + this report.
- Journey pins J-reorder-glyph (+5, none weakened).

Census after (`inc127-logs/census-after.txt`): glyph-only buttons
without an aria-label **2 → 0** (6/6 named).

## 3. Verification (logs in `inc127-logs/`)

| Check | Result |
|---|---|
| Journey battery | **897/0** (+5 J-reorder-glyph, none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc126 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (2 files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc126** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; the ranking step
  itself not driven in a browser).
  Slappy2 acceptance still owed Inc11–127.

Files changed (1 source file + journey harness + this
report). `inc127-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc127 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): glyph-only reorder button names — fresh census
found 6 glyph-only button sites estate-wide, 4 already aria-labeled
(QuizEngine ordering Move up/down, both × close buttons), while the
2 OccupancyWorked ranking ↑/↓ buttons repeated per finding carried
no name at all; both now aria-label Move \"<finding>\" up/down with
current position N of M, visible glyphs and behavior unchanged, no
new copy/claim/address; unnamed glyph-only buttons 2→0, journey
897/0, data unchanged; tsc exit 0, changed-file ESLint exit 0,
whole-ESLint completed 112 log identical to Inc126, production
build exit 0 558/558 (config restored byte-exact), served smoke
19/0, prerender 17/0; delivery-leak + gate-posture probes NOT
completed (fixed ports 3120/3121 occupied by other-lane servers) —
owed on port-free retry. Browser/device/screen-reader NOT TESTED;
Slappy2 acceptance owed Inc11–127."

## 5. Filed, not cured

Reorder-glyph remainder: end-of-list move buttons remain enabled no-ops (disabling the focused button at the end drops focus; QuizEngine disables its ends — parity is its own surface call, not guessed), spoken move-confirmation live region (the name now carries position; an announcement line is its own copy call), Kids drive emoji buttons aria-labeled (Kids fence), two-char −10/+10 and close × buttons already aria-labeled. Bad-email remainder: signup generic error (focus-managed,
field not guessed), other msg.ok save/server errors (not
field-specific, not guessed), Twitter-descriptor remainder: Kids 26 + ERG 2 Twitter images in
string form (Kids/ERG fences), og-image.png asset itself absent
from public/ (brand-image 404s, filed), OpenGraph locale
(og:locale defaults en_US — explicit locale is its own call),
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
