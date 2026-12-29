# Implementation Report 126 — Bad-email field association

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `c113355`
(Increment 125, journey 887/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (website construction, isolated,
local-only). Inc125 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–125 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of field-specific bad-email states
(`inc126-logs/census-before.txt`): exactly **2 forms** carry a
`bad-email` state naming the email field as the problem —
SprintWaitlistForm ("That email didn't look right") and
TabMapCapture ("That email didn't parse"), both on the one
launch-list capture rail — and neither associated the error
with the field: no error id, no `aria-invalid`, no
`aria-describedby`, so assistive tech met an alert with no
programmatic link to the input to fix. The standing correct
pattern already in-tree: the auth forms (forgot-password,
login, reset-password, DeleteAccount — 6 inputs) pair
`aria-invalid={error ? true : undefined}` with
`aria-describedby` to an id'd role="alert" error line
(Inc66). Generic store/server errors in the same two forms
are not field-specific and were not guessed into invalid
marking.

## 2. Cure — association only, words unchanged

- SprintWaitlistForm: bad-email line gained
  `id="sprint-email-error"`; email input gained conditional
  `aria-invalid` + `aria-describedby="sprint-email-error"`,
  present only in the bad-email state (no dangling reference
  otherwise, Inc60 discipline).
- TabMapCapture: same cure with `tab-map-email-error`.
- Visible words, classes, roles, form action/fields
  unchanged; no new copy, claim, or address. 2 source files
  + journey harness + this report.
- One prior journey pin asserting the estate
  aria-describedby census verbatim (J-hint-describedby.1,
  16) was updated to 18 — same signup assertions, stronger,
  none weakened.
- Journey pins J-bad-email-assoc (+5, none weakened).

Census after (`inc126-logs/census-after.txt`): field-specific
bad-email forms without association **2 → 0**.

## 3. Verification (logs in `inc126-logs/`)

| Check | Result |
|---|---|
| Journey battery | **892/0** (+5 J-bad-email-assoc; 1 prior census pin updated 16→18, none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc125 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 1 problem, pre-existing SprintWaitlistForm set-state-in-effect line 27 untouched; other changed files clean |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc125** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; bad-email
  state itself not driven in a browser).
  Slappy2 acceptance still owed Inc11–126.

Files changed (2 source files + journey harness + this
report). `inc126-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc126 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): bad-email field association — fresh census found
the 2 launch-list capture forms (Sprint waitlist, Tab Map) carried
a field-specific bad-email alert with no programmatic link to the
email input (no error id, aria-invalid, or aria-describedby),
while the auth forms already pair all three; both errors now
id-linked and both inputs conditionally aria-invalid/describedby
in the bad-email state only, visible words unchanged, no new
copy/claim/address; unassociated bad-email forms 2→0, journey
892/0, data unchanged; tsc exit 0, changed-file ESLint 1
pre-existing problem on an untouched line, whole-ESLint completed
112 log identical to Inc125, production build exit 0 558/558
(config restored byte-exact), served smoke 19/0, prerender 17/0;
delivery-leak + gate-posture probes NOT completed (fixed ports
3120/3121 occupied by other-lane servers) — owed on port-free
retry. Browser/device/screen-reader NOT TESTED; Slappy2
acceptance owed Inc11–126."

## 5. Filed, not cured

Bad-email remainder: signup generic error (focus-managed,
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
