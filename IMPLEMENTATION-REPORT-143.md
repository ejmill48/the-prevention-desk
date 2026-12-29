# Implementation Report 143 — Error-boundary announcement/focus cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `e0b0f8d`
(Increment 142, journey 972/0) verified first-hand before any edit.
Class from Inc142 §5 filed remainder (Inc137 §5 list:
"error-boundary announcement/focus"), verified first-hand before
curing. Local-only; no push/merge/deploy. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids Corner
entangled filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census (`inc143-logs/census-before.txt`): exactly **2**
error boundaries estate-wide — `app/error.tsx` (segment) and
`app/global-error.tsx` (root layout) — and neither moved focus
or announced anything: no `useRef`, no `.focus()`, no
`role="alert"`, no `tabIndex` in either file. When a boundary
catches, it replaces the page the user was on; focus drops to
`<body>`, keyboard users restart Tab from the page top, and
screen-reader users get no announcement that the page failed —
the "That page hit a snag" heading is only found by hunting.

## 2. Cure — focus the heading on mount, both boundaries

- `app/error.tsx` and `app/global-error.tsx` only: heading is
  now the programmatic focus target (`ref` + `tabIndex={-1}`,
  out of the Tab order) and a mount effect focuses it, so the
  failure and its explanation are announced and the recovery
  doors ("Try again", "Back to the Station") are the next Tab
  stops. Focus alone carries the announcement — no `role=alert`
  added, avoiding a double announcement.
- No copy, layout, handler, or reporting change: heading words,
  lede, recovery buttons/links, and the fire-and-forget
  `/api/client-errors` reporting (segment + global) retained
  exactly. Kids/ERG files unedited.
- Journey pins J-error-focus (+5, none weakened): segment
  heading focused, global heading focused, no tabIndex 0,
  recovery doors retained, reporting + copy retained.

Census after (`inc143-logs/census-after.txt`): boundaries with
focused heading **0 → 2/2**.

## 3. Verification (logs in `inc143-logs/`)

| Check | Result |
|---|---|
| Journey battery | **977/0** (+5 J-error-focus; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0, ALL CHECKS PASSED |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc142 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, zero problems** |
| ESLint whole-estate | **112 problems, log identical to Inc142** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only;
focus behavior itself is source-pinned, not browser-observed).
Slappy2 acceptance owed Inc11–143.

Files changed (both error boundaries + journey harness + this
report). `inc143-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc143 landed locally (isolated tree, no push/merge/deploy):
error-boundary announcement/focus cure — both boundaries
(segment + global) focus their heading on mount, 0→2/2,
journey 977/0, data unchanged; tsc 0, changed ESLint 0, whole
ESLint 112 identical Inc142, build 558/558 config restored,
smoke 19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121
occupied retry owed. Browser/device/screen-reader NOT TESTED;
Slappy2 owed Inc11–143."

## 5. Filed, not cured

Inc142 §5 remainder carried whole minus error-boundary
announcement/focus (this increment); iframe sandbox tokens
filed (scripted same-origin players, needs design pass);
autoplay-without-muted and div onClick verified-stale classes
carried as filed. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
