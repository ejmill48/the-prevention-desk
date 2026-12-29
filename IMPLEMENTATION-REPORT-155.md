# Implementation Report 155 — Large conditional feedback/state panel announcement cure (always-rendered panels)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `d1353a2`
(Increment 154, journey 1035/0) verified first-hand before any edit.
Class from Inc154 §5 filed remainder ("large conditional
feedback/state panels remain filed (Inc153 §1 excluded list)"),
verified first-hand before curing; Inc150 §5's browser-proof
remainder is not executable in this lane and stays filed.
Local-only; no push/merge/deploy. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain
(416 objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids Corner
entangled filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

Inc152/153 cured conditionally-inserted simple `role="status"` /
`role="alert"` message regions and filed the large-panel sibling
class; Inc154 closed busy-state timing. Census of the Inc153 §1
excluded list plus the Inc152 canonical answered/revealed panels,
first-hand in source: **28 conditionally-inserted feedback/state
panel regions across 15 files** — BottleGame low-air alarm,
BuyButton/GiftForm checkout-config alert, CanonicalLessonReader
answered feedback + practice summary + finalize alert/status +
per-item detail status/alert (6), CanonicalFlashcards mark-error
+ empty-deck + deck-complete (3), CanonicalScenarios answered +
revealed-actions (2), CanonicalExercises answered,
RemediationPanel answered, InspectionRunner error locknote,
OralBoardRecorder denied + interrupted panels, ShirtCodeCard /
VoucherCard load-error, SprintWaitlistForm bad-email + error,
TabMapCapture bad-email + error, DiagnosticRunner
assembly-blockers + notice ×2. A live region inserted together
with its panel content is not reliably announced; assistive
technology must observe the region before the content arrives.
Excluded, filed with reason: EntitlementsDegradedNotice is
server-rendered on initial load (not a client-state insertion;
its healthy-read face must stay byte-unchanged), and
OralBoardRecorder's transcribing status sits inside a persistent
`aria-live="polite"` parent across the review→transcribing
transition (moving it out would reorder it above the playback
controls). Kids/ERG fenced unedited.

## 2. Cure — panel region always rendered, content conditional

Every one of the 28 sites now renders its `role="status"` /
`role="alert"` panel region unconditionally with empty content
while idle; panel copy, styling class and spacing apply only
when the panel state holds (`className={cond ? "balarm" :
undefined}`, `style={cond ? undefined : { margin: 0 }}`), so
idle layout is unchanged and no copy or logic changed.
Answer-bearing content (canonical key/rationale/citation,
revealed scenario actions) renders only inside the answered/
revealed condition exactly as before — nothing answer-bearing
entered the idle DOM. The reader summary section and its status
region always render (heading and missed-item block conditional);
the finalize status region keeps its focus ref/`tabIndex={-1}`,
now existing before the save it announces. Checkout-config
alerts carry the controlled `noteId`/class/data attribute only
when revealed, so no duplicate id stands beside the note variant.

Journey pins J-panel-announcement (+5, none weakened): excluded-
list census (sole remaining insertion is the filed transcribing
status), canonical answered/revealed divs 4+1 always rendered
with content conditional, reader summary + finalize regions,
low-air/diagnostic-notice/waitlist regions, server-notice + Kids
fence unchanged. One prior pin that counted the old shape
(J-note-toggle.3, controlled-id variants 2/3) updated to count
the note variants plus the conditional alert id — same intent,
strengthened.

## 3. Verification (logs in `inc155-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1040/0** (+5 J-panel-announcement; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc154 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 2 problems, both pre-existing on untouched lines (DiagnosticRunner/SprintWaitlistForm set-state-in-effect) |
| ESLint whole-estate | **112 problems**, same count as Inc154 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only) — in
particular panel announcement on content change is
source-reasoned, not screen-reader-proven. Slappy2 acceptance
owed Inc11–155.

Files changed (15 component files + journey harness + this
report). `inc155-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc155 landed locally (isolated tree, no push/merge/deploy):
large conditional feedback/state panel announcement cure — 28
conditionally-inserted panel regions across 15 files (Inc153 §1
excluded list + canonical answered/revealed) now always rendered
empty while idle, content/class/spacing conditional, answer-bearing
content still conditional-only, idle layout/copy/logic unchanged;
EntitlementsDegradedNotice (server-rendered) and OralBoard
transcribing status (persistent aria-live parent) filed with
reason, Kids/ERG fenced unedited; journey 1040/0, data unchanged;
tsc 0, changed ESLint 2 pre-existing untouched-line problems,
whole ESLint 112 same as Inc154, build 558/558 config restored,
smoke 19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121
occupied retry owed. Browser/device/screen-reader NOT TESTED;
Slappy2 owed Inc11–155."

## 5. Filed, not cured

Large conditional feedback/state panel class closed at source
grain for the Inc153 §1 excluded list (28/28), with the two
reasoned exclusions above filed (server-rendered entitlements
notice; transcribing status in persistent aria-live parent).
Inc150 §5 remainder otherwise carried: browser proof of framed
sandbox behavior owed with the real-browser pass. Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02, plate
E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
