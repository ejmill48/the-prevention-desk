# Implementation Report 164 — Hybrid-device coarse-pointer coverage cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `aaf16d7`
(Increment 163, journey 1080/0) verified first-hand before any edit.
Inc163 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device passes; manifest splash color and landscape insets
design/device-gated; string/helper/computation dates filed;
decorative scene/plate palette remapping, weave/radial glows,
hover tint washes, crossword/word-search grid-cell sizing and
prefers-contrast: less design-gated; Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9 policy/Eric-gated)
is not executable in this lane and stays filed. This increment
closes the one executable gap Inc163 left in its own class:
hybrid-device coarse-pointer coverage. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: `any-pointer` occurs **zero** times estate-wide
(app, components, lib). Inc163's cure keys on
`@media (pointer: coarse)`, which reports only the **primary**
pointer. On a hybrid device — touchscreen laptop or tablet with a
mouse/trackpad attached as primary — `pointer: coarse` is false
even though the user can and does touch the screen, so the five
sub-standard surfaces Inc163 measured (citation `.cb-chip` ~23px,
`.qchip`/`.minidoor` 42px, `.runmap-cell` 40px, `.word-plus
summary` 40px phone) stayed sub-standard for exactly the touch
input they were lifted for. `(any-pointer: coarse)` is true
whenever **any** attached pointer is coarse; it is the standard
media feature for this case and was absent estate-wide.

Filed with reason, not cured here: the Inc163 §5 remainder above,
unchanged. No other sub-44px interactive surface outside the
fenced Kids surfaces and the design-gated crossword/word-search
grids was found in the min-height/height census re-run this
increment (remaining hits are decorative glyphs/badges).

## 2. Cure — widen the Inc163 query, globals.css only

The Inc163 block's media query widens from
`@media (pointer: coarse)` to
`@media (pointer: coarse), (any-pointer: coarse)`, with the
rationale recorded in the block comment. Block contents are
byte-identical: `.cb-chip`, `.qchip`, `.minidoor`, `.runmap-cell`,
and `.word-plus summary` lift to `var(--tap)` (44px). Devices with
no coarse pointer at all keep fine-pointer rendering untouched;
no copy, layout, logic, or content changed.

Journey pins J-any-pointer (+5, none weakened; J-coarse-pointer
pins still pass unmodified): any-pointer stated once in query and
once in rationale; widened query exact; citation-chip,
chip/runmap, and word-plus lifts ride the widened query with the
fine-pointer chip rule intact.

## 3. Verification (logs in `inc164-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1085/0** (+5 J-any-pointer; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc163 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc163 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
hybrid-device touch pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–164.

Files changed (globals.css, journey harness, this report).
`inc164-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc164 landed locally (isolated tree, no push/merge/deploy):
hybrid-device coarse-pointer coverage cure — any-pointer zero
estate-wide, so Inc163's (pointer: coarse) lifts never fired on
touchscreen laptops/tablets with a mouse/trackpad primary; query
widened to (pointer: coarse), (any-pointer: coarse), block contents
byte-identical, no-coarse-pointer devices untouched; journey
1085/0, data unchanged; tsc 0, changed ESLint harness 0, whole
ESLint 112 same as Inc163, build 558/558 config restored, smoke
19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121 occupied
other-lane retry owed (Inc157 cleared both). Browser/device/
screen-reader NOT TESTED; Slappy2 owed Inc11–164."

## 5. Filed, not cured

Coarse-pointer class closed at source/build grain including
hybrid devices. Inc163 §5 remainder otherwise carried: browser
proof of framed sandbox behavior, a forced root-layout crash,
real High Contrast, more-contrast, reduced-transparency,
touch-device, and now hybrid-device passes owed with the
real-browser pass; manifest `background_color` #E8ECF0 vs carbon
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
