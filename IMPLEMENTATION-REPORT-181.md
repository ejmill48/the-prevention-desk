# Implementation Report 181 — Associated-label cursor support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `bb22fd5`
(Increment 180, journey 1165/0) verified first-hand before any edit.
Inc180 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors /
autofill / native-control / caption / invalid-state / placeholder /
disclosure / disabled-state / textarea-resize / form-control font /
media aspect / embedded-content / fieldset-shrink /
enabled-button cursor / clickable native-control cursor passes;
roster/tab-map invalid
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
first-hand: associated-label cursor support. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: 208 `<label>` surfaces across
app/components, 79 naming their control with `htmlFor`
and the rest wrapping it. Pointer is stated for the
label kind in only two scoped rules (the plan list and
the TEI check row), and no global rule covers it:
every other label keeps the UA default cursor — text
that activates or focuses its control when clicked
does not read as clickable, while the controls
themselves now read pointer when enabled
(Inc179/Inc180) and not-allowed when disabled
(Inc173).

Filed with reason, not cured here: the Inc180 §5 remainder
above, unchanged. (An svg-aspect rule at the sheet tail
was considered and filed: it would break the J-inverted.3
pin, whose slice-to-EOF exclusion of that literal guards
the inverted-colors scope; weakening it is not this
lane's call.)

## 2. Cure — one rule, globals.css only

`label { cursor: pointer; }` states the clickable
affordance for every label, the same cursor the two
scoped rules already use. Higher-specificity scoped
rules keep their own choice. No sizing, layout, copy,
logic, or content changed beyond the cursor
affordance. Kids surfaces fenced unedited — global
label handling, no Kids selector or content changed.

Journey pins J-label-cursor (+5, none weakened): global
label selector stated; pointer stated; prior scoped
label pointer treatments intact; prior clickable
native-control cure intact; no fenced selector in scope.

## 3. Verification (logs in `inc181-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1170/0** (+5 J-label-cursor; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc180 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc180 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN** — ports 3120/3121 occupied other-lane, not killed, retry owed (Inc172 cleared both) |
| Gate posture probe | **NOT RUN** — same ports, same run owed |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
associated-label cursor pass is owed with the
real-browser pass. Slappy2 acceptance owed Inc11–181.

Files changed (globals.css, journey harness, this report).
`inc181-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc181 landed locally (isolated tree, no push/merge/deploy):
associated-label cursor support cure — 208 label surfaces
(79 htmlFor, rest wrapping), pointer stated for the label
kind in only two scoped rules, so every other label kept
the UA default cursor and did not read as clickable while
its control read pointer enabled and not-allowed disabled;
one rule states pointer for every label, no Kids selector
edited; journey 1170/0, data unchanged; tsc 0, changed
ESLint harness 0, whole ESLint 112 same as Inc180, build
558/558 config restored, smoke 19/0, prerender 17/0,
leak/gate NOT RUN ports 3120/3121 occupied other-lane
retry owed (Inc172 cleared both). Browser/device/
screen-reader NOT TESTED; Slappy2 owed Inc11–181."

## 5. Filed, not cured

Clickable native-control cursor support closed at source/build grain.
Inc180 §5 remainder otherwise carried: browser proof of framed
sandbox behavior, a forced root-layout crash, real High
Contrast, more-contrast, reduced-transparency, touch-device,
hybrid-device, sticky-hover, inverted-colors, autofill,
native-control, caption, invalid-state, placeholder,
disclosure, disabled-state, textarea-resize, form-control
font, media aspect, embedded-content, fieldset-shrink,
enabled-button cursor, clickable native-control cursor,
and now associated-label cursor passes owed with the
real-browser pass; roster
assign/tab-map invalid paint and out-of-scope placeholder
paint filed (out-of-scope surfaces); training-officer
authored "+" beside native triangle — suppression
design-gated; global disabled dimming design-gated;
`:user-valid` success paint design-gated; decorative
sticky color/shadow hovers and inline schematic-SVG
inversion filed for a design sweep; any-hover hybrid
widening filed as a design tradeoff;
prefers-reduced-data/display-mode filed, no surface
verified to gate; caret-color on plain fields and
field-sizing textareas design-gated; manifest
`background_color` #E8ECF0 vs carbon `--paper` splash
mismatch — visual identity, Eric/design-gated; landscape
side-notch insets unused — device pass to judge;
string-context/helper/computation dates filed; decorative
scene/plate palette remapping, weave/radial glows, hover
tint washes, crossword/word-search grid-cell sizing, and
`prefers-contrast: less` design-gated. Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
