# Implementation Report 178 — Fieldset shrink support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `79df844`
(Increment 177, journey 1150/0) verified first-hand before any edit.
Inc177 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors /
autofill / native-control / caption / invalid-state / placeholder /
disclosure / disabled-state / textarea-resize / form-control font /
media aspect / embedded-content passes; roster/tab-map invalid
paint; out-of-scope placeholder paint; training-officer authored
"+" beside native triangle; global disabled dimming and
`:user-valid` success paint design-gated; decorative sticky
color/shadow hovers and inline schematic-SVG inversion design
sweep; any-hover hybrid widening design tradeoff;
prefers-reduced-data/display-mode no surface verified to gate;
caret-color on plain fields and field-sizing textareas
design-gated; manifest splash color and landscape insets
design/device-gated; string/helper/computation dates filed;
decorative scene/plate palette remapping, weave/radial glows,
hover tint washes, crossword/word-search grid-cell sizing and
prefers-contrast: less design-gated; Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9
policy/Eric-gated) is not executable in this lane and stays
filed. This increment takes the next executable class verified
first-hand: fieldset shrink support. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: 15 `<fieldset>` surfaces across
app/components. Only the scoped `.field` variant states the
shrink allowance (`fieldset.field { … min-inline-size: 0; }`,
globals.css line 1546 — the house choice, already made); the
other 11 surfaces state no `min-inline-size` anywhere (grep
across app/components: the scoped rule is the sole occurrence),
so they keep the UA default `min-content` floor — a group
whose legend or controls run wide cannot shrink below its
widest content and can overflow a narrow column, the classic
fieldset overflow the scoped rule was written to prevent.

Filed with reason, not cured here: the Inc177 §5 remainder
above, unchanged.

## 2. Cure — one rule, globals.css only

`fieldset { min-inline-size: 0; }` states the shrink
allowance for every fieldset, the same choice the scoped
rule already makes. Borders, padding, and margins stay as
authored. No sizing, layout, copy, logic, or content changed
beyond letting the group shrink to its column. Kids surfaces
fenced unedited — global form-group handling, no Kids
selector or content changed.

Journey pins J-fieldset-shrink (+5, none weakened): global
fieldset selector stated; shrink allowance stated; prior
scoped allowance intact; prior embedded-content cap cure
intact; no fenced selector in scope.

## 3. Verification (logs in `inc178-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1155/0** (+5 J-fieldset-shrink; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc177 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc177 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN** — ports 3120/3121 occupied other-lane, not killed, retry owed (Inc172 cleared both) |
| Gate posture probe | **NOT RUN** — same ports, same run owed |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
fieldset-shrink pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–178.

Files changed (globals.css, journey harness, this report).
`inc178-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc178 landed locally (isolated tree, no push/merge/deploy):
fieldset shrink support cure — 15 fieldset surfaces, only the
scoped .field variant stated min-inline-size: 0 and the other
11 kept the UA min-content floor, so a group with a wide legend
or controls could not shrink below its widest content and could
overflow a narrow column; one rule states the same allowance
for every fieldset (borders/padding/margins as authored), no
Kids selector edited; journey 1155/0, data unchanged; tsc 0,
changed ESLint harness 0, whole ESLint 112 same as Inc177,
build 558/558 config restored, smoke 19/0, prerender 17/0,
leak/gate NOT RUN ports 3120/3121 occupied other-lane retry
owed (Inc172 cleared both). Browser/device/screen-reader NOT
TESTED; Slappy2 owed Inc11–178."

## 5. Filed, not cured

Fieldset shrink support closed at source/build grain.
Inc177 §5 remainder otherwise carried: browser proof of framed
sandbox behavior, a forced root-layout crash, real High
Contrast, more-contrast, reduced-transparency, touch-device,
hybrid-device, sticky-hover, inverted-colors, autofill,
native-control, caption, invalid-state, placeholder,
disclosure, disabled-state, textarea-resize, form-control
font, media aspect, embedded-content, and now fieldset-shrink
passes owed with the real-browser pass; roster assign/tab-map
invalid paint and out-of-scope placeholder paint filed
(out-of-scope surfaces); training-officer authored "+" beside
native triangle — suppression design-gated; global disabled
dimming design-gated; `:user-valid` success paint
design-gated; decorative sticky color/shadow hovers and inline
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
