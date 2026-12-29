# Implementation Report 160 — Forced-colors (High Contrast) support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `7f0596d`
(Increment 159, journey 1060/0) verified first-hand before any edit.
Inc159 §5 remainder (browser proof incl. forced root-layout crash;
manifest splash color and landscape insets design/device-gated;
string/helper/computation dates filed; Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9
policy/Eric-gated) is not executable in this lane and stays filed.
This increment takes the next executable class verified first-hand:
forced-colors support. Local-only; no push/merge/deploy. Posture
unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids/teen surfaces
fenced unedited, seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: `forced-colors` / `forced-color` occur **zero**
times estate-wide (app, components, lib, globals.css). In
forced-colors mode (Windows High Contrast and equivalents) the
browser strips author backgrounds and box-shadows and forces
text/border colors to the user's system palette. Three things
this sheet conveys by fill alone therefore disappeared:

1. **Button boundaries** — `.btn` and `.gbtn` are `border: 0`
   with a colored fill and shadow; a link-styled `.btn` read as
   bare text with no button boundary at all.
2. **Selected/current state** — `[aria-pressed="true"]` (147
   sites), `[aria-current="page"]`, `.optbtn.picked`,
   `.labseg.on`, and `.runmap-cell.current` are tint +
   border-color only; the tint is stripped and every border
   forces to the same system color, so the chosen option was
   visually indistinguishable. AT still received the state;
   sighted High Contrast users did not.
3. **Feedback and bars** — `.optbtn.right` / `.wrong` (and the
   `.tei-order-row` pair) differ only by green-vs-ember tint and
   border color, both forced to one color; `.timerbar` and
   `.domain-track` with their fills are background-only and
   vanished whole.

Filed with reason, not cured here: decorative scene art and
plate/player surfaces whose meaning is carried by image content
(forced-colors leaves images alone; any palette remapping there
is design-gated), and the manifest splash/landscape items
already filed in Inc158 §5.

## 2. Cure — one media-scoped block, globals.css only

A single `@media (forced-colors: active)` block appended to
`app/globals.css`, using outlines (no layout shift) in system
colors: `.btn`/`.gbtn` gain a 1px `ButtonText` boundary;
pressed/current/picked/on/current-cell state gains a 2px
`Highlight` outline; right keeps solid `Highlight` while wrong
takes 2px dashed `CanvasText`, so the pair stays distinct by
pattern, not hue; timer/domain tracks gain a `CanvasText`
border with a `Highlight` fill; `:focus-visible` outline color
is stated as `Highlight`. No `forced-color-adjust: none`
anywhere — the user's palette is never overridden. Normal-mode
rendering is byte-for-byte the prior cascade outside the media
query; no copy, layout, logic, or content changed.

Journey pins J-forced-colors (+5, none weakened): exactly one
block and no palette override; button boundary; state outline;
right/wrong pattern split; bars plus normal-mode `.btn` intact.

## 3. Verification (logs in `inc160-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1065/0** (+5 J-forced-colors; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | ALL CHECKS PASSED |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc159 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **0 problems** |
| ESLint whole-estate | **112 problems**, same count as Inc159 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — forced-colors
rendering is source/build-reasoned; a real High Contrast pass is
owed with the real-browser pass. Slappy2 acceptance owed
Inc11–160.

Files changed (globals.css, journey harness, this report).
`inc160-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc160 landed locally (isolated tree, no push/merge/deploy):
forced-colors (High Contrast) support cure — zero forced-colors
rules estate-wide, so button boundaries (border:0 + fill),
pressed/current/picked state (tint only), right/wrong feedback
(hue only), and timer/domain bars (background only) all vanished
in forced-colors mode; one media-scoped block adds system-color
outlines (ButtonText boundary, Highlight state, dashed-vs-solid
wrong/right, bordered track + Highlight fill), no
forced-color-adjust override, normal mode untouched; journey
1065/0, data unchanged; tsc 0, changed ESLint 0, whole ESLint 112
same as Inc159, build 558/558 config restored, smoke 19/0,
prerender 17/0, leak/gate NOT RUN ports 3120/3121 occupied
other-lane retry owed (Inc157 cleared both). Browser/device/
screen-reader NOT TESTED; Slappy2 owed Inc11–160."

## 5. Filed, not cured

Forced-colors class closed at source/build grain for the
chrome/state/feedback/bar surfaces above. Inc159 §5 remainder
otherwise carried: browser proof of framed sandbox behavior, a
forced root-layout crash, and now a real High Contrast pass owed
with the real-browser pass; manifest `background_color` #E8ECF0
vs carbon `--paper` splash mismatch — visual identity,
Eric/design-gated; landscape side-notch insets unused — device
pass to judge; string-context/helper/computation dates filed;
decorative scene/plate palette remapping design-gated. Kids
Corner move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
