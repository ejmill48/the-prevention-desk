# Implementation Report 170 — Invalid-state support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `5dbb6fd`
(Increment 169, journey 1110/0) verified first-hand before any edit.
Inc169 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors /
autofill / native-control / caption passes; decorative sticky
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
policy/Eric-gated) is not executable in this lane and stays filed.
This increment takes the next executable class verified
first-hand: invalid-state support. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: `aria-invalid` is set on 17 controls across 8
files (login, signup, forgot/reset password, sprint waitlist,
tab-map capture, roster assign, delete-account) and required
typed inputs (email/password/date/number/search) carry native
validation, against zero `aria-invalid` or `:user-invalid` rules
in globals.css. The error state was therefore announced to
assistive tech and named in the `.form-error` banner, yet the
offending control itself painted exactly like a valid one — a
sighted learner got no per-field error paint. Most
`aria-invalid` controls sit inside `.field` wrappers; the roster
assign inputs (inline styles) and tab-map capture sit outside
`.field`/`.labfield` scope.

Filed with reason, not cured here: the Inc169 §5 remainder
above, unchanged; invalid paint for the out-of-scope roster/tab-map
controls (inline-style/other-class surfaces, separate class);
`:user-valid` success paint (no success-state design of record —
inventing one is design-gated).

## 2. Cure — one invalid-state rule, globals.css only

One rule appended to globals.css, scoped to the
`.field`/`.labfield` input/select/textarea controls the carbon
rule paints: `[aria-invalid="true"]` and `:user-invalid` take the
established `.form-error` treatment — `var(--ember-lit)` border
over the same translucent ember tint `rgba(179, 39, 30, 0.16)`.
`:user-invalid` (never bare `:invalid`) means pristine required
fields are never painted as errors; it matches only after user
interaction or a submit attempt. No sizing, layout, copy, logic,
or content changed; valid/untouched rendering untouched. Kids
surfaces fenced unedited — scoped field handling, no Kids
selector or content changed.

Journey pins J-invalid (+5, none weakened): aria-invalid and
user-invalid selectors cover field/labfield input/select/textarea;
ember-lit error border; form-error tint ground; user-invalid
only, never bare invalid; no Kids selector in scope and
caption-cue cure intact.

## 3. Verification (logs in `inc170-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1115/0** (+5 J-invalid; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc169 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc169 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
invalid-state pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–170.

Files changed (globals.css, journey harness, this report).
`inc170-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc170 landed locally (isolated tree, no push/merge/deploy):
invalid-state support cure — aria-invalid set on 17 controls
across 8 files and required typed inputs carry native validation
against zero aria-invalid/:user-invalid rules, so the error state
was announced but the offending control painted like a valid one;
one scoped .field/.labfield rule gives aria-invalid/user-invalid
the form-error treatment (ember-lit border, translucent ember
tint), pristine required fields unpainted, no Kids selector
edited; journey 1115/0, data unchanged; tsc 0, changed ESLint
harness 0, whole ESLint 112 same as Inc169, build 558/558 config
restored, smoke 19/0, prerender 17/0, leak/gate NOT RUN ports
3120/3121 occupied other-lane retry owed (Inc157 cleared both).
Browser/device/screen-reader NOT TESTED; Slappy2 owed Inc11–170."

## 5. Filed, not cured

Invalid-state handling closed at source/build grain for
`.field`/`.labfield` controls. Inc169 §5 remainder otherwise
carried: browser proof of framed sandbox behavior, a forced
root-layout crash, real High Contrast, more-contrast,
reduced-transparency, touch-device, hybrid-device, sticky-hover,
inverted-colors, autofill, native-control, caption, and now
invalid-state passes owed with the real-browser pass; roster
assign/tab-map invalid paint filed (out-of-scope surfaces);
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
