# Implementation Report 167 — Autofill support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `e652600`
(Increment 166, journey 1095/0) verified first-hand before any edit.
Inc166 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors
passes; decorative sticky color/shadow hovers and inline
schematic-SVG inversion design sweep; any-hover hybrid widening
design tradeoff; prefers-reduced-data/display-mode no surface
verified to gate; manifest splash color and landscape insets
design/device-gated; string/helper/computation dates filed;
decorative scene/plate palette remapping, weave/radial glows,
hover tint washes, crossword/word-search grid-cell sizing and
prefers-contrast: less design-gated; Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9
policy/Eric-gated) is not executable in this lane and stays filed.
This increment takes the next executable class verified first-hand:
autofill support. Local-only; no push/merge/deploy.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152
tree grain (416 objectives / 12 lessons / 0 tree bodies — three
grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG
quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: `:-webkit-autofill` / `:autofill` occur
**zero** times in globals.css, against the carbon field
treatment painting `.field`/`.labfield` controls
`background: var(--field)` (#101116) with `color: var(--ink-hi)`,
and real autocomplete surfaces: login email + current-password,
forgot-password email, background-packet and get-hired identity
fields (name/email/tel/address/bday). Browser autofill overrides
author background/text with its own light paint, so an
autofilled sign-in field flashed pale yellow/blue against the
dark house and could leave near-white text on that pale ground.
The Kids certificate input is authored white (#fff) outside
`.field`/`.labfield`, so UA autofill paint already matches it —
deliberately out of scope.

Filed with reason, not cured here: the Inc166 §5 remainder above,
unchanged; caret-color on non-autofilled fields — design grain,
no defect verified; `field-sizing` auto-growing textareas —
layout behavior change, design-gated.

## 2. Cure — autofill-scoped rules, globals.css only

Two rules appended to globals.css, scoped to the same
`.field input/select` and `.labfield input/textarea` controls
the carbon rule paints. The `:-webkit-autofill` rule repaints
the ground via inset box-shadow `0 0 0 1000px var(--field)`,
restores text via `-webkit-text-fill-color: var(--ink-hi)`,
takes an amber caret, and carries the long
`background-color 9999s` transition that stops the UA paint
flashing through. A separate standard `:autofill` rule gives
engines without the -webkit- pseudo-class the same
ground/text pair (separate so an unknown pseudo-class cannot
invalidate the other rule). Non-autofilled rendering untouched;
no copy, layout, logic, or content changed; no Kids selector
or content edited.

Journey pins J-autofill (+5, none weakened): webkit rule scoped
to carbon controls; ground/text repaint pair; amber caret +
flash suppression; standard :autofill rule separate; Kids white
input outside scope and prior media cures intact.

## 3. Verification (logs in `inc167-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1100/0** (+5 J-autofill; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc166 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc166 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
autofill pass (saved-credential sign-in) is owed with the
real-browser pass. Slappy2 acceptance owed Inc11–167.

Files changed (globals.css, journey harness, this report).
`inc167-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc167 landed locally (isolated tree, no push/merge/deploy):
autofill support cure — zero autofill rules against dark
var(--field) controls and real autocomplete surfaces (login,
forgot-password, identity packets), so browser autofill flashed
pale UA paint and could strand near-white text on it; scoped
:-webkit-autofill + separate :autofill rules repaint ground/text
to var(--field)/var(--ink-hi) with amber caret, Kids white input
out of scope, non-autofilled rendering untouched;
journey 1100/0, data unchanged; tsc 0, changed ESLint harness 0,
whole ESLint 112 same as Inc166, build 558/558 config restored,
smoke 19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121
occupied other-lane retry owed (Inc157 cleared both).
Browser/device/screen-reader NOT TESTED; Slappy2 owed Inc11–167."

## 5. Filed, not cured

Autofill handling closed at source/build grain.
Inc166 §5 remainder otherwise carried: browser proof of framed
sandbox behavior, a forced root-layout crash, real High Contrast,
more-contrast, reduced-transparency, touch-device, hybrid-device,
sticky-hover, inverted-colors, and now autofill passes owed with
the real-browser pass; decorative sticky color/shadow hovers and
inline schematic-SVG inversion filed for a design sweep;
any-hover hybrid widening filed as a design tradeoff;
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
