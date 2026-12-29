# Implementation Report 119 — Form result announcement cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `27adb5e`
(Increment 118, journey 852/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ execution in the isolated
tree, local-only). Inc118 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–118 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of form result lines (`inc119-logs/census-before.txt`):
the estate's `form-ok`/`form-error` result paragraphs — the lines
that appear after a save/submit/load action to tell the member
whether it worked — split cleanly. Standing correct pattern
already in-tree: SprintWaitlistForm (`form-ok` role="status",
`form-error` role="alert"), CollectionDetailClient /
CollectionsClient / LibraryClient / SprintWaitlistButton
(`form-error` role="alert"), ResendConfirmation success note
role="status". Against that pattern, **16 in-scope result lines
carried no live-region role at all**, so a screen-reader user who
saved, submitted, or hit a load failure heard nothing while the
result sat on screen:

- 10 conditional ok/error lines (profile save, DataExport,
  MemberDates, ProfessionalRecord ×5, ResumeVault, ProfilePhoto)
  whose class already switched `form-ok`/`form-error` on the same
  `ok` flag the role needed;
- 2 ok-only lines (forgot-password sent, reset-password done);
- 4 error-only lines (QuizEngine submit error,
  ResendConfirmation error — its success note already status,
  ShirtCodeCard load error, VoucherCard load error).

Excluded: AskTheDesk note (Talk to Dispatch dark fence — the
tutor surface is not cured inside its fence), the 8 standing-
pattern sites (already announced), auth form-errors (Inc66,
already alert + field association).

Adjacent censuses checked clean/filed: positive tabindex 0,
iframe titles 4/4, table `th` scope present, progressbar values
present, global reduced-motion rule present, nav labels present,
canvas 0, symbol-only controls 0 single-line, `href="#"` 0,
paste-blocking 0, error boundaries carry no announcement/focus
move (filed §5 — replacement-face focus is its own call).

## 2. Cure — result lines announce, words unchanged

- Conditional lines gained `role={x.ok ? "status" : "alert"}` on
  the same flag that already chose their class; ok-only lines
  gained `role="status"`; error-only lines gained `role="alert"`.
  Nothing else changed — diff is role attributes only, visible
  words unchanged, no new copy, claim, or address. 12 source
  files + journey harness + this report.
- Journey pins J-form-result-announcement (+5, none weakened).

Census after (`inc119-logs/census-after.txt`): in-scope form
result lines without a live role **16 → 0**; the sole remaining
bare `form-error` estate-wide is the fenced AskTheDesk note.

## 3. Verification (logs in `inc119-logs/`)

| Check | Result |
|---|---|
| Journey battery | **857/0** (+5 J-form-result-announcement; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc118 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **1 pre-existing problem** in QuizEngine (refs during render, untouched line 1439), other 12 files clean |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc118** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; live-region
  announcement itself is exactly what a real screen-reader pass
  would confirm). Slappy2 acceptance still owed Inc11–119.

Files changed (12 source files + journey harness + this
report). `inc119-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc119 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): form result announcement cured — fresh census
found 16 in-scope form-ok/form-error result lines with no
live-region role (10 conditional ok/error, 2 ok-only, 4 error-only),
so save/submit/load results announced nothing while the result sat
on screen; conditional lines now carry role status/alert on the
same ok flag that chose their class, ok-only status, error-only
alert (standing SprintWaitlistForm pattern), visible words
unchanged, no new copy/claim/address; in-scope bare result lines
16→0 (AskTheDesk note fenced, Talk to Dispatch dark), journey
857/0, data unchanged; tsc exit 0, changed-file ESLint 1
pre-existing QuizEngine problem, whole-ESLint completed 112 log
identical to Inc118, production build exit 0 558/558 (config
restored byte-exact), served smoke 19/0, prerender 17/0;
delivery-leak + gate-posture probes NOT completed (fixed ports
3120/3121 occupied by other-lane servers) — owed on port-free
retry. Browser/device/screen-reader NOT TESTED; Slappy2 acceptance
owed Inc11–119."

## 5. Filed, not cured

Form-result remainder: AskTheDesk note (Talk to Dispatch dark
fence), non-form-class result lines (interview/path/CompPersonas
plain `msg`, MiniSim/FieldModeDrills cite-class errors,
AccuracyProof line, InspectionGame citeMsg, OccupancyWorked feed,
TheCall done line — each its own surface call, not guessed),
error-boundary announcement/focus (error.tsx + global-error.tsx
replace content with no live region or focus move — replacement-
face focus management is its own call), modal remainder: non-modal
dialogs (DispatchChatBox, HoverTutor, aria-modal="false")
intentionally not Tab-trapped; inert background for the film modal
(not guessed), Loading-fallback remainder: ERG-drill fallback
(ERG fence), junior-fire-academy Loading… fallback (Kids fence),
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
