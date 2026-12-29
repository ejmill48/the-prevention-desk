# Implementation Report 176 — Media aspect support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `ba69d8a`
(Increment 175, journey 1140/0) verified first-hand before any edit.
Inc175 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors /
autofill / native-control / caption / invalid-state / placeholder /
disclosure / disabled-state / textarea-resize / form-control font
passes; roster/tab-map invalid paint; out-of-scope placeholder
paint; training-officer authored "+" beside native triangle;
global disabled dimming and `:user-valid` success paint
design-gated; decorative sticky color/shadow hovers and inline
schematic-SVG inversion design sweep; any-hover hybrid widening
design tradeoff; prefers-reduced-data/display-mode no surface
verified to gate; caret-color on plain fields and field-sizing
textareas design-gated; manifest splash color and landscape
insets design/device-gated; string/helper/computation dates
filed; decorative scene/plate palette remapping, weave/radial
glows, hover tint washes, crossword/word-search grid-cell sizing
and prefers-contrast: less design-gated; Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9
policy/Eric-gated) is not executable in this lane and stays
filed. This increment takes the next executable class verified
first-hand: media aspect support. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: 42 `<img>` and 3 `<video>` surfaces across
app/components. A global rule already caps img width at its
column (`img, svg { max-width: 100%; }`), but `height: auto`
was stated in exactly 15 scoped rules and video had no global
width cap at all. An unscoped image squeezed by the width cap
kept its authored height and distorted; an unscoped video
could overflow its column.

Filed with reason, not cured here: the Inc175 §5 remainder
above, unchanged.

## 2. Cure — one rule, globals.css only

`img, video { max-width: 100%; height: auto; }` states the
column cap and automatic height for both media kinds, the same
choice the scoped rules already make. Scoped explicit heights
stay intact by specificity. No sizing, layout, copy, logic, or
content changed beyond keeping the natural aspect ratio. Kids
surfaces fenced unedited — global media handling, no Kids
selector or content changed.

Journey pins J-media-aspect (+5, none weakened): media
selectors cover img and video; automatic height stated;
column cap stated; prior global width cap intact; no fenced
selector in scope and control-font cure intact.

## 3. Verification (logs in `inc176-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1145/0** (+5 J-media-aspect; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc175 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc175 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN** — ports 3120/3121 occupied other-lane, not killed, retry owed (Inc172 cleared both) |
| Gate posture probe | **NOT RUN** — same ports, same run owed |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
media aspect pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–176.

Files changed (globals.css, journey harness, this report).
`inc176-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc176 landed locally (isolated tree, no push/merge/deploy):
media aspect support cure — 42 img / 3 video surfaces, global
width cap existed for img but height stated only in 15 scoped
rules and video had no global cap, so unscoped images could
distort and unscoped video could overflow; one rule states
column cap and automatic height for both media kinds (scoped
explicit heights intact by specificity), no Kids selector
edited; journey 1145/0, data unchanged; tsc 0, changed ESLint
harness 0, whole ESLint 112 same as Inc175, build 558/558
config restored, smoke 19/0, prerender 17/0, leak/gate NOT RUN
ports 3120/3121 occupied other-lane retry owed (Inc172 cleared
both). Browser/device/screen-reader NOT TESTED; Slappy2 owed
Inc11–176."

## 5. Filed, not cured

Media aspect handling closed at source/build grain.
Inc175 §5 remainder otherwise carried: browser proof of framed
sandbox behavior, a forced root-layout crash, real High
Contrast, more-contrast, reduced-transparency, touch-device,
hybrid-device, sticky-hover, inverted-colors, autofill,
native-control, caption, invalid-state, placeholder,
disclosure, disabled-state, textarea-resize, form-control
font, and now media aspect passes owed with the real-browser
pass; roster assign/tab-map invalid paint and out-of-scope
placeholder paint filed (out-of-scope surfaces);
training-officer authored "+" beside native triangle —
suppression design-gated; global disabled dimming
design-gated; `:user-valid` success paint design-gated;
decorative sticky color/shadow hovers and inline
schematic-SVG inversion filed for a design sweep; any-hover
hybrid widening filed as a design tradeoff;
prefers-reduced-data/display-mode filed, no surface verified to
gate; caret-color on plain fields and field-sizing textareas
design-gated; manifest `background_color` #E8ECF0 vs carbon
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
