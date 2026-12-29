# Implementation Report 175 — Form-control font support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `913bf8d`
(Increment 174, journey 1135/0) verified first-hand before any edit.
Inc174 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors /
autofill / native-control / caption / invalid-state / placeholder /
disclosure / disabled-state / textarea-resize passes; roster/tab-map
invalid paint; out-of-scope placeholder paint; training-officer
authored "+" beside native triangle; global disabled dimming and
`:user-valid` success paint design-gated; decorative sticky
color/shadow hovers and inline schematic-SVG inversion design sweep;
any-hover hybrid widening design tradeoff; prefers-reduced-data/
display-mode no surface verified to gate; caret-color on plain
fields and field-sizing textareas design-gated; manifest splash
color and landscape insets design/device-gated; string/helper/
computation dates filed; decorative scene/plate palette remapping,
weave/radial glows, hover tint washes, crossword/word-search
grid-cell sizing and prefers-contrast: less design-gated; Kids
Corner move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9 policy/Eric-gated) is not executable in this lane and
stays filed. This increment takes the next executable class verified
first-hand: form-control font support. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: 763 `<button>`, 145 `<input>`, 40 `<select>`,
and 39 `<textarea>` surfaces across app/components, but
`font: inherit` was stated in exactly 23 scoped rules. Every
other control kept the UA small system font instead of the house
body face its surrounding text uses, so unscoped controls read in
a different typeface and size than their labels.

Filed with reason, not cured here: the Inc174 §5 remainder
above, unchanged; caret-color on plain fields stays design-gated
as filed — this cure states the inherited face only.

## 2. Cure — one rule, globals.css only

`button, input, select, textarea { font: inherit; }` states
inheritance for every control kind, the same choice the scoped
rules already make. Scoped sizes and faces stay intact by
specificity. No sizing, layout, copy, logic, or content changed
beyond the inherited face. Kids surfaces fenced unedited —
global control handling, no Kids selector or content changed.

Journey pins J-control-font (+5, none weakened): font selectors
cover all four control kinds; inheritance stated; body face of
record intact; scoped `.i1-notearea` inheritance intact; no
fenced selector in scope and textarea cure intact.

## 3. Verification (logs in `inc175-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1140/0** (+5 J-control-font; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc174 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc174 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN** — ports 3120/3121 occupied other-lane, not killed, retry owed (Inc172 cleared both) |
| Gate posture probe | **NOT RUN** — same ports, same run owed |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
form-control font pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–175.

Files changed (globals.css, journey harness, this report).
`inc175-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc175 landed locally (isolated tree, no push/merge/deploy):
form-control font support cure — 763 button / 145 input / 40 select /
39 textarea surfaces, but font inheritance stated only in 23 scoped
rules, so every other control kept the UA small system font instead
of the house body face its labels use; one rule states inheritance
for all four control kinds (scoped sizes/faces intact by
specificity), no Kids selector edited; journey 1140/0, data
unchanged; tsc 0, changed ESLint harness 0, whole ESLint 112 same as
Inc174, build 558/558 config restored, smoke 19/0, prerender 17/0,
leak/gate NOT RUN ports 3120/3121 occupied other-lane retry owed
(Inc172 cleared both). Browser/device/screen-reader NOT TESTED;
Slappy2 owed Inc11–175."

## 5. Filed, not cured

Form-control font handling closed at source/build grain.
Inc174 §5 remainder otherwise carried: browser proof of framed
sandbox behavior, a forced root-layout crash, real High
Contrast, more-contrast, reduced-transparency, touch-device,
hybrid-device, sticky-hover, inverted-colors, autofill,
native-control, caption, invalid-state, placeholder,
disclosure, disabled-state, textarea-resize, and now
form-control font passes owed with the real-browser pass; roster
assign/tab-map invalid paint and out-of-scope placeholder paint
filed (out-of-scope surfaces); training-officer authored "+"
beside native triangle — suppression design-gated; global
disabled dimming design-gated; `:user-valid` success paint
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
