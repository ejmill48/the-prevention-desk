# Implementation Report 169 — Caption-cue support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `196448d`
(Increment 168, journey 1105/0) verified first-hand before any edit.
Inc168 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors /
autofill / native-control passes; decorative sticky color/shadow
hovers and inline schematic-SVG inversion design sweep; any-hover
hybrid widening design tradeoff; prefers-reduced-data/display-mode
no surface verified to gate; caret-color on plain fields and
field-sizing textareas design-gated; manifest splash color and
landscape insets design/device-gated; string/helper/computation
dates filed; decorative scene/plate palette remapping, weave/radial
glows, hover tint washes, crossword/word-search grid-cell sizing
and prefers-contrast: less design-gated; Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9
policy/Eric-gated) is not executable in this lane and stays filed.
This increment takes the next executable class verified
first-hand: caption-cue support. Local-only; no push/merge/deploy.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152
tree grain (416 objectives / 12 lessons / 0 tree bodies — three
grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG
quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: three `<video>` surfaces estate-wide, each
carrying a captions `<track>` — hero film (`HeroFilm.tsx`),
sign-in film (`SignInFilmPopup.tsx`), and the Flow media player
(`FlowMediaPlayer.tsx`, descriptive scene captions) — against
zero `::cue` rules in globals.css. Captions therefore rendered
UA-default paint and type over the films, with no house ground
guaranteeing legibility over bright frames. Adjacent classes
checked and already handled or surfaceless: `scroll-padding-top`
present at three breakpoints (anchor targets clear the sticky
header); the two file inputs are `display:none` behind house
buttons (no `::file-selector-button` surface); no `<dialog>`,
`<progress>`, or `<meter>` surfaces exist.

Filed with reason, not cured here: the Inc168 §5 remainder
above, unchanged; `::cue-region` styling — no region-positioned
cues verified in the caption files; caption font-size scaling —
UA sizing respects user caption preferences and is left alone.

## 2. Cure — one caption-cue rule, globals.css only

One rule appended to globals.css: `video::cue` seats captions on
a near-opaque house ink ground (`rgba(13, 14, 17, 0.88)`, the
`--ink` value) with `var(--ink-hi)` text in `var(--font-body)`
at line-height 1.4. No sizing, layout, copy, logic, or content
changed; non-caption rendering untouched. Kids surfaces fenced
unedited — this is global caption handling, no Kids selector or
content changed.

Journey pins J-cue (+5, none weakened): exactly one
`video::cue` rule; near-opaque ink ground; ink-hi body type;
multi-line line-height; no Kids selector in scope and accent
cure intact.

## 3. Verification (logs in `inc169-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1110/0** (+5 J-cue; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc168 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc168 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
caption pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–169.

Files changed (globals.css, journey harness, this report).
`inc169-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc169 landed locally (isolated tree, no push/merge/deploy):
caption-cue support cure — three video surfaces carry caption
tracks (hero film, sign-in film, Flow media player) against zero
::cue rules, so captions rendered UA-default paint/type over the
films; one video::cue rule seats captions on near-opaque house
ink ground with ink-hi body type, no Kids selector edited;
journey 1110/0, data unchanged; tsc 0, changed ESLint harness 0,
whole ESLint 112 same as Inc168, build 558/558 config restored,
smoke 19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121
occupied other-lane retry owed (Inc157 cleared both).
Browser/device/screen-reader NOT TESTED; Slappy2 owed Inc11–169."

## 5. Filed, not cured

Caption-cue handling closed at source/build grain.
Inc168 §5 remainder otherwise carried: browser proof of framed
sandbox behavior, a forced root-layout crash, real High Contrast,
more-contrast, reduced-transparency, touch-device, hybrid-device,
sticky-hover, inverted-colors, autofill, native-control, and now
caption passes owed with the real-browser pass; decorative sticky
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
