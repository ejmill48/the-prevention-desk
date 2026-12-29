# Implementation Report 154 — Busy-state announcement timing cure (sr-only status mirrors)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `fdce7da`
(Increment 153, journey 1030/0) verified first-hand before any edit.
Class from Inc153 §5 filed remainder ("busy-state announcement
timing"), verified first-hand before curing; Inc150 §5's
browser-proof remainder is not executable in this lane and stays
filed. Local-only; no push/merge/deploy. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain
(416 objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids Corner
entangled filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

Brace-balanced JSX census of every `<button>` in `app/` +
`components/` + `lib/` (Kids/ERG fenced): **57 buttons carry
`aria-busy` (Inc132/133/151) AND swap their visible label to a
busy text while disabled** (`{busy ? "Saving…" : "Save …"}` and
sibling shapes — `saving`, `submitting`, `phase === "saving"`,
`state === "sending"`, `busy === "story"`, `retrying`, …) across
41 files. A label change on a disabled button is not reliably
announced: the button leaves the tab order when disabled, and no
live region carried the busy text, so a screen-reader user heard
neither "Saving…" nor its completion edge. The 57th site
(`lib/auth.tsx` session-retry "Trying again…") sits outside
`app/`+`components/` and was caught by reconciling against the
Inc133 J-busy-button census (57 swaps), not by the first pass —
census scope corrected before curing. Four non-button loading
lines (QuizEngine gate, three `!loaded` tools) already announce
as status (Inc132) and are not this class. No busy label-swap
sites in fenced Kids/ERG files.

## 2. Cure — always-rendered sr-only role=status mirror

Every one of the 57 sites now renders, immediately after the
button, an always-rendered visually-hidden live region mirroring
the busy text exactly:
`<span role="status" className="sr-only">{busy ? "Saving…" : ""}</span>`
(same condition, same words as the visible swap; empty while
idle, so the region exists before the busy text arrives — the
Inc152/153 always-rendered pattern). `.sr-only` is the existing
Inc18 utility; idle layout is unchanged, no copy or logic
changed. Six sites where the button was the sole root of a
ternary/return (get-hired draw, DataExport, DiagnosticReps,
MiniSim, QuizEngine submit, TutorExplain) wrap button+mirror in
a fragment — structure only; Talk to Dispatch stays dark, its
mirror changes no availability. Kids/ERG unedited.

Journey pins J-busy-announcement (+5, none weakened): estate
census 57/57 busy label-swap buttons carry the mirror,
CollectionDetailClient 5/5, ProfessionalRecord 5/5, login exact,
Kids/ERG fenced unedited (0). One prior pin that counted the old
shape (J-busy-button.2, excluded non-button `…` ternaries 4)
updated to 61 (4 loading lines + 57 mirrors) with the same
intent — strengthened, not weakened.

## 3. Verification (logs in `inc154-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1035/0** (+5 J-busy-announcement; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc153 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 6 problems, all pre-existing on untouched lines (run-room/get-hired `window.location` ×3, DiagnosticRunner/IbcQuiz set-state-in-effect, QuizEngine refs) |
| ESLint whole-estate | **112 problems**, same count as Inc153 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only) — in
particular busy-text announcement via the mirror is
source-reasoned, not screen-reader-proven. Slappy2 acceptance
owed Inc11–154.

Files changed (41 page/component/lib files + journey harness +
this report). `inc154-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc154 landed locally (isolated tree, no push/merge/deploy):
busy-state announcement timing cure — census 57 aria-busy buttons
swapping label to busy text while disabled across 41 files, each
now followed by an always-rendered sr-only role=status mirror of
the exact busy words (empty idle, layout/copy/logic unchanged,
6 fragment wraps, Kids/ERG fenced unedited); journey 1035/0, data
unchanged; tsc 0, changed ESLint 6 pre-existing untouched-line
problems, whole ESLint 112 same as Inc153, build 558/558 config
restored, smoke 19/0, prerender 17/0, leak/gate NOT RUN ports
3120/3121 occupied retry owed. Browser/device/screen-reader NOT
TESTED; Slappy2 owed Inc11–154."

## 5. Filed, not cured

Busy-state announcement class closed at source grain (57/57);
large conditional feedback/state panels remain filed (Inc153 §1
excluded list). Inc150 §5 remainder otherwise carried: browser
proof of framed sandbox behavior owed with the real-browser
pass. Kids Corner move/root, F2/F3, seating/bank-of-record,
pricing, R-02, plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
