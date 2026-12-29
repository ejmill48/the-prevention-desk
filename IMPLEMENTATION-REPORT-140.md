# Implementation Report 140 — Form accessible names cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `82da362`
(Increment 139, journey 957/0) verified first-hand before any edit.
Class from Inc139 §5 filed remainder ("form accessible names
(27)"), verified first-hand before curing. Local-only; no
push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, Kids Corner entangled filed not executed,
seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census, Kids/ERG fenced (`inc140-logs/census-before.txt`):
exactly **27** `<form>` estate-wide in-scope, **zero** carrying
`aria-label`/`aria-labelledby` — an unnamed form is not a landmark,
so screen-reader landmark/form navigation cannot distinguish or
jump to any of them (several pages carry multiple forms:
ProfessionalRecord 5, signup/reset-password/CollectionDetail 2
each). Zero forms in Kids/ERG files. Each label below mirrors the
form's own visible heading, strong lead, or submit action, read
first-hand per form — no invented names.

## 2. Cure — aria-label on every form

- `aria-label` added to all 27 forms across 20 files (auth:
  Reset your password / Log in / Set a new password ×2 / Before we
  start / Create your free account; profile: Entry Level
  Application, Your details, Practice Application, Resume Builder;
  components: Talk to Dispatch, Open a drill session, Add a
  pointer, Collection settings, New collection for this crew, Add
  persona, Delete my account confirmation, Add to my calendar,
  Your story, Your goal, Add a credential, Add a training date,
  Application log entry, Assign a roster seat, Join the Sprint
  Challenge waitlist, Join the Desk List, Plan a session).
- Attribute-only change; no handler, field, copy, or layout change;
  Kids/ERG files unedited; Talk to Dispatch naming does not enable
  it (still dark).
- Journey pins J-form-names (+5, none weakened): login, signup,
  delete-account, ProfessionalRecord 5/5, estate 27/27 named,
  zero in Kids/ERG.

Census after (`inc140-logs/census-after.txt`): named forms
**0 → 27**, unnamed 27 → 0.

## 3. Verification (logs in `inc140-logs/`)

| Check | Result |
|---|---|
| Journey battery | **962/0** (+5 J-form-names; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc139 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 3 problems, all pre-existing in touched files (run-room 2 warnings, SprintWaitlistForm 1 error), none introduced |
| ESLint whole-estate | **112 problems, log identical to Inc139** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied** other-lane, not killed; owed port-free retry |
| Gate posture probe | **NOT RUN — port 3121 occupied** other-lane, not killed; owed port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/`.
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, HTTP-probe evidence only). Slappy2 acceptance
  owed Inc11–140.

Files changed (20 form files + journey harness + this report).
`inc140-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc140 landed locally (isolated tree, no push/merge/deploy):
form accessible names — census 27 forms, zero named; aria-label
mirroring each form's heading/action on all 27 across 20 files,
Kids/ERG unedited; 0→27, journey 962/0, data unchanged; tsc 0,
whole ESLint 112 identical Inc139, build 558/558 config restored,
smoke 19/0, prerender 17/0; leak/gate NOT RUN ports 3120/3121
occupied, owed retry. Browser/device/screen-reader NOT TESTED;
Slappy2 owed Inc11–140."

## 5. Filed, not cured

Inc139 §5 remainder carried whole minus form accessible names
(this increment); iframe sandbox tokens filed (scripted
same-origin players, needs design pass). Verified-stale this
pass, filed not cured: autoplay-without-muted (both autoPlay
videos are click-to-play with sound intended), div onClick
(flashcard flip is a documented pointer shortcut with Flip card
button as keyboard/AT path). Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
