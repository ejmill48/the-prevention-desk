# Implementation Report 163 — Coarse-pointer target-size support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `373bcba`
(Increment 162, journey 1075/0) verified first-hand before any edit.
Inc162 §5 remainder (browser proof incl. forced root-layout crash,
real High Contrast / more-contrast / reduced-transparency passes;
manifest splash color and landscape insets design/device-gated;
string/helper/computation dates filed; decorative scene/plate
palette remapping, weave/radial glows, hover tint washes and
prefers-contrast: less design-gated; Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9 policy/Eric-gated)
is not executable in this lane and stays filed. This increment takes
the next executable class verified first-hand:
coarse-pointer target-size support. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: `pointer: coarse` and `hover: none` occur
**zero** times estate-wide (app, components, lib, globals.css).
A touch user therefore received fine-pointer target sizes
unchanged. The estate standard is `--tap: 44px`; measured
sub-standard interactive surfaces:

1. **Citation chip** — `.cb-chip` at 0.78rem/1.5 line-height with
   1px vertical padding measures ~23px tall, roughly half the
   standard; it is a real external-citation link
   (components/CitationLinks.tsx).
2. **Goal/door chips** — `.qchip` (homepage goal nav) and
   `.minidoor` both stand at 42px min-height.
3. **Run-map cells** — `.runmap-cell` at 40×40px.
4. **Word-plus summary** — 40px min-height at phone widths
   (≤640px rule), exactly where coarse pointers dominate.

Filed with reason, not cured here: crossword/word-search grid
cells (`.xw`/`.ws`, 24–30px) — enlarging breaks grid geometry,
design-gated; hover rules are decorative-only estate-wide (71
`:hover` rules, no content reveal), so no hover-none cure is
owed; and the Inc162 §5 remainder above.

## 2. Cure — one media-scoped block, globals.css only

A single `@media (pointer: coarse)` block appended to
`app/globals.css`. Inside it `.cb-chip` becomes inline-flex with
`min-height: var(--tap)` and 8px block padding; `.qchip` and
`.minidoor` lift to `var(--tap)`; `.runmap-cell` lifts to
`var(--tap)` on both axes; `.word-plus summary` lifts to
`var(--tap)`. Fine-pointer rendering is byte-for-byte the prior
cascade outside the media query; no copy, layout, logic, or
content changed.

Journey pins J-coarse-pointer (+5, none weakened): exactly one
block; citation chip reaches standard with fine-pointer rule
intact; qchip/minidoor lift; runmap lifts both axes; word-plus
lifts with `--tap` token at 44px.

## 3. Verification (logs in `inc163-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1080/0** (+5 J-coarse-pointer; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc162 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc162 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied other-lane, not killed, retry owed** (Inc157 cleared NO LEAKS at `d3c86c7`) |
| Gate posture probe | **NOT RUN — port 3121 occupied other-lane, not killed, retry owed** (Inc157 cleared ALL POSTURES at `d3c86c7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
touch-device pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–163.

Files changed (globals.css, journey harness, this report).
`inc163-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc163 landed locally (isolated tree, no push/merge/deploy):
coarse-pointer target-size support cure — zero pointer media rules
estate-wide, so touch users got fine-pointer sizes (citation
.cb-chip ~23px, .qchip/.minidoor 42px, .runmap-cell 40px,
.word-plus summary 40px phone) against the --tap 44px standard;
one @media (pointer: coarse) block lifts all five to --tap,
fine-pointer rendering untouched, crossword/word-search grid
cells filed design-gated; journey 1080/0, data unchanged; tsc 0,
changed ESLint harness 0, whole ESLint 112 same as Inc162, build
558/558 config restored, smoke 19/0, prerender 17/0, leak/gate
NOT RUN ports 3120/3121 occupied other-lane retry owed (Inc157
cleared both). Browser/device/screen-reader NOT TESTED; Slappy2
owed Inc11–163."

## 5. Filed, not cured

Coarse-pointer class closed at source/build grain for the five
surfaces above. Inc162 §5 remainder otherwise carried: browser
proof of framed sandbox behavior, a forced root-layout crash,
real High Contrast, more-contrast, reduced-transparency, and now
touch-device passes owed with the real-browser pass; manifest
`background_color` #E8ECF0 vs carbon `--paper` splash mismatch —
visual identity, Eric/design-gated; landscape side-notch insets
unused — device pass to judge; string-context/helper/computation
dates filed; decorative scene/plate palette remapping,
weave/radial glows, hover tint washes, crossword/word-search
grid-cell sizing, and `prefers-contrast: less` design-gated.
Kids Corner move/root, F2/F3, seating/bank-of-record, pricing,
R-02, plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
