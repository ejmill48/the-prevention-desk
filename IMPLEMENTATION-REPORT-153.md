# Implementation Report 153 — Alert-announcement timing cure (always-rendered regions)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `f438c3d`
(Increment 152, journey 1025/0) verified first-hand before any edit.
Class from Inc152 §5 filed remainder ("conditionally inserted
`role="alert"` regions"), verified first-hand before curing;
Inc150 §5's browser-proof remainder is not executable in this lane
and stays filed. Local-only; no push/merge/deploy. Posture
unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids Corner
entangled filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

Inc152 cured conditionally-inserted simple `role="status"`
regions and filed the `role="alert"` sibling class. Census of
`app/` + `components/` (Kids/ERG fenced) for conditionally-inserted
simple message regions (`{error|msg|notice|… && <p|span
role="alert">`, single- and multi-line, plus two static-text
state sites of the same shape): **33 sites across 24 files** —
auth/account errors (login, forgot/reset password, signup ×2
focus-ref, DeleteAccount), form/run messages (get-hired run-room
×4, get-hired, InterviewHistory ×2, RosterAssign, ResendConfirmation,
SprintWaitlistButton, Library favError, CollectionDetail,
Collections), training/diagnostic errors (DiagnosticReps,
DiagnosticRunner ×2, IbcQuiz, QuizEngine submitError,
OrientationStamp, OralBoardRecorder ×4, FlagQuestion,
MissJournalEntryForm) and save-failure alerts with retry
(Fi1JourneyRuntime, FlowMediaPlayer). Three further sites sit in
fenced `components/kids-consent/ConsentFlow.tsx`, unedited.
Excluded, filed: large conditional feedback/state panels whose
always-rendering changes panel structure (BottleGame low-air
alarm, BuyButton/GiftForm checkout note, CanonicalLessonReader,
CanonicalFlashcards, InspectionRunner locknote, OralBoardRecorder
denied/interrupted panels, ShirtCodeCard/VoucherCard/
SprintWaitlistForm/TabMapCapture state panels, DiagnosticRunner
assembly-blockers panel, EntitlementsDegradedNotice).

## 2. Cure — region always rendered, content conditional

Every one of the 33 sites now renders its `role="alert"` region
unconditionally with empty content while idle; message text,
styling class and spacing apply only when the message exists
(`className={error ? "form-error" : undefined}`,
`style={error ? undefined : { margin: 0 }}`), so idle layout is
unchanged and no copy or logic changed. Signup's focus-ref
regions keep `ref`/`tabIndex={-1}`; the save-failure retry
buttons render inside the conditional content as before.
Kids/ERG unedited.

Journey pins J-alert-insertion (+5, none weakened): estate census
zero conditionally-inserted message-variable p/span role=alert
regions remain outside fences, SignupForm 2/2, login,
run-room 4/4, Kids/ERG fenced sites unedited (3). Five prior pins
that asserted the old inserted form (J-auth-error-association.2/.3/.4,
J-form-result-announcement.4) updated to assert the
always-rendered form with the same words — strengthened, not
weakened.

## 3. Verification (logs in `inc153-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1030/0** (+5 J-alert-insertion; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc152 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 6 problems, all pre-existing on untouched lines (run-room/get-hired `window.location` ×3, DiagnosticRunner/IbcQuiz set-state-in-effect, QuizEngine refs) |
| ESLint whole-estate | **112 problems**, same count as Inc152 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only) —
in particular alert announcement on content change is
source-reasoned, not screen-reader-proven. Slappy2 acceptance
owed Inc11–153.

Files changed (24 page/component files + journey harness + this
report). `inc153-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc153 landed locally (isolated tree, no push/merge/deploy):
alert-announcement timing cure — 33 conditionally-inserted simple
role=alert message regions across 24 files now always rendered
empty while idle, content/class/spacing conditional, idle layout
unchanged, copy/logic untouched, 3 kids-consent sites fenced
unedited; journey 1030/0, data unchanged; tsc 0, changed ESLint
6 pre-existing untouched-line problems, whole ESLint 112 same as
Inc152, build 558/558 config restored, smoke 19/0, prerender
17/0, leak/gate NOT RUN ports 3120/3121 occupied retry owed.
Browser/device/screen-reader NOT TESTED; Slappy2 owed Inc11–153."

## 5. Filed, not cured

Simple-message alert-insertion class closed at source grain
(0 remaining outside fences); busy-state announcement timing and
large conditional feedback/state panels remain filed. Inc150 §5
remainder otherwise carried: browser proof of framed sandbox
behavior owed with the real-browser pass. Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
