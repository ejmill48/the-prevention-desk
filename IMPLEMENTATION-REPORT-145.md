# Implementation Report 145 — Reorder end-of-list + spoken confirmation cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `ac8915a`
(Increment 144, journey 982/0) verified first-hand before any edit.
Class from Inc144 §5 filed remainder (Inc137 §5 list:
"reorder end-of-list no-ops + spoken move-confirmation"),
verified first-hand before curing. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives /
12 lessons / 0 tree bodies — three grains, never collapsed),
pricing DEFERRED, scoredSimulationEligible:false, Talk to
Dispatch dark, ERG quarantine fenced, Kids Corner entangled
filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census (`inc145-logs/census-before.txt`): exactly **2**
reorder surfaces estate-wide — `components/OccupancyWorked.tsx`
rank phase and `components/QuizEngine.tsx` order items.
QuizEngine already disabled end-of-list buttons; OccupancyWorked
did not (first-row ↑ and last-row ↓ stayed enabled and silently
no-opped in `move()`). Neither surface announced a completed
move: the row order changed visually, a screen-reader user got
no confirmation of the new position.

## 2. Cure — disabled ends + announced position

- `components/OccupancyWorked.tsx`: ↑ disabled at idx 0, ↓
  disabled at last row; `move()` now computes from current
  ranking and sets a `moveNote` — `Moved "<name>" to position
  N of M.` — rendered in a visible `role="status"` /
  `aria-live="polite"` line under the list.
- `components/QuizEngine.tsx`: end-of-list disabled state
  retained exactly; both `moveOrder` (buttons) and `dropOrder`
  (drag) set the same `Moved "<option>" to position N of M.`
  note, appended to the existing `aria-live="polite"`
  instruction line. Scoring, engagement (`orderTouched`),
  locking, and instruction copy retained exactly.
- Kids/ERG files unedited. Journey pins J-reorder-confirm
  (+5, none weakened).

Census after (`inc145-logs/census-after.txt`): end-of-list
no-op buttons **2 → 0**; spoken move confirmation **0 → 2/2**
surfaces.

## 3. Verification (logs in `inc145-logs/`)

| Check | Result |
|---|---|
| Journey battery | **987/0** (+5 J-reorder-confirm; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0, ALL CHECKS PASSED |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc144 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | OccupancyWorked 0; QuizEngine 1 pre-existing error (react-hooks/refs, verified present at baseline via stash) |
| ESLint whole-estate | **112 problems**, same count as Inc144 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only).
Slappy2 acceptance owed Inc11–145.

Files changed (OccupancyWorked + QuizEngine + journey harness
+ this report). `inc145-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc145 landed locally (isolated tree, no push/merge/deploy):
reorder end-of-list + spoken confirmation cure — OccupancyWorked
↑/↓ disabled at list ends, both reorder surfaces announce
'Moved … to position N of M' via aria-live, journey 987/0, data
unchanged; tsc 0, whole ESLint 112 same as Inc144, build 558/558
config restored, smoke 19/0, prerender 17/0, leak/gate NOT RUN
ports 3120/3121 occupied retry owed. Browser/device/screen-reader
NOT TESTED; Slappy2 owed Inc11–145."

## 5. Filed, not cured

Inc144 §5 remainder carried whole minus reorder end-of-list
no-ops + spoken move-confirmation (this increment); iframe
sandbox tokens filed (scripted same-origin players, needs
design pass); autoplay-without-muted and div onClick
verified-stale classes carried as filed. Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
