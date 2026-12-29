# Implementation Report 157 — Machine-readable date semantics cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `c13a52e`
(Increment 156, journey 1045/0) verified first-hand before any edit.
Inc156 §5 remainder (browser proof of framed sandbox behavior;
required fields in no-alert forms and save-failure-only alerts
filed with reason; Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9
policy/Eric-gated) is not executable in this lane and stays
filed; this increment takes the next executable class verified
first-hand: machine-readable date semantics.
Local-only; no push/merge/deploy. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain
(416 objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids/teen surfaces
fenced unedited, seating/bank-of-record untouched.

## 1. Audit — verified first

Census first-hand in source: **zero `<time>` elements estate-wide**
against 52 `toLocaleDateString`/`toLocaleString` call sites.
Every rendered date was locale-formatted text only, with no
machine-readable value for assistive technology, translation, or
date-aware tooling to read. Of the 52 sites, 18 render a date
directly in JSX from an ISO value already in scope (createdAt /
updatedAt / publishedAt / expiresAt / agreedAt / examDate / at /
stampedAt / windowClosesAt). The remainder are filed with reason:
string contexts (template literals, status messages, helper
functions returning formatted strings to mixed callers), numeric
`toLocaleString` (occupant load, byte counts), computation-only
dates (due-count keys, certificate/quiz date strings), and
Kids-consent/teen surfaces (fenced unedited).

## 2. Cure — `<time dateTime>` around the same rendered text

All 18 JSX-rendered dates across 12 files now render inside
`<time dateTime={isoValue}>`, carrying the exact ISO value the
formatter already consumed; the visible locale text, copy,
layout, and logic are unchanged. Sites: interview window close,
Get Hired run created, practice-application judged + history (2),
resume last-saved + rubric review (2), profile last attempt +
exam date + attempt history (3), review published, diagnostic
window closed, reviewer access-ends + consent + published (3),
resume-training last event, remediation recorded, Ask-the-Desk
conversation date, orientation stamp. Conditional dates keep
their existing guards (reviewer expiry, remediation recorded-at);
no empty or value-less `<time>` was introduced.

Journey pins J-time-datetime (+5, none weakened): 18/18 census,
exam/review ISO values, conditional guards intact, no empty
time elements, Kids/teen fence unedited.

## 3. Verification (logs in `inc157-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1050/0** (+5 J-time-datetime; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc156 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 1 pre-existing warning, untouched line (get-hired page.tsx:79) |
| ESLint whole-estate | **112 problems**, same count as Inc156 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NO LEAKS FOUND** (ports 3120/3121 free this pass) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only) —
date semantics are source-reasoned, not screen-reader-proven.
Slappy2 acceptance owed Inc11–157.

Files changed (12 tsx files, journey harness, this report).
`inc157-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc157 landed locally (isolated tree, no push/merge/deploy):
machine-readable date semantics cure — 18 JSX-rendered dates
across 12 files wrapped in time dateTime carrying the ISO value
already in scope (estate 0 -> 18), visible locale text/copy/
layout unchanged; string-context/helper/computation dates and
Kids/teen surfaces filed with reason; journey 1050/0, data
unchanged; tsc 0, changed ESLint 1 pre-existing untouched-line
warning, whole ESLint 112 same as Inc156, build 558/558 config
restored, smoke 19/0, prerender 17/0, leak NO LEAKS + gate ALL
POSTURES (ports free this pass). Browser/device/screen-reader
NOT TESTED; Slappy2 owed Inc11–157."

## 5. Filed, not cured

Date-semantics class closed at source grain for JSX-rendered
dates (18/18). Filed with reason: dates in string contexts
(template literals, status messages — wrapping would change the
string contract), helper functions returning formatted strings
to mixed callers (run-room, QOTD archive, DeskMarks,
InterviewHistory, ResumeVault, Shirt/Voucher, MemberDates,
ProfessionalRecord), computation-only dates, numeric
formatting. Inc156 §5 remainder otherwise carried: browser
proof of framed sandbox behavior owed with the real-browser
pass; required fields in no-alert forms and save-failure-only
alerts filed. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
