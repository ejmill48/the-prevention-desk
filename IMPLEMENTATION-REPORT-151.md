# Implementation Report 151 — Disabled-only busy-button aria-busy cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `7557d50`
(Increment 150, journey 1015/0) verified first-hand before any edit.
Class from the Inc133 §5 filed remainder carried through Inc150 §5
("busy buttons disabled-only (~100)"), verified first-hand before
curing; Inc150 §5's own remainder (browser proof of framed sandbox
behavior; policy/Eric-gated items) is not executable in this lane
and stays filed. Local-only; no push/merge/deploy. Posture
unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids Corner entangled
filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

Brace-balanced JSX census of every `<button>` in `app/` +
`components/` (Kids/ERG fenced): **94 buttons disabled by a
busy-family state** (`busy`/`checkBusy`/`reviewBusy`/`submitting`/
`deleting`/`saving`/`phase === "saving"`); **47 already carried
`aria-busy`** (the Inc132/133 label-swap cure), **47 disabled-only**
across 20 files carried none — a screen-reader user got a disabled
button with no busy state announced. New-tab announcement and
external same-tab `rel` classes from the same remainder re-checked
verified-cured (14/14 `_blank` links announce; external anchors
carry `noopener noreferrer`), no cure owed there.

## 2. Cure — aria-busy mirrors the disabling state

Attribute-only, 47 sites across 20 files, no copy/logic change:
`aria-busy={busy}` (or the site's own busy variable —
`deleting`, `phase === "saving"`) added beside the existing
`disabled` on every disabled-only busy button, matching the
Inc132/133 pattern exactly. Buttons disabled for non-busy reasons
(selection state, position, locks) untouched; Kids/ERG unedited.

Journey pins J-busy-disabled (+5, none weakened): estate census
94/94 busy-disabled buttons carry aria-busy, ReviewerSection 8/8,
OralBoardRecorder saving-phase 3/3, DeleteAccount, Kids/ERG
unedited.

## 3. Verification (logs in `inc151-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1020/0** (+5 J-busy-disabled; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc150 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 3 problems, all pre-existing on untouched lines (run-room `window.location` ×2, FieldModeDrills set-state-in-effect) |
| ESLint whole-estate | **112 problems**, same count as Inc150 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only) — in
particular aria-busy announcement behavior is source-reasoned, not
screen-reader-proven. Slappy2 acceptance owed Inc11–151.

Files changed (20 page/component files + journey harness + this
report). `inc151-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc151 landed locally (isolated tree, no push/merge/deploy):
disabled-only busy-button aria-busy cure — census 94 busy-disabled
buttons, 47 already busied (Inc132/133), 47 disabled-only across 20
files cured attribute-only mirroring the disabling state; journey
1020/0, data unchanged; tsc 0, changed ESLint 3 pre-existing
untouched-line problems, whole ESLint 112 same as Inc150, build
558/558 config restored, smoke 19/0, prerender 17/0, leak/gate NOT
RUN ports 3120/3121 occupied retry owed. Browser/device/screen-reader
NOT TESTED; Slappy2 owed Inc11–151."

## 5. Filed, not cured

Busy-button class closed at source grain (94/94); busy-state
announcement timing and status announcement timing on insertion
remain filed. Inc150 §5 remainder otherwise carried: browser proof
of framed sandbox behavior owed with the real-browser pass. Kids
Corner move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
