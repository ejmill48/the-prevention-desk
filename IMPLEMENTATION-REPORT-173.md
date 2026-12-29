# Implementation Report 173 — Disabled-state support cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `05f675b`
(Increment 172, journey 1125/0) verified first-hand before any edit.
Inc172 §5 remainder (browser proof incl. forced root-layout crash;
real High Contrast / more-contrast / reduced-transparency /
touch-device / hybrid-device / sticky-hover / inverted-colors /
autofill / native-control / caption / invalid-state / placeholder /
disclosure passes; roster/tab-map invalid paint; out-of-scope
placeholder paint; training-officer authored "+" beside native
triangle; `:user-valid` success paint design-gated; decorative
sticky color/shadow hovers and inline schematic-SVG inversion
design sweep; any-hover hybrid widening design tradeoff;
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
first-hand: disabled-state support. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids/teen surfaces fenced unedited,
seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand: 211 `disabled=` attributes across 82 files,
but disabled cursor was stated only inside five scopes (`.btn`,
`.gbtn`, `.optbtn`, `.labmode`, `.session-load-notice-btn`).
Every other disabled control kept whatever cursor its enabled
class states — pointer on most button classes — so a control
that cannot act still read as clickable. One `aria-disabled`
usage estate-wide, already covered by the `.btn` rule.

Filed with reason, not cured here: the Inc172 §5 remainder
above, unchanged; global disabled dimming/opacity is a design
call (scoped scopes dim at .55–.7, `.optbtn` does not state
opacity), filed, not taken here — cursor only.

## 2. Cure — one rule, globals.css only

`button:disabled, input:disabled, select:disabled,
textarea:disabled { cursor: not-allowed; }` states the
affordance for every disabled control, the same cursor
`.btn`/`.gbtn`/`.labmode` already use. Higher-specificity
scoped rules keep their own choice (`.optbtn:disabled` and
`.session-load-notice-btn:disabled` stay `cursor: default`).
No dimming, sizing, layout, copy, logic, or content changed.
Kids surfaces fenced unedited — global disabled handling, no
Kids selector or content changed.

Journey pins J-disabled (+5, none weakened): selectors cover
button/input/select/textarea; not-allowed stated; scoped
default-cursor rules intact; `.btn` treatment intact; no
fenced selector in scope and disclosure cure intact.

## 3. Verification (logs in `inc173-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1130/0** (+5 J-disabled; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc172 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | harness **0 problems**; globals.css ignored-by-config warning only |
| ESLint whole-estate | **112 problems**, same count as Inc172 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN** — ports 3120/3121 occupied other-lane, not killed, retry owed (Inc172 cleared both) |
| Gate posture probe | **NOT RUN** — same ports, same run owed |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT TESTED**
(source, harness, build, HTTP-probe evidence only) — a real
disabled-state pass is owed with the real-browser pass.
Slappy2 acceptance owed Inc11–173.

Files changed (globals.css, journey harness, this report).
`inc173-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc173 landed locally (isolated tree, no push/merge/deploy):
disabled-state support cure — 211 disabled attributes across 82
files, but disabled cursor stated only in .btn/.gbtn/.optbtn/
.labmode/.session-load-notice-btn scopes, so every other disabled
control kept its enabled pointer cursor and read as clickable;
one rule states not-allowed for every disabled
button/input/select/textarea (scoped default-cursor rules intact
by specificity), no Kids selector edited; journey 1130/0, data
unchanged; tsc 0, changed ESLint harness 0, whole ESLint 112 same
as Inc172, build 558/558 config restored, smoke 19/0, prerender
17/0, leak/gate NOT RUN ports 3120/3121 occupied other-lane retry
owed (Inc172 cleared both). Browser/device/screen-reader NOT
TESTED; Slappy2 owed Inc11–173."

## 5. Filed, not cured

Disabled-state handling closed at source/build grain.
Inc172 §5 remainder otherwise carried: browser proof of framed
sandbox behavior, a forced root-layout crash, real High
Contrast, more-contrast, reduced-transparency, touch-device,
hybrid-device, sticky-hover, inverted-colors, autofill,
native-control, caption, invalid-state, placeholder,
disclosure, and now disabled-state passes owed with the
real-browser pass; roster assign/tab-map invalid paint and
out-of-scope placeholder paint filed (out-of-scope surfaces);
training-officer authored "+" beside native triangle —
suppression design-gated; global disabled dimming design-gated;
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
