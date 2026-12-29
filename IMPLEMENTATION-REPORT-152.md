# Implementation Report 152 — Status-announcement timing cure (always-rendered regions)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `929b8a8`
(Increment 151, journey 1020/0) verified first-hand before any edit.
Class from Inc151 §5 filed remainder ("busy-state announcement
timing and status announcement timing on insertion remain filed"),
verified first-hand before curing; Inc150 §5's browser-proof
remainder is not executable in this lane and stays filed.
Local-only; no push/merge/deploy. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids Corner
entangled filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

A polite live region inserted into the DOM together with its
content (`{msg && <p role="status">{msg}</p>}`) is not reliably
announced: assistive technology must observe the region before
the content arrives. Census of `app/` + `components/` (Kids/ERG
fenced) for conditionally-inserted simple message regions
(`{cond && <p|span … role="status">`): **22 sites across 16
files** — form/account messages (forgot-password sent line,
background-packet, practice-application, resume ×2,
CollectionDetail notice, ResendConfirmation note, RosterAssign
done, TeenPrivacy confirmSent + msg, BureauSessionCapture,
TrainingPlanRun), game/training feedback notes (DailyBoardGame
share-failure + msg, TgCasebook note ×3, TgClearPath msg,
TgFixWork note + play.msg, OccupancyWorked moveNote) and
FlowMediaPlayer scene feedback. Excluded, filed: conditionally
inserted `role="alert"` regions (assertive insertion is
announced; separate class) and large conditional feedback
panels (`answered`/`isRevealed` div blocks in the canonical
reader/scenarios/exercises/remediation surfaces), whose
always-rendering changes panel structure, not just timing.

## 2. Cure — region always rendered, content conditional

Every one of the 22 sites now renders its `role="status"`
region unconditionally with empty content while idle; the
message text, styling class and spacing apply only when the
message exists (`style={msg ? {…} : { margin: 0 }}`,
`className={sent ? "form-ok" : undefined}`), so idle layout is
unchanged and no copy or logic changed. Kids/ERG unedited.

Journey pins J-status-insertion (+5, none weakened): estate
census zero conditionally-inserted simple p/span role=status
regions remain, TgCasebook 3/3, forgot-password, DailyBoardGame,
Kids/ERG unedited. Three prior pins that asserted the old
inserted form (J-form-result-announcement.1, J-clipboard-fail.4,
J-reorder-confirm.2) updated to assert the always-rendered form
with the same words — strengthened, not weakened.

## 3. Verification (logs in `inc152-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1025/0** (+5 J-status-insertion; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc151 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, clean** |
| ESLint whole-estate | **112 problems**, same count as Inc151 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only) —
in particular status announcement on content change is
source-reasoned, not screen-reader-proven. Slappy2 acceptance
owed Inc11–152.

Files changed (16 page/component files + journey harness + this
report). `inc152-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc152 landed locally (isolated tree, no push/merge/deploy):
status-announcement timing cure — 22 conditionally-inserted simple
role=status message regions across 16 files now always rendered
empty while idle, content/class/spacing conditional, idle layout
unchanged, copy/logic untouched; journey 1025/0, data unchanged;
tsc 0, changed ESLint clean, whole ESLint 112 same as Inc151,
build 558/558 config restored, smoke 19/0, prerender 17/0,
leak/gate NOT RUN ports 3120/3121 occupied retry owed.
Browser/device/screen-reader NOT TESTED; Slappy2 owed Inc11–152."

## 5. Filed, not cured

Simple-message status-insertion class closed at source grain
(0 remaining); busy-state announcement timing, conditionally
inserted `role="alert"` regions, and large conditional feedback
panels remain filed. Inc150 §5 remainder otherwise carried:
browser proof of framed sandbox behavior owed with the
real-browser pass. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
