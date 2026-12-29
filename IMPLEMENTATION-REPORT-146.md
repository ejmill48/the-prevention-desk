# Implementation Report 146 — Non-search enterKeyHint cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `bc00d99`
(Increment 145, journey 987/0) verified first-hand before any edit.
Class from Inc145 §5 filed remainder (Inc137 §5 list:
"enterKeyHint non-search"), verified first-hand before curing.
Local-only; no push/merge/deploy. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids Corner
entangled filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census (`inc146-logs/census-before.txt`): exactly **3**
`enterKeyHint` attributes estate-wide, all `"search"`
(LibraryClient, LearnerSearch, CollectionDetailClient). The
single-purpose submit forms — auth, email capture, dispatch
draft, delete confirmation — carried **0**, so mobile keyboards
showed a generic return key instead of the action the Enter key
actually performs. Multi-field profile/signup/application forms
excluded: per-field next/go sequencing there needs its own pass,
filed §5.

## 2. Cure — keyboard action matches Enter action

Attribute-only, 11 inputs across 7 files, no copy/logic change:

- `"go"`: forgot-password email, Sprint waitlist email, Desk
  List email, delete-confirmation email, login password, both
  reset-form confirm fields (7).
- `"next"`: login email, both reset-form new-password fields (3).
- `"send"`: Talk to Dispatch draft input (1) — attribute only;
  the tutor stays dark, nothing enabled.

Journey pins J-enterkey-hint (+5, none weakened). Census after
(`inc146-logs/census-after.txt`): in-scope hints **0 → 11/11**;
search hints untouched.

## 3. Verification (logs in `inc146-logs/`)

| Check | Result |
|---|---|
| Journey battery | **992/0** (+5 J-enterkey-hint; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0, ALL CHECKS PASSED |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc145 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 1 pre-existing error (SprintWaitlistForm set-state-in-effect, line 27, untouched by this diff) |
| ESLint whole-estate | **112 problems**, same count as Inc145 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only).
Slappy2 acceptance owed Inc11–146.

Files changed (7 form files + journey harness + this report).
`inc146-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc146 landed locally (isolated tree, no push/merge/deploy):
non-search enterKeyHint cure — 11 inputs across auth/capture/
dispatch/delete forms hint go/next/send matching the Enter
action, journey 992/0, data unchanged; tsc 0, whole ESLint 112
same as Inc145, build 558/558 config restored, smoke 19/0,
prerender 17/0, leak/gate NOT RUN ports 3120/3121 occupied retry
owed. Browser/device/screen-reader NOT TESTED; Slappy2 owed
Inc11–146."

## 5. Filed, not cured

Inc145 §5 remainder carried whole minus enterKeyHint non-search
(this increment); multi-field form enterKeyHint sequencing
(signup/profile/application) filed for its own pass; iframe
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
