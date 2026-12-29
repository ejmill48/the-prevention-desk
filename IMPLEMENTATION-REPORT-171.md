# Implementation Report 171 — Placeholder support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `f5bebdb`
(Increment 170, journey 1115/0) verified first-hand before any edit.
Inc170 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors /
autofill / native-control / caption / invalid-state passes;
roster/tab-map invalid paint; `:user-valid` success paint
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
first-hand: placeholder support. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: 71 `placeholder=` attributes across 31 files
(login, signup, forgot/reset password, background packet,
get-hired, resume, library, tools, and more), against exactly
one `::placeholder` rule estate-wide — inside
`prefers-contrast: more` (Inc161). In normal mode every
placeholder therefore took the UA dimmed default over the carbon
field ground `var(--field)` (#101116), at whatever opacity the
engine chose (Firefox dims to .54), so hint-text legibility
varied by browser and could fall well under the slate secondary
text used everywhere else in the house.

Filed with reason, not cured here: the Inc170 §5 remainder
above, unchanged; placeholder paint for controls outside
`.field`/`.labfield` (other-class/inline surfaces, separate
class, same filing pattern as Inc170's roster/tab-map controls).

## 2. Cure — one placeholder rule, globals.css only

One rule appended to globals.css, scoped to the
`.field`/`.labfield` input/textarea controls the carbon rule
paints: `::placeholder` takes `var(--slate)` at `opacity: 1` —
the same treatment Inc161 already chose for more-contrast, and
because it reads the token, the Inc161 slate lift
(`#c9ced8`) still applies inside that media query. Entered text
(`var(--ink-hi)`) stays clearly distinct from hint text. No
sizing, layout, copy, logic, or content changed. Kids surfaces
fenced unedited — scoped field handling, no Kids selector or
content changed (no Kids placeholder surface found in census).

Journey pins J-placeholder (+5, none weakened): placeholder
selectors cover field/labfield input and textarea; slate hint
color; full opacity; Inc161 more-contrast rule intact with token
lift; no Kids selector in scope and invalid-state cure intact.

## 3. Verification (logs in `inc171-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1120/0** (+5 J-placeholder; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc170 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc170 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; first attempt interrupted by service restart mid-generation, re-run clean; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
placeholder pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–171.

Files changed (globals.css, journey harness, this report).
`inc171-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc171 landed locally (isolated tree, no push/merge/deploy):
placeholder support cure — 71 placeholder attributes across 31
files against one ::placeholder rule inside prefers-contrast:
more only, so normal-mode hint text took the UA dimmed default
over the carbon field ground at engine-chosen opacity; one
scoped .field/.labfield rule states placeholder in slate at
full opacity (Inc161 treatment, token lift preserved), entered
ink-hi text stays distinct, no Kids selector edited; journey
1120/0, data unchanged; tsc 0, changed ESLint harness 0, whole
ESLint 112 same as Inc170, build 558/558 config restored, smoke
19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121
occupied other-lane retry owed (Inc157 cleared both).
Browser/device/screen-reader NOT TESTED; Slappy2 owed Inc11–171."

## 5. Filed, not cured

Placeholder handling closed at source/build grain for
`.field`/`.labfield` controls. Inc170 §5 remainder otherwise
carried: browser proof of framed sandbox behavior, a forced
root-layout crash, real High Contrast, more-contrast,
reduced-transparency, touch-device, hybrid-device, sticky-hover,
inverted-colors, autofill, native-control, caption,
invalid-state, and now placeholder passes owed with the
real-browser pass; roster assign/tab-map invalid paint and
out-of-scope placeholder paint filed (out-of-scope surfaces);
`:user-valid` success paint design-gated; decorative sticky
color/shadow hovers and inline schematic-SVG inversion filed for
a design sweep; any-hover hybrid widening filed as a design
tradeoff; prefers-reduced-data/display-mode filed, no surface
verified to gate; caret-color on plain fields and field-sizing
textareas design-gated; manifest `background_color` #E8ECF0 vs
carbon `--paper` splash mismatch — visual identity,
Eric/design-gated; landscape side-notch insets unused — device
pass to judge; string-context/helper/computation dates filed;
decorative scene/plate palette remapping, weave/radial glows,
hover tint washes, crossword/word-search grid-cell sizing, and
`prefers-contrast: less` design-gated. Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
