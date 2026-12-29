# Implementation Report 156 — Signup/roster required-field error association cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `31245a9`
(Increment 155, journey 1040/0) verified first-hand before any edit.
Inc155 §5 remainder (browser proof of framed sandbox behavior;
Kids Corner move/root, F2/F3, seating/bank-of-record, pricing,
R-02, plate E1–E9 policy/Eric-gated) is not executable in this
lane and stays filed; this increment takes the next executable
class verified first-hand: required-field form-error association,
the remainder of the Inc66 auth-error-association class.
Local-only; no push/merge/deploy. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain
(416 objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids Corner
entangled filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

Inc66 wired login/forgot/reset/delete-account form errors as
`role="alert"` regions with conditional `aria-invalid` +
`aria-describedby` on their fields; Inc126 did the same for the
two bad-email capture forms. Census of required fields in
error-alert forms, first-hand in source: **SignupForm was the
sole auth form left unassociated** — 7 required fields
(birthMonth select, birthYear, name, email, parentEmail,
password, confirm) with two focus-ref `role="alert"` regions
(age screen + main form, mutually exclusive branches) carrying
no `id`, so no field could reference the error; the
exam-target fieldset's describedby carried only its hint even
though "pick the exam" is one of the form's validation errors.
RosterAssignForm was the same shape outside auth: 2 required
fields (student name/email) and an id-less `role="alert"` error
region. Required fields in forms with no error alert
(TrainingPlanRun, MemberDates, ProfessionalRecord,
BureauSessionCapture, CompPersonas) rely on native validation
only and are filed, not cured — there is no error region to
associate. Save-failure-only alerts (Collections, MissJournal,
FlagQuestion, Library favorites) are not field-validation
errors; marking fields `aria-invalid` for them would misstate
the failure, so they stay filed. Kids/ERG fenced unedited.

## 2. Cure — error region id + conditional field association

SignupForm: both alert regions now carry `id="signup-error"`
(the branches never render together, so no duplicate id stands
in the DOM); all 7 required fields carry
`aria-invalid={error ? true : undefined}` and
`aria-describedby={error ? "signup-error" : undefined}`, the
exact Inc66 pattern; the exam-target fieldset's describedby
combines hint + error while an error stands
(`"signup-exam-hint signup-error"`), hint only otherwise.
RosterAssignForm: alert region carries
`id="roster-assign-error"`; student name/email carry the same
conditional `aria-invalid`/`aria-describedby` pair. No copy,
logic, layout, or validation behavior changed; association
exists only while an error stands, exactly as Inc66/126.

Journey pins J-form-error-association (+5, none weakened):
signup 7/7 fields, both alert ids, fieldset combined
describedby, roster 2/2 + alert id, prior auth association +
Kids fence intact. Two prior pins updated to the new shape,
same intent: J-hint-describedby.1 census (aria-describedby
estate 18 → 27, signup 4 → 11) and .2 (exam fieldset
describedby now conditional hint/error).

## 3. Verification (logs in `inc156-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1045/0** (+5 J-form-error-association; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | ALL CHECKS PASSED |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc155 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **0 problems** (SignupForm, RosterAssignForm) |
| ESLint whole-estate | **112 problems**, same count as Inc155 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only) —
in particular error association announcement is
source-reasoned, not screen-reader-proven. Slappy2 acceptance
owed Inc11–156.

Files changed (SignupForm, RosterAssignForm, journey harness,
this report). `inc156-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc156 landed locally (isolated tree, no push/merge/deploy):
signup/roster required-field error association cure — SignupForm
(sole auth form left from Inc66) 7/7 required fields + exam
fieldset now conditionally aria-invalid/describedby to
signup-error alert id (both branches), RosterAssignForm 2/2
required fields to roster-assign-error; required fields in
no-alert forms and save-failure-only alerts filed with reason,
Kids/ERG fenced unedited; journey 1045/0, data unchanged;
tsc 0, changed ESLint 0, whole ESLint 112 same as Inc155,
build 558/558 config restored, smoke 19/0, prerender 17/0,
leak/gate NOT RUN ports 3120/3121 occupied retry owed.
Browser/device/screen-reader NOT TESTED; Slappy2 owed
Inc11–156."

## 5. Filed, not cured

Required-field error-association class closed at source grain
for error-alert forms (signup 7/7 + fieldset, roster 2/2;
login/forgot/reset/delete/bad-email already associated).
Filed with reason: required fields in no-alert forms
(TrainingPlanRun, MemberDates, ProfessionalRecord,
BureauSessionCapture, CompPersonas — native validation only,
no error region to associate); save-failure-only alerts
(Collections, MissJournal, FlagQuestion, Library favorites —
not field-validation errors). Inc155 §5 remainder otherwise
carried: browser proof of framed sandbox behavior owed with
the real-browser pass. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
