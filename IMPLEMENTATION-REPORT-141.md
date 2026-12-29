# Implementation Report 141 — Fragment target focus cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `9cb415e`
(Increment 140, journey 962/0) verified first-hand before any edit.
Class from Inc140 §5 filed remainder ("other fragment targets
(28)"), verified first-hand before curing. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids Corner entangled filed not executed,
seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census, Kids/ERG fenced (`inc141-logs/census-before.txt`):
exactly **28** literal fragment links (`href="#…"`) naming **26**
unique ids estate-wide. Of their targets: `#main-content` already
carried `tabIndex={-1}` (Inc128 skip-link cure); `#examDate` is a
native date input (2 sites, focusable by construction); 2 targets
sit in Kids Corner (`lesson-plans`, `take-home`) — fenced,
unedited. The remaining **22** in-scope targets (sections, an h2,
divs, an article) carried no tabIndex — fragment navigation
scrolled to them but keyboard/screen-reader focus stayed at the
link, so the next Tab press jumped back to the top of the page
order instead of continuing from the target.

## 2. Cure — tabIndex={-1} on every in-scope target

- `tabIndex={-1}` added immediately after the id on all 22
  targets across 11 files (pricing after-you-buy; departments
  bureau-plan/crew-readiness/purchasing; homepage
  certifications/qotd; EditionTab edition-tab; GuardianWelcomeNote
  guardian-note; lab lab-casebook/lab-officers/lab-play/lab-today;
  qotd look-out; MissDeck miss-deck; profile my-study + five
  room-* sections; training-officer officer-development;
  interviews practice-set). Programmatic-focus only: -1 keeps
  every target out of the Tab order; no layout, copy, or handler
  change; Kids/ERG files unedited.
- Two Inc94 journey pins tightened to the new exact strings
  (qotd article, room-library section) — stricter, none weakened.
- Journey pins J-fragment-focus (+5, none weakened):
  certifications, my-study, lab-today, main-content retained,
  estate 23 tabIndex targets + examDate native, Kids fenced 2.

Census after (`inc141-logs/census-after.txt`): in-scope focusable
targets **1 → 23** (plus examDate native); Kids 2 unchanged.

## 3. Verification (logs in `inc141-logs/`)

| Check | Result |
|---|---|
| Journey battery | **967/0** (+5 J-fragment-focus; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | ALL CHECKS PASSED (46/0 class) |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc140 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, zero problems** |
| ESLint whole-estate | **112 problems, log identical to Inc140** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NO LEAKS FOUND** (ports 3120/3121 free this pass; static 8,727 files, served 168 responses) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** |

Leak/gate clearance also discharges the Inc124–131, Inc133–140
port-owed retries at current HEAD. **No content bytes changed**:
`git status` clean under `webapp/data/`.
**Browser/real-device/screen-reader NOT TESTED** (source,
harness, build, HTTP-probe evidence only). Slappy2 acceptance
owed Inc11–141.

Files changed (11 target files + journey harness + this report).
`inc141-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc141 landed locally (isolated tree, no push/merge/deploy):
fragment target focus — census 28 links/26 ids, 22 in-scope targets
without tabIndex; tabIndex={-1} on all 22 across 11 files, Kids 2
fenced, examDate native; 1→23 focusable, journey 967/0, data
unchanged; tsc 0, changed ESLint 0, whole ESLint 112 identical
Inc140, build 558/558 config restored, smoke 19/0, prerender 17/0,
leak NO LEAKS + gate ALL POSTURES cleared (ports free).
Browser/device/screen-reader NOT TESTED; Slappy2 owed Inc11–141."

## 5. Filed, not cured

Inc140 §5 remainder carried whole minus other fragment targets
(this increment); iframe sandbox tokens filed (scripted
same-origin players, needs design pass); autoplay-without-muted
and div onClick verified-stale classes carried as filed. Kids
Corner move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
