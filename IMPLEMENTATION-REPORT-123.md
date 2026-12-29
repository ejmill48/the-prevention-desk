# Implementation Report 123 — Locked-reason title-only cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `3706417`
(Increment 122, journey 872/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ scope, isolated tree,
local-only). Inc122 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–122 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of locked-mode unlock reasons carried only in a
`title` tooltip (`inc123-logs/census-before.txt`): exactly
**4 sites** estate-wide put the unlock rule in `title=` on a
disabled Timed-mode button — LabLabeling, LabSequencer,
PhotoIdDeck, and ErgDrill (ERG fence, excluded). A disabled
button is not focusable, so the tooltip never reaches keyboard,
touch, or assistive-tech users; the visible face said only
"Timed 🔒" and the reason why it was locked (and how to unlock
it) existed nowhere else on the surface — the adjacent record
lines report best runs, not the unlock rule, and PhotoIdDeck's
visible blurb describes the current mode only. Standing correct
pattern already in-tree: sr-only state words inside buttons
(GateCircuit/LabLabeling/LabSequencer closer answers, SizeUp
"(read)").

## 2. Cure — reason in the button name, words unchanged

- All 3 in-scope locked Timed buttons gained the same reason
  text as an sr-only span inside the button, so it is part of
  the accessible name; the `title` tooltip and every visible
  word/glyph are unchanged, no new copy, claim, or address
  (the reason sentences are the existing tooltip sentences,
  verbatim). 3 source files + journey harness + this report.
- Journey pins J-locked-reason (+5, none weakened).

Census after (`inc123-logs/census-after.txt`): in-scope
locked-reason title-only **3 → 0**; ErgDrill remains
ERG-fenced unchanged.

## 3. Verification (logs in `inc123-logs/`)

| Check | Result |
|---|---|
| Journey battery | **877/0** (+5 J-locked-reason; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc122 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 2 problems, both pre-existing in PhotoIdDeck untouched lines (set-state-in-effect line 159, exhaustive-deps line 198); LabLabeling/LabSequencer/harness clean |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc122** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NO LEAKS FOUND** (ports 3120/3121 freed during the build window; probe booted and scanned 168 served responses — clears the probe owed since Inc112) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** (boots A/B/C; clears the probe owed since Inc112) |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only).
  Slappy2 acceptance still owed Inc11–123.

Files changed (3 source files + journey harness + this
report). `inc123-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc123 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): locked-reason title-only cured — fresh census found
3 in-scope locked Timed-mode buttons (LabLabeling, LabSequencer,
PhotoIdDeck) whose unlock rule existed only in a title tooltip on a
disabled, unfocusable button, unreachable by keyboard/touch/AT; the
same reason sentences now ride sr-only inside the button name,
visible words and tooltips unchanged, no new copy/claim/address;
locked-reason title-only 3→0 (ErgDrill ERG-fenced), journey 877/0,
data unchanged; tsc exit 0, changed-file ESLint 2 pre-existing
PhotoIdDeck problems on untouched lines, whole-ESLint completed 112
log identical to Inc122, production build exit 0 558/558 (config
restored byte-exact), served smoke 19/0, prerender 17/0, delivery-leak
NO LEAKS and gate-posture ALL POSTURES — both probes cleared after
being owed since Inc112. Browser/device/screen-reader NOT TESTED;
Slappy2 acceptance owed Inc11–123."

## 5. Filed, not cured

Locked-reason remainder: ErgDrill locked Timed reason title-only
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
