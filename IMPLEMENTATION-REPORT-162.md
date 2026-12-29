# Implementation Report 162 — Prefers-reduced-transparency support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `fb24003`
(Increment 161, journey 1070/0) verified first-hand before any edit.
Inc161 §5 remainder (browser proof incl. forced root-layout crash,
real High Contrast and more-contrast passes; manifest splash color
and landscape insets design/device-gated; string/helper/computation
dates filed; decorative scene/plate palette remapping and
prefers-contrast: less design-gated; Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9 policy/Eric-gated)
is not executable in this lane and stays filed. This increment takes
the next executable class verified first-hand:
prefers-reduced-transparency support. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: `prefers-reduced-transparency` occurs **zero**
times estate-wide (app, components, lib, globals.css, scripts). A
user who explicitly asks the OS for reduced transparency therefore
received every translucent surface unchanged. Measured surfaces:

1. **Card ground** — `--pocket` gradient stops at .93/.945 alpha,
   16 `var(--pocket)` consumers in globals.css (cards, fc-pick,
   fc-face, labmodel, doors): page texture showed through every
   card.
2. **Hero glass** — `.hero-card` rgba(255,255,255,.08) with
   `backdrop-filter: blur(2px)` (the estate's only backdrop
   filter); `.hcred`/`.hero-free` at .05 alpha, `.hero-proof`
   gradient .22/.03, `.social-chip` .04, `.costs-carbon
   .cost-group` pocket-alpha gradient — all text-bearing.
3. **Scrim** — `.tutor-scrim` rgba(32,38,45,.38): the page behind
   the drawer stayed legible through it.
4. **Feedback tints** — `.optbtn.right`/`.wrong`, `.form-ok`/
   `.form-error` at .16 alpha over the translucent pocket.

Filed with reason, not cured here: decorative weave/radial glows
and hover/state tint washes (design-gated), and the Inc161 §5
remainder above.

## 2. Cure — one media-scoped block, globals.css only

A single `@media (prefers-reduced-transparency: reduce)` block
appended to `app/globals.css`. `--pocket` stops go opaque at the
same hues (rgb(24,25,31) → rgb(17,18,22)), lifting every consumer
at once; hero glass/panels and cost groups take the solid
`--surface` ground with backdrop blur removed; the scrim deepens
to .85 alpha; right/wrong/form feedback tints double to .32 alpha
so state reads without see-through. Normal-mode rendering is
byte-for-byte the prior cascade outside the media query; no copy,
layout, logic, or content changed.

Journey pins J-reduced-transparency (+5, none weakened): exactly
one block; pocket opaque with normal token intact; glass/panels
solid with blur removed; scrim deepens; feedback tints double.

## 3. Verification (logs in `inc162-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1075/0** (+5 J-reduced-transparency; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc161 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc161 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
reduced-transparency pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–162.

Files changed (globals.css, journey harness, this report).
`inc162-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc162 landed locally (isolated tree, no push/merge/deploy):
prefers-reduced-transparency support cure — zero
prefers-reduced-transparency rules estate-wide, so an explicit
reduced-transparency request got every translucent surface
(--pocket card gradient .93/.945 alpha, 16 consumers; hero-card
glass .08 alpha + backdrop blur; hero panels .03–.22; tutor scrim
.38; feedback tints .16); one media-scoped block makes pocket
opaque at same hues, glass/panels solid --surface with blur
removed, scrim .85, feedback tints .32, normal mode untouched;
journey 1075/0, data unchanged; tsc 0, changed ESLint harness 0,
whole ESLint 112 same as Inc161, build 558/558 config restored,
smoke 19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121
occupied other-lane retry owed (Inc157 cleared both).
Browser/device/screen-reader NOT TESTED; Slappy2 owed Inc11–162."

## 5. Filed, not cured

Prefers-reduced-transparency class closed at source/build grain
for the pocket/glass/panel/scrim/feedback surfaces above. Inc161
§5 remainder otherwise carried: browser proof of framed sandbox
behavior, a forced root-layout crash, real High Contrast,
more-contrast, and now reduced-transparency passes owed with the
real-browser pass; manifest `background_color` #E8ECF0 vs carbon
`--paper` splash mismatch — visual identity, Eric/design-gated;
landscape side-notch insets unused — device pass to judge;
string-context/helper/computation dates filed; decorative
scene/plate palette remapping, weave/radial glows, hover tint
washes, and `prefers-contrast: less` design-gated. Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02, plate
E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
