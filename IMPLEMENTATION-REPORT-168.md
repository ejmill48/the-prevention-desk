# Implementation Report 168 — Native-control accent support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `ccdd7a2`
(Increment 167, journey 1100/0) verified first-hand before any edit.
Inc167 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors /
autofill passes; decorative sticky color/shadow hovers and inline
schematic-SVG inversion design sweep; any-hover hybrid widening
design tradeoff; prefers-reduced-data/display-mode no surface
verified to gate; caret-color on plain fields and field-sizing
textareas design-gated; manifest splash color and landscape
insets design/device-gated; string/helper/computation dates
filed; decorative scene/plate palette remapping, weave/radial
glows, hover tint washes, crossword/word-search grid-cell sizing
and prefers-contrast: less design-gated; Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9
policy/Eric-gated) is not executable in this lane and stays filed.
This increment takes the next executable class verified
first-hand: native-control accent support. Local-only; no
push/merge/deploy.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152
tree grain (416 objectives / 12 lessons / 0 tree bodies — three
grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG
quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: `accent-color` occurs **exactly twice** in
globals.css, both scoped and both `var(--ember)` — TEI
multi-select checkboxes (`label.optbtn.tei-check
input[type="checkbox"]`) and `.cert-check input` — against 37
checkbox, 4 radio, and 1 range surfaces estate-wide (background
packet, get-hired, signup, practice application, calculators,
consent flows). No inline `accentColor` anywhere in app or
components. Every native control outside those two scopes
rendered the UA default accent (blue in Chromium/WebKit) — a
foreign color in the carbon/ember house, and inconsistent with
the two scoped treatments that already chose ember. The cure
extends that established treatment; it invents no new color.

Filed with reason, not cured here: the Inc167 §5 remainder
above, unchanged; progress/meter accent — zero `<progress>` or
`<meter>` surfaces exist to style; removing the now-redundant
scoped accent declarations — churn with no behavior change,
left untouched.

## 2. Cure — one global native-control rule, globals.css only

One rule appended to globals.css:
`input[type="checkbox"], input[type="radio"],
input[type="range"] { accent-color: var(--ember); }`. No
sizing, layout, copy, logic, or content changed; the two
scoped rules stand redundant but harmless. Kids surfaces
fenced unedited — this is global native-control handling, no
Kids selector or content changed (parent-consent checkboxes
take the same house accent as every other native control).

Journey pins J-accent (+5, none weakened): global rule covers
checkbox/radio/range; ember accent not UA blue; exactly three
ember accent rules estate-wide; prior scoped treatments
untouched; no Kids selector in scope and autofill cure intact.

## 3. Verification (logs in `inc168-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1105/0** (+5 J-accent; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc167 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc167 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
native-control pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–168.

Files changed (globals.css, journey harness, this report).
`inc168-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc168 landed locally (isolated tree, no push/merge/deploy):
native-control accent support cure — accent-color existed in
exactly two scoped ember rules (TEI checkboxes, cert-check)
against 37 checkbox / 4 radio / 1 range surfaces, so every
other native control rendered UA-default blue in the
carbon/ember house; one global checkbox/radio/range rule
extends the established var(--ember) treatment, scoped rules
left untouched, no Kids selector edited;
journey 1105/0, data unchanged; tsc 0, changed ESLint harness 0,
whole ESLint 112 same as Inc167, build 558/558 config restored,
smoke 19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121
occupied other-lane retry owed (Inc157 cleared both).
Browser/device/screen-reader NOT TESTED; Slappy2 owed Inc11–168."

## 5. Filed, not cured

Native-control accent handling closed at source/build grain.
Inc167 §5 remainder otherwise carried: browser proof of framed
sandbox behavior, a forced root-layout crash, real High Contrast,
more-contrast, reduced-transparency, touch-device, hybrid-device,
sticky-hover, inverted-colors, autofill, and now native-control
passes owed with the real-browser pass; decorative sticky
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
