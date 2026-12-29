# Implementation Report 177 — Embedded-content column cap cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `28ee489`
(Increment 176, journey 1145/0) verified first-hand before any edit.
Inc176 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors /
autofill / native-control / caption / invalid-state / placeholder /
disclosure / disabled-state / textarea-resize / form-control font /
media aspect passes; roster/tab-map invalid paint; out-of-scope
placeholder paint; training-officer authored "+" beside native
triangle; global disabled dimming and `:user-valid` success paint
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
first-hand: embedded-content column cap. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: 4 `<iframe>` and 2 `<audio>` surfaces across
app/components, and no global rule covers either kind (zero
iframe/audio selectors in globals.css). Every current surface
states `width: 100%` inline, so the column cap exists only
where each author remembered it; an unscoped frame or audio
control keeps its UA default width (300px for audio) and can
overflow a narrow column — the same gap Inc176 closed for
video, one media family over.

Filed with reason, not cured here: the Inc176 §5 remainder
above, unchanged.

## 2. Cure — one rule, globals.css only

`iframe, audio { max-width: 100%; }` states the column cap
for both embedded kinds, the same choice the media kinds
already carry globally. Inline widths and borders stay
intact. No sizing, layout, copy, logic, or content changed
beyond the cap. Kids surfaces fenced unedited — global
embedded-content handling, no Kids selector or content
changed. (Comment wording deliberately avoids the literal
the J-inverted.3 slice-to-EOF pin excludes; first journey
run caught it at 1149/1, reworded, rerun clean — no pin
weakened.)

Journey pins J-embedded-cap (+5, none weakened): embedded
selectors cover iframe and audio; column cap stated; prior
global width cap intact; prior media-aspect cure intact; no
fenced selector in scope.

## 3. Verification (logs in `inc177-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1150/0** (+5 J-embedded-cap; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc176 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc176 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN** — ports 3120/3121 occupied other-lane, not killed, retry owed (Inc172 cleared both) |
| Gate posture probe | **NOT RUN** — same ports, same run owed |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
embedded-content pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–177.

Files changed (globals.css, journey harness, this report).
`inc177-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc177 landed locally (isolated tree, no push/merge/deploy):
embedded-content column cap cure — 4 iframe / 2 audio surfaces,
no global rule covered either kind and the cap existed only as
inline width: 100% each author remembered, so an unscoped frame
or audio control kept its UA default width and could overflow a
narrow column; one rule states the column cap for both kinds
(inline widths/borders intact), no Kids selector edited;
journey 1150/0, data unchanged; tsc 0, changed ESLint harness 0,
whole ESLint 112 same as Inc176, build 558/558 config restored,
smoke 19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121
occupied other-lane retry owed (Inc172 cleared both).
Browser/device/screen-reader NOT TESTED; Slappy2 owed
Inc11–177."

## 5. Filed, not cured

Embedded-content column cap closed at source/build grain.
Inc176 §5 remainder otherwise carried: browser proof of framed
sandbox behavior, a forced root-layout crash, real High
Contrast, more-contrast, reduced-transparency, touch-device,
hybrid-device, sticky-hover, inverted-colors, autofill,
native-control, caption, invalid-state, placeholder,
disclosure, disabled-state, textarea-resize, form-control
font, media aspect, and now embedded-content passes owed with
the real-browser pass; roster assign/tab-map invalid paint and
out-of-scope placeholder paint filed (out-of-scope surfaces);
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
