# Implementation Report 148 — Capture-surface enterKeyHint sequencing cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `22c9cba`
(Increment 147, journey 997/0) verified first-hand before any edit.
Class from Inc147 §5 filed remainder ("other multi-field surfaces
outside signup/profile/application/resume (member dates,
professional record, roster, bureau/comp/training-plan captures)"),
verified first-hand before curing. Local-only; no push/merge/deploy.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152
tree grain (416 objectives / 12 lessons / 0 tree bodies — three
grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG
quarantine fenced, Kids Corner entangled filed not executed,
seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census (`inc148-logs/census-before.txt`): the six named
capture surfaces carried **0** `enterKeyHint` attributes, so mobile
keyboards showed a generic return key on every text field instead
of the sequencing action Enter performs. Text/email sites found:
member dates 1, professional record 8, roster 2, bureau 2, comp 2
— **15 sites**. Training-plan capture verified select/date only
(no text keyboard), so no hint is inert there and none was added.
Checkbox/date/select/textarea fields excluded on the same ground.
Inc146/Inc147 hints untouched.

## 2. Cure — keyboard action matches field sequence

Attribute-only, 15 attribute sites across 5 files, no copy/logic
change:

- Member dates (1): certification/training name `"next"` (kind
  select and date follow).
- Professional record (8): goal statement, credential
  name/issuer/number, training name, application
  department/position/next-step — all `"next"` (further fields
  follow each).
- Roster (2): student name and student email `"next"` (seat-title
  select follows).
- Bureau session capture (2): content family `"next"`, content
  reference `"go"` (submit follows).
- Comp personas (2): persona label and candidate name `"next"`
  (cert checkboxes and exam date follow).

Journey pins J-enterkey-captures (+6, none weakened). Census after
(`inc148-logs/census-after.txt`): in-scope hints **0 → 15/15
sites**; training-plan verified hint-free.

## 3. Verification (logs in `inc148-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1003/0** (+6 J-enterkey-captures; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0, ALL CHECKS PASSED |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc147 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, clean** |
| ESLint whole-estate | **112 problems**, same count as Inc147 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only).
Slappy2 acceptance owed Inc11–148.

Files changed (5 component files + journey harness + this report).
`inc148-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc148 landed locally (isolated tree, no push/merge/deploy):
capture-surface enterKeyHint sequencing cure — member dates 1,
professional record 8, roster 2, bureau family next/reference go,
comp 2 (15 sites; training-plan select/date only, no inert hint),
journey 1003/0, data unchanged; tsc 0, changed ESLint clean, whole
ESLint 112 same as Inc147, build 558/558 config restored, smoke
19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121 occupied
retry owed. Browser/device/screen-reader NOT TESTED; Slappy2 owed
Inc11–148."

## 5. Filed, not cured

Inc147 §5 remainder carried whole minus the named capture
surfaces (this increment); remaining text-input surfaces outside
the Inc146–148 census (background packet, gift, flag-question,
miss-journal entry, calculators and other capture/tool faces)
filed for their own census pass; iframe sandbox tokens filed
(scripted same-origin players, needs design pass);
autoplay-without-muted and div onClick verified-stale classes
carried as filed. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
