# Implementation Report 172 — Disclosure-summary support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `c89bd17`
(Increment 171, journey 1120/0) verified first-hand before any edit.
Inc171 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors /
autofill / native-control / caption / invalid-state / placeholder
passes; roster/tab-map invalid paint; out-of-scope placeholder
paint; `:user-valid` success paint design-gated; decorative sticky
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
first-hand: disclosure-summary support. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: 33 `<details>`/`<summary>` pairs estate-wide,
but summary affordance was stated only inside three scopes
(`.word-plus`, `.faq`, `#products details.whats-inside`). The nine
bare summaries — six training-officer doors, the countdown plan,
gift terms, and the consent notice — took the UA default cursor,
so the one control that expands in place did not read as
clickable, and every native disclosure triangle rendered
UA-default color against the carbon house (the word-plus plus
already states ember; its triangle is suppressed by its own
rule). No `::marker` rule existed estate-wide.

Filed with reason, not cured here: the Inc171 §5 remainder
above, unchanged; training-officer summaries carry an authored
"+" beside the native triangle — marker suppression there is a
design call, filed, not taken here.

## 2. Cure — one rule pair, globals.css only

`details > summary { cursor: pointer; }` states the affordance
for every summary, and `details > summary::marker { color:
var(--ember); }` seats the native triangle in the same ember
the word-plus mark already uses. The word-plus suppression,
faq flex summary, and whats-inside scope are untouched. No
sizing, layout, copy, logic, or content changed. Kids surfaces
fenced unedited — global disclosure handling, no Kids selector
or content changed.

Journey pins J-disclosure (+5, none weakened): pointer cursor
for every summary; ember marker; word-plus suppression intact;
faq/whats-inside scopes intact; no fenced selector in scope and
placeholder cure intact. (First run tripped five prior pins
whose slice-to-EOF check reads the appended comment; comment
reworded, battery re-run clean — no pin weakened.)

## 3. Verification (logs in `inc172-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1125/0** (+5 J-disclosure; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc171 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc171 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NO LEAKS FOUND** — ports 3120/3121 free this run, retry owed since Inc158 now cleared at this HEAD |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** — same run |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
disclosure pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–172.

Files changed (globals.css, journey harness, this report).
`inc172-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc172 landed locally (isolated tree, no push/merge/deploy):
disclosure-summary support cure — 33 details/summary pairs, but
summary affordance stated only in .word-plus/.faq/whats-inside
scopes, so nine bare summaries (six training-officer doors,
countdown, gift terms, consent notice) took UA default cursor
and every native triangle rendered UA-default color; one rule
pair states pointer cursor for every summary and ember
::marker (word-plus suppression intact), no Kids selector
edited; journey 1125/0, data unchanged; tsc 0, changed ESLint
harness 0, whole ESLint 112 same as Inc171, build 558/558
config restored, smoke 19/0, prerender 17/0, leak NO LEAKS and
gate ALL POSTURES cleared at this HEAD (ports free; retry owed
since Inc158 discharged). Browser/device/screen-reader NOT
TESTED; Slappy2 owed Inc11–172."

## 5. Filed, not cured

Disclosure-summary handling closed at source/build grain.
Inc171 §5 remainder otherwise carried: browser proof of framed
sandbox behavior, a forced root-layout crash, real High
Contrast, more-contrast, reduced-transparency, touch-device,
hybrid-device, sticky-hover, inverted-colors, autofill,
native-control, caption, invalid-state, placeholder, and now
disclosure passes owed with the real-browser pass; roster
assign/tab-map invalid paint and out-of-scope placeholder
paint filed (out-of-scope surfaces); training-officer authored
"+" beside native triangle — suppression design-gated;
`:user-valid` success paint design-gated; decorative sticky
color/shadow hovers and inline schematic-SVG inversion filed
for a design sweep; any-hover hybrid widening filed as a design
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
