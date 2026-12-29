# Implementation Report 90 — Marker-less list semantics (24 sites)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `993547c`
(Increment 89, journey 707/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-90.md` in Drive/Catalog
(exact-name search, 0 results), no Inc90 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc60+ scope).
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Fresh census (the filed remainder is design/Eric/Kids-gated, so the
next class was censused from source): Safari/VoiceOver drops list
semantics from a `ul`/`ol` whose markers are removed with
`list-style: none` — the list, its item count, and item positions go
unannounced. Census at baseline (`inc90-logs/census-before.txt`):
**24 class-based marker-less lists** across 13 files / 12 CSS classes
(`pcard-ticks` 6, `cost-list` 3, `review-list` 3, `tutor-list`,
`tutor-history`, `plan-days` 2, `marks-strip` 2, `mission-segs` 2,
`tutor-rules`, `exam-score-lines`, `tei-order-list`, `planlist`),
none carrying `role="list"`. Inline-styled marker-less lists (62,
mostly breadcrumb `ol`s) are a separate filed remainder, not cured
here. Kids classes excluded (Kids fence).

## 2. Cure — role="list" on the 24 class-based sites

Each of the 24 lists gains `role="list"` — the documented restore for
the Safari semantics drop. No copy, class, handler, stored value, or
visual presentation changed (markers stay removed; the CSS is
untouched). Journey J-list-semantics pins added (+5, none weakened).

Census after (`inc90-logs/census-after.txt`): **class-based
marker-less lists without role="list" 24 → 0**.

## 3. Verification (logs in `inc90-logs/`)

| Check | Result |
|---|---|
| Journey battery | **712/0** (+5 J-list-semantics; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc89 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 1024 MB) |
| ESLint changed files | 3 pre-existing errors only (FlashcardsPlayer 197/503 setState-in-effect, QuizEngine 1439 refs-in-render — same lines in Inc89 whole log), 0 new; `role="list"` not flagged |
| ESLint whole-estate | **completed**: 112 problems (17E/95W), identical to Inc89 |
| Production build | **exit 0**, BOUNDARIES HOLD, 558/558 pages |
| Served smoke | **19/0** (alt port 3387; default held by parallel lane) |
| Delivery leak probe | **NO LEAKS FOUND** (alt port 3388) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** (alt ports 3389–3391) |
| Prerender-warning probe | **17/0** |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  build, and HTTP-level served evidence only; Safari/VoiceOver list
  announcement NOT TESTED). Slappy2 acceptance still owed Inc11–90.

Files changed (13 components/pages + journey harness + this report).
`inc90-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc90 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): marker-less list semantics — 24 class-based
list-style:none lists now carry role=list so Safari/VoiceOver keeps
announcing them as lists, filed sites 24→0, journey 712/0, data
unchanged; build exit 0 (558 pages), whole-ESLint 112 identical,
served 19/0, leak NO LEAKS, gate ALL POSTURES, prerender 17/0.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–90."

## 5. Filed, not cured

Inline-styled marker-less lists (62, mostly breadcrumb ols — next
class), Kids Corner generic-div aria-labels (5) + breadcrumb
separators (61 bare) + grid required-children + Kids
selected/correct state, arrow glyphs (648, design call), success
legacy tab rows + WellbeingW4Draft row, ErgWalk right/wrong closer
(ERG fence), kids-consent email inputMode (1 site, Kids fence),
site-map 48, lint remainder 21 (app+components; 112 at `eslint .`
grain), red-token conflict (#B3271E vs #C1272D), brand-image 404s,
contrast: unchanged, Eric/design/product scope.
Kids Corner move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
