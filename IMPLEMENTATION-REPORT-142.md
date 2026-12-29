# Implementation Report 142 — DeleteAccount autoFocus cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `3f882e7`
(Increment 141, journey 967/0) verified first-hand before any edit.
Class from Inc141 §5 filed remainder (Inc137 §5 list:
"DeleteAccount autoFocus"), verified first-hand before curing.
Local-only; no push/merge/deploy. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids Corner
entangled filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census (`inc142-logs/census-before.txt`): exactly **1**
`autoFocus` in the estate, on the DeleteAccount confirmation
email input. Opening the confirmation therefore moved focus
straight to the email field, past the "Are you sure you want to
give up on your career and goals?" warning — keyboard and
screen-reader users landed in the field without the warning
being announced, and closing via "Keep my account" dropped
focus to the page top (the opener had unmounted). Also verified
stale this pass, filed not cured: fragment scroll offset —
`html { scroll-padding-top }` already stands at 118/164/237px
across breakpoints in globals.css, so Inc141's new fragment
targets already clear the sticky header.

## 2. Cure — focus the warning, return focus on close

- `components/DeleteAccount.tsx` only: `autoFocus` removed;
  warning paragraph is now the programmatic focus target
  (`ref` + `tabIndex={-1}`, out of the Tab order) and an effect
  focuses it when the confirmation opens, so the warning is
  heard before the email field is reached by Tab.
- Closing returns focus to the "Delete my account…" opener
  (guarded so initial mount never steals focus).
- No copy, layout, handler, or deletion-logic change: typed-email
  match gate, busy state, error alert, and form accessible name
  (Inc140) all retained exactly. Kids/ERG files unedited.
- Journey pins J-delete-focus (+5, none weakened): no autoFocus,
  warning focus target, open-focus effect, opener return, estate
  autoFocus 0 with form name + typed-email gate retained.

Census after (`inc142-logs/census-after.txt`): estate autoFocus
**1 → 0**.

## 3. Verification (logs in `inc142-logs/`)

| Check | Result |
|---|---|
| Journey battery | **972/0** (+5 J-delete-focus; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0, ALL CHECKS PASSED |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc141 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, zero problems** |
| ESLint whole-estate | **112 problems, log identical to Inc141** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only;
focus behavior itself is source-pinned, not browser-observed).
Slappy2 acceptance owed Inc11–142.

Files changed (DeleteAccount + journey harness + this report).
`inc142-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc142 landed locally (isolated tree, no push/merge/deploy):
DeleteAccount autoFocus cure — sole estate autoFocus removed,
warning focused on open, focus returned to opener on close,
estate autoFocus 1→0, journey 972/0, data unchanged; tsc 0,
changed ESLint 0, whole ESLint 112 identical Inc141, build
558/558 config restored, smoke 19/0, prerender 17/0, leak/gate
NOT RUN ports 3120/3121 occupied retry owed. Browser/device/
screen-reader NOT TESTED; Slappy2 owed Inc11–142."

## 5. Filed, not cured

Inc141 §5 remainder carried whole minus DeleteAccount autoFocus
(this increment) and minus verified-stale fragment scroll
offset (scroll-padding-top already stands); iframe sandbox
tokens filed (scripted same-origin players, needs design
pass); autoplay-without-muted and div onClick verified-stale
classes carried as filed. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
