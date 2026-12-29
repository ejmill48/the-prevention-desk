# Implementation Report 125 — Twitter image descriptor completion

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `0159b33`
(Increment 124, journey 882/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ scope, isolated tree,
local-only). Inc124 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–124 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of share-image descriptors
(`inc125-logs/census-before.txt`): exactly **172 in-scope
descriptor lines** across 86 files — every OpenGraph descriptor
(86) already carried the complete standard `width: 1200,
height: 630, type: "image/png", alt:` (Inc105–110), while every
Twitter descriptor in the same files (86, layout and the dynamic
cert site included) carried only `url` + `alt`, so no
`twitter:image:width/height/type` tags were emitted. The
dimensions and type are the ones every OpenGraph twin already
states for the same `/og-image.png` (layout: "the shared
1200x630 brand card"); the Next 16.4.5
`TwitterImageDescriptor` type in `node_modules` accepts
`width`/`height`/`type`. Kids/ERG Twitter images stand in
string form (28 descriptor lines, all OpenGraph) — fenced,
untouched.

## 2. Cure — descriptor completed, words unchanged

- All 86 Twitter descriptors gained `width: 1200, height: 630,
  type: "image/png"` ahead of their existing `alt:` — the exact
  OpenGraph-twin standard; url and alt text byte-unchanged, no
  new copy, claim, or address. 86 source files + journey
  harness + this report.
- Three prior journey pins that asserted the old descriptor
  shape verbatim (J-twitter-image-alt.4/.5,
  J-public-share-card.5) were updated to the completed shape —
  same alt assertions, stronger, none weakened.
- Journey pins J-twitter-image (+5, none weakened).

Census after (`inc125-logs/census-after.txt`): in-scope
descriptors incomplete **86 → 0**; 172/172 complete.
Prerendered HTML now emits `twitter:image:type` /
`:width` 1200 / `:height` 630 beside the unchanged
`twitter:image:alt` (verified on `/` and `/cadet`).

## 3. Verification (logs in `inc125-logs/`)

| Check | Result |
|---|---|
| Journey battery | **887/0** (+5 J-twitter-image; 3 prior pins updated to completed shape, none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc124 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (87 files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc124** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, prerender-tag, and HTTP-probe evidence only).
  Slappy2 acceptance still owed Inc11–125.

Files changed (86 source files + journey harness + this
report). `inc125-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc125 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): Twitter image descriptor completion — fresh
census found all 86 in-scope Twitter share-image descriptors
carried only url+alt while their OpenGraph twins in the same
files carried width/height/type/alt, so no
twitter:image:width/height/type tags emitted; all 86 completed
to the OpenGraph standard (1200x630, image/png), url and alt
byte-unchanged, no new copy/claim/address; incomplete
descriptors 86→0, journey 887/0, data unchanged; tsc exit 0,
changed-file ESLint exit 0, whole-ESLint completed 112 log
identical to Inc124, production build exit 0 558/558 (config
restored byte-exact), served smoke 19/0, prerender 17/0,
twitter:image:type/width/height tags confirmed in prerendered
HTML; delivery-leak + gate-posture probes NOT completed (fixed
ports 3120/3121 occupied by other-lane servers) — owed on
port-free retry. Browser/device/screen-reader NOT TESTED;
Slappy2 acceptance owed Inc11–125."

## 5. Filed, not cured

Twitter-descriptor remainder: Kids 26 + ERG 2 Twitter images in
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
