# Implementation Report 184 — Blockquote margin support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `6d520bc`
(Increment 183, journey 1180/0) verified first-hand before any edit.
Inc183 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors /
autofill / native-control / caption / invalid-state / placeholder /
disclosure / disabled-state / textarea-resize / form-control font /
media aspect / embedded-content / fieldset-shrink /
enabled-button cursor / clickable native-control cursor /
associated-label cursor /
figure margin / table border-collapse passes; roster/tab-map invalid paint;
out-of-scope placeholder paint; training-officer authored "+"
beside native triangle; global disabled dimming and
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
first-hand: blockquote margin support. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: 4 `<blockquote>` surfaces across
app/components, and three state their margin inline
(resume `6px 0 0 14px`, TechWalk `10px 0`,
InterviewHistory `4px 0 4px 12px`) while the scoped
print rule `.tabmap-sheet blockquote` states its own
`4pt 0` — so the one bare blockquote (FI1 tab-map
bulletin rider) kept the UA default `1em 40px`
margin on screen, indented from the column and
losing 80px of width on narrow screens, unlike
every other blockquote the site ships. No global
blockquote rule existed.

Filed with reason, not cured here: the Inc183 §5 remainder
above, unchanged. (An svg-aspect rule at the sheet tail
was considered and filed: it would break the J-inverted.3
pin, whose slice-to-EOF exclusion of that literal guards
the inverted-colors scope; weakening it is not this
lane's call.)

## 2. Cure — one rule, globals.css only

`blockquote { margin: 0; }` states zero margin for
every blockquote, the same choice the inline styles
already make. Inline styles and higher-specificity
scoped rules keep their own margins, including the
`.tabmap-sheet` print scope. No sizing, layout,
copy, logic, or content changed beyond removing
the UA indent. Kids surfaces fenced unedited —
global blockquote handling, no Kids selector or
content changed.

Journey pins J-blockquote-margin (+5, none weakened): global
blockquote selector stated; zero margin stated;
prior scoped print blockquote margin intact;
prior table border-collapse cure intact; no fenced selector
in scope.

## 3. Verification (logs in `inc184-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1185/0** (+5 J-blockquote-margin; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc183 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc183 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN** — ports 3120/3121 occupied other-lane, not killed, retry owed (Inc172 cleared both) |
| Gate posture probe | **NOT RUN** — same ports, same run owed |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
blockquote margin pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–184.

Files changed (globals.css, journey harness, this report).
`inc184-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc184 landed locally (isolated tree, no push/merge/deploy):
blockquote margin support cure — 4 blockquote surfaces, three
stating margin inline and the scoped .tabmap-sheet print rule
stating its own, so the one bare blockquote (FI1 tab-map
bulletin rider) kept the UA 1em 40px margin on screen,
indented and losing 80px width on narrow screens; one rule
states margin: 0 for every blockquote, inline/scoped margins
intact, no Kids selector edited; journey 1185/0,
data unchanged; tsc 0, changed ESLint harness 0, whole
ESLint 112 same as Inc183, build 558/558 config restored,
smoke 19/0, prerender 17/0, leak/gate NOT RUN ports
3120/3121 occupied other-lane retry owed (Inc172 cleared
both). Browser/device/screen-reader NOT TESTED; Slappy2
owed Inc11–184."

## 5. Filed, not cured

Figure margin support closed at source/build grain.
Inc183 §5 remainder otherwise carried: browser proof of framed
sandbox behavior, a forced root-layout crash, real High
Contrast, more-contrast, reduced-transparency, touch-device,
hybrid-device, sticky-hover, inverted-colors, autofill,
native-control, caption, invalid-state, placeholder,
disclosure, disabled-state, textarea-resize, form-control
font, media aspect, embedded-content, fieldset-shrink,
enabled-button cursor, clickable native-control cursor,
associated-label cursor, figure margin,
table border-collapse, and now blockquote margin passes owed
with the real-browser pass; roster assign/tab-map invalid
paint and out-of-scope placeholder paint filed (out-of-scope
surfaces); training-officer authored "+" beside native
triangle — suppression design-gated; global disabled dimming
design-gated; `:user-valid` success paint design-gated;
decorative sticky color/shadow hovers and inline
schematic-SVG inversion filed for a design sweep; any-hover
hybrid widening filed as a design tradeoff;
prefers-reduced-data/display-mode filed, no surface verified
to gate; caret-color on plain fields and field-sizing
textareas design-gated; manifest `background_color` #E8ECF0
vs carbon `--paper` splash mismatch — visual identity,
Eric/design-gated; landscape side-notch insets unused —
device pass to judge; string-context/helper/computation
dates filed; decorative scene/plate palette remapping,
weave/radial glows, hover tint washes, crossword/word-search
grid-cell sizing, and `prefers-contrast: less` design-gated.
Kids Corner move/root, F2/F3, seating/bank-of-record,
pricing, R-02, plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
