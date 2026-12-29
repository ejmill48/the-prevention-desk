# Implementation Report 165 — No-hover (sticky hover) support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `e76ddc0`
(Increment 164, journey 1085/0) verified first-hand before any edit.
Inc164 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device passes; manifest splash color and
landscape insets design/device-gated; string/helper/computation
dates filed; decorative scene/plate palette remapping, weave/radial
glows, hover tint washes, crossword/word-search grid-cell sizing
and prefers-contrast: less design-gated; Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9
policy/Eric-gated) is not executable in this lane and stays filed.
This increment takes the next executable class verified first-hand:
no-hover (sticky hover) support. Local-only; no push/merge/deploy.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152
tree grain (416 objectives / 12 lessons / 0 tree bodies — three
grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG
quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: `hover: none` and `any-hover` occur **zero**
times estate-wide (app, components, lib), while globals.css carries
**71** `:hover` rules. On a device whose primary input cannot
hover (touch), browsers apply `:hover` on tap and keep it until the
next tap elsewhere, so hover lifts stuck: `.btn`, `.gbtn`,
`a.card`, `.pcard`, `.fc-pick`, `.hazdoor`, the door tiles
(`.dispatch-opt`, `.minidoor`, `.secdoor`, `.storebox`,
`.mhdoor-tile`) and `.id-badge` stayed translated after the tap
that triggered them. Worse, `.optbtn:hover:not(:disabled)`
(specificity 0,3,0) beats `.optbtn.picked` (0,2,0), so a tapped
answer option kept the flame hover border over its picked ember
border — hover state masquerading as selection state, on the
estate's core answer surface.

Filed with reason, not cured here: the Inc164 §5 remainder above,
unchanged; decorative sticky color/shadow hovers (nav/chip tints,
hover shadows) — visible but state-free, design judgment to sweep.

## 2. Cure — one media-scoped block, globals.css only

One `@media (hover: none)` block appended to globals.css: the
eleven lift selectors above take `transform: none` on hover, and
`.optbtn:hover:not(:disabled):not(.picked):not(.right):not(.wrong)`
returns to the resting `#c9d2db` border with `transform: none` —
picked/right/wrong explicitly excluded so graded state always
wins. Hover-capable devices keep current rendering untouched; no
copy, layout, logic, or content changed; Kids surfaces unedited.

Journey pins J-no-hover (+5, none weakened): exactly one
hover:none block; button/card lifts do not stick; pick/door-tile
lifts do not stick; option hover border rests with graded states
excluded; hover-capable rules intact outside the query.

## 3. Verification (logs in `inc165-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1090/0** (+5 J-no-hover; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc164 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc164 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
touch-device sticky-hover pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–165.

Files changed (globals.css, journey harness, this report).
`inc165-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc165 landed locally (isolated tree, no push/merge/deploy):
no-hover (sticky hover) support cure — hover:none zero estate-wide
against 71 :hover rules, so touch taps left hover lifts stuck and
.optbtn:hover flame border (0,3,0) overrode .picked ember (0,2,0);
one @media (hover: none) block stills the lifts and rests the
option border with picked/right/wrong excluded, hover-capable
devices untouched; journey 1090/0, data unchanged; tsc 0, changed
ESLint harness 0, whole ESLint 112 same as Inc164, build 558/558
config restored, smoke 19/0, prerender 17/0, leak/gate NOT RUN
ports 3120/3121 occupied other-lane retry owed (Inc157 cleared
both). Browser/device/screen-reader NOT TESTED; Slappy2 owed
Inc11–165."

## 5. Filed, not cured

Sticky-hover lifts and the option-border override closed at
source/build grain. Inc164 §5 remainder otherwise carried: browser
proof of framed sandbox behavior, a forced root-layout crash,
real High Contrast, more-contrast, reduced-transparency,
touch-device, hybrid-device, and now sticky-hover passes owed with
the real-browser pass; decorative sticky color/shadow hovers filed
for a design sweep; manifest `background_color` #E8ECF0 vs carbon
`--paper` splash mismatch — visual identity, Eric/design-gated;
landscape side-notch insets unused — device pass to judge;
string-context/helper/computation dates filed; decorative
scene/plate palette remapping, weave/radial glows, hover tint
washes, crossword/word-search grid-cell sizing, and
`prefers-contrast: less` design-gated. Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
