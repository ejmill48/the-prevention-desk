# Implementation Report 147 — Multi-field enterKeyHint sequencing cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `809430f`
(Increment 146, journey 992/0) verified first-hand before any edit.
Class from Inc146 §5 filed remainder ("multi-field form
enterKeyHint sequencing (signup/profile/application)"), verified
first-hand before curing. Local-only; no push/merge/deploy.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152
tree grain (416 objectives / 12 lessons / 0 tree bodies — three
grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG
quarantine fenced, Kids Corner entangled filed not executed,
seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census (`inc147-logs/census-before.txt`): the multi-field
forms Inc146 filed — signup, profile, practice-application,
resume — carried **0** `enterKeyHint` attributes, so mobile
keyboards showed a generic return key on every field instead of
the sequencing action (next field / continue) Enter performs.
Inc146's 14 hints (11 cured + 3 search) verified present and
untouched. Checkbox/date/month/select fields excluded: no text
keyboard, hint would be inert.

## 2. Cure — keyboard action matches field sequence

Attribute-only, 9 attribute sites across 4 files, no copy/logic
change:

- Signup (6): age-gate birthYear `"go"` (continue submit
  follows); name, email, parentEmail, password, confirm
  `"next"` (further fields follow each).
- Profile (1): displayName `"next"` (certifications, exam date,
  save follow).
- Practice-application (1 helper site): text helper hints
  `"next"` for every rendered text field; date/month types omit
  the hint (`undefined`).
- Resume (1 helper site): inputRow helper hints `"next"` for
  every rendered text field; date/month types omit the hint.

Journey pins J-enterkey-multi (+5, none weakened). Census after
(`inc147-logs/census-after.txt`): in-scope hints **0 → 9/9
sites**; Inc146/search hints untouched.

## 3. Verification (logs in `inc147-logs/`)

| Check | Result |
|---|---|
| Journey battery | **997/0** (+5 J-enterkey-multi; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0, ALL CHECKS PASSED |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc146 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, clean** |
| ESLint whole-estate | **112 problems**, same count as Inc146 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only).
Slappy2 acceptance owed Inc11–147.

Files changed (4 form files + journey harness + this report).
`inc147-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc147 landed locally (isolated tree, no push/merge/deploy):
multi-field enterKeyHint sequencing cure — signup birthYear go,
name/email/parent/password/confirm next, profile displayName
next, practice-application + resume helpers next (date/month
omitted), journey 997/0, data unchanged; tsc 0, changed ESLint
clean, whole ESLint 112 same as Inc146, build 558/558 config
restored, smoke 19/0, prerender 17/0, leak/gate NOT RUN ports
3120/3121 occupied retry owed. Browser/device/screen-reader NOT
TESTED; Slappy2 owed Inc11–147."

## 5. Filed, not cured

Inc146 §5 remainder carried whole minus multi-field form
enterKeyHint sequencing (this increment); other multi-field
surfaces outside signup/profile/application/resume (member
dates, professional record, roster, bureau/comp/training-plan
captures) filed for their own census pass; iframe sandbox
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
