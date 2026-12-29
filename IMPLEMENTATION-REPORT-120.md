# Implementation Report 120 — Visual-bar duplicate cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `67c5cc0`
(Increment 119, journey 857/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ execution in the isolated
tree, local-only). Inc119 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–119 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of visual value bars (`inc120-logs/census-before.txt`):
the estate's width-fill bars split cleanly. Standing correct
patterns already in-tree: QuizEngine `timerbar` aria-hidden (its
value is the adjacent "Question n of m · k answered" text),
StudyPlanChecklist and InspectionGame `role="progressbar"` with
value text (no adjacent duplicate), LoadingDoor skeleton
aria-hidden parent. Against those patterns, **4 in-scope visual
bars carried neither semantics nor aria-hidden**, each duplicating
a value already printed as adjacent text, so assistive tech met
an unnamed generic box beside the number it already had:

- 3 domain tracks (MiniSim, ReadoutBars, SampleReport), each
  beside its `domain-pct` "correct/total · pct%" text;
- the BottleGame air gauge, beside its scale labels
  (Empty / Reserve third / Working air / full psi) and the
  `bstatus` line printing current psi.

Excluded: the 2 progressbar sites and timerbar/skeleton (already
correct), Readout ring (role="img" labelled), CrewCalculator range
(labelled, valuetext), Kids topbars/crayon bar (Kids fence /
group label).

Adjacent censuses checked clean/filed: role="img" 24 all
labelled, password autocomplete 7/7 correct
(current/new), form names 27 unnamed (naming needs copy —
filed), error boundaries (filed §5), calc-out result regions
(save button inside — own surface call, filed).

## 2. Cure — duplicate bars decorative-hidden, words unchanged

- The 3 domain tracks and the bottle gauge gained
  `aria-hidden="true"` (the QuizEngine timerbar pattern for a
  visual duplicate of adjacent text). Nothing else changed —
  diff is 4 attribute additions, visible words unchanged, no
  new copy, claim, or address. 4 source files + journey harness
  + this report.
- Journey pins J-visual-bar-duplicate (+5, none weakened).

Census after (`inc120-logs/census-after.txt`): in-scope bare
visual bars **4 → 0**.

## 3. Verification (logs in `inc120-logs/`)

| Check | Result |
|---|---|
| Journey battery | **862/0** (+5 J-visual-bar-duplicate; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc119 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (5 files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc119** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only). Slappy2
  acceptance still owed Inc11–120.

Files changed (4 source files + journey harness + this
report). `inc120-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc120 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): visual-bar duplicate cured — fresh census found
4 in-scope visual value bars with neither semantics nor
aria-hidden (3 domain tracks beside their pct text, BottleGame air
gauge beside scale + psi status), so assistive tech met an unnamed
generic box beside the number it already had; all 4 are now
aria-hidden (standing QuizEngine timerbar pattern), visible words
unchanged, no new copy/claim/address; bare visual bars 4→0,
journey 862/0, data unchanged; tsc exit 0, changed-file ESLint
exit 0, whole-ESLint completed 112 log identical to Inc119,
production build exit 0 558/558 (config restored byte-exact),
served smoke 19/0, prerender 17/0; delivery-leak + gate-posture
probes NOT completed (fixed ports 3120/3121 occupied by other-lane
servers) — owed on port-free retry. Browser/device/screen-reader
NOT TESTED; Slappy2 acceptance owed Inc11–120."

## 5. Filed, not cured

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
