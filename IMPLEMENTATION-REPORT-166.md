# Implementation Report 166 — Inverted-colors support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `eaa8e9e`
(Increment 165, journey 1090/0) verified first-hand before any edit.
Inc165 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover passes; decorative
sticky color/shadow hovers design sweep; manifest splash color and
landscape insets design/device-gated; string/helper/computation
dates filed; decorative scene/plate palette remapping, weave/radial
glows, hover tint washes, crossword/word-search grid-cell sizing
and prefers-contrast: less design-gated; Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9
policy/Eric-gated) is not executable in this lane and stays filed.
This increment takes the next executable class verified first-hand:
inverted-colors support. Local-only; no push/merge/deploy.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152
tree grain (416 objectives / 12 lessons / 0 tree bodies — three
grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG
quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: `inverted-colors` occurs **zero** times
estate-wide (app, components, lib), against **42** `<img>`
surfaces (hero/career photos, schematic plates, emblems, lab art,
track art) and **3** `<video>` surfaces (HeroFilm,
FlowMediaPlayer, SignInFilmPopup). Under OS color inversion
(e.g. Smart Invert) the whole page inverts, media included:
photographs render as negatives and plate colors flip meaning,
with no author handling. No existing `img`/`video` filter rule
conflicts (the sheet's only element filters are Kids emoji/truck
class rules, higher specificity, untouched).

Filed with reason, not cured here: the Inc165 §5 remainder above,
unchanged; inline schematic-SVG inversion handling — currentColor
icons should invert with text, schematic scenes are a design
judgment; `any-hover` hybrid sticky-hover widening — would still
hover lifts for mouse users on touchscreen laptops, design
tradeoff; `prefers-reduced-data` and `display-mode` — no
data-heavy decorative asset or install-prompt surface verified
to gate.

## 2. Cure — one media-scoped block, globals.css only

One `@media (inverted-colors: inverted)` block appended to
globals.css: `img, video { filter: invert(1); }` — exactly
cancelling the OS inversion so media renders in its authored
colors. Inline SVG deliberately excluded. Non-inverted rendering
untouched; no copy, layout, logic, or content changed; no Kids
selector or content edited (global media handling only).

Journey pins J-inverted (+5, none weakened): exactly one
inverted-colors block; img/video re-invert; SVG excluded; invert
rule exists once inside the query only; non-inverted rendering
and prior media cures intact.

## 3. Verification (logs in `inc166-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1095/0** (+5 J-inverted; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc165 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc165 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
inverted-colors (Smart Invert) pass is owed with the real-browser
pass. Slappy2 acceptance owed Inc11–166.

Files changed (globals.css, journey harness, this report).
`inc166-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc166 landed locally (isolated tree, no push/merge/deploy):
inverted-colors support cure — inverted-colors zero estate-wide
against 42 img and 3 video surfaces, so OS color inversion
rendered photos as negatives and flipped plate colors; one
@media (inverted-colors: inverted) block re-inverts img/video to
authored colors, SVG excluded, non-inverted rendering untouched;
journey 1095/0, data unchanged; tsc 0, changed ESLint harness 0,
whole ESLint 112 same as Inc165, build 558/558 config restored,
smoke 19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121
occupied other-lane retry owed (Inc157 cleared both).
Browser/device/screen-reader NOT TESTED; Slappy2 owed Inc11–166."

## 5. Filed, not cured

Inverted-colors media handling closed at source/build grain.
Inc165 §5 remainder otherwise carried: browser proof of framed
sandbox behavior, a forced root-layout crash, real High Contrast,
more-contrast, reduced-transparency, touch-device, hybrid-device,
sticky-hover, and now inverted-colors passes owed with the
real-browser pass; decorative sticky color/shadow hovers and
inline schematic-SVG inversion filed for a design sweep;
any-hover hybrid widening filed as a design tradeoff;
prefers-reduced-data/display-mode filed, no surface verified to
gate; manifest `background_color` #E8ECF0 vs carbon `--paper`
splash mismatch — visual identity, Eric/design-gated; landscape
side-notch insets unused — device pass to judge;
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
