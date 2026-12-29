# Implementation Report — Increment 37: hardcoded SME/census literals derived

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `c0c3c62` (Increment 36,
verified first-hand before any tree write). Local commit only — no push,
no merge, no deploy, no sends, no spend, no deletions. Authority: Batch 39
item 1 under the Standing Development Authorization, Eric Miller.
Filed from: Batch 38 item 3 residual list (Catalog
`1DAhN1fOsljnT9zmdSE6ie-fJAzTD-1Qm`) — learner-facing `0/152` SME literals
go stale the day the first SME pass lands in-tree. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives /
12 lessons / 0 tree bodies elsewhere, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, original-pool gate closed, Kids Corner move NOT executed (Eric
ruling pending), journey-audit F2/F3 untouched (Eric/policy), Inc28/29
packages NOT attempted.

## 1. Reproduced first

Source grep at baseline: **10 learner-facing `0/152` literals** (lesson
page ×4, search page, remediation page, miss-journal, LearnerSearch,
RemediationPanel ×2), plus hardcoded `152` in 4 metadata descriptions
(academies/search/objectives/Passport), academies body ×3, remediation
body, lesson not-integrated body, tutor site-map blurbs ×2 + keywords,
delivery-guard scored-reason string, and "eleven academies" on the
academies index. All true today; all stale on the next SME pass or
denominator ruling. Dynamic sources already existed
(`canonicalRegistry.smeVerifiedCount`/`lessonCount`, search-index payload,
objectives coverage) — most faces just didn't use them.

## 2. Cure — derive, never hardcode

- `lib/canonical.ts`: new single-source constants derived from registry
  data — `CANONICAL_LESSON_COUNT`, `SME_VERIFIED_COUNT`,
  `SME_COUNT_LABEL` (`${SME_VERIFIED_COUNT}/${CANONICAL_LESSON_COUNT}`).
- Server faces render the constants: lesson page (4 SME sites + census
  body), search page (SME + metadata), remediation page (SME chip +
  census body), miss-journal (SME chip), academies/objectives/Passport
  metadata (template literal), academies body counts from `slots.length`
  / `groups.length` already in scope ("eleven academies" → derived
  "11 academies", the one visible rendering change).
- Client faces never import the fs-reading canonical layer:
  `RemediationPanel` receives `smeCountLabel` as a server prop (Inc34
  boundary-prop pattern); `LearnerSearch` derives from the index payload
  it already carries (`smeVerifiedCount`/`lessonCount`).
- `lib/delivery-guard.ts` scored-reason string derives from the registry
  JSON it already imports.
- Tutor site-map is client-imported and cannot read the canonical layer
  without bundling the registry, so its two blurbs + keywords are
  **de-numbered** ("all canonical curriculum lessons") and
  `SITE_MAP_VERSION` bumped to `2026-12-23.6` per its maintenance rule.
  Talk to Dispatch stays dark; copy honesty only. Note:
  `check-site-map.mjs` reports 53 pre-existing stale/unmapped entries
  (Inc20+ surfaces and retired doors) — none introduced by this
  increment; fixing that census is out of scope here and remains filed
  by the check itself.
- Comment-only census echoes (dated history in headers) left as history;
  journey pin J-census-literals.2 strips comments and asserts no
  `0/152`, `152`, or "eleven academies" literal remains on any learner
  face in scope.

## 3. Verification (logs in `inc37-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 10 faces, **0 page errors both
runs**; before-lengths matched Inc36's after-state exactly. Body-text
diffs fully accounted (`inc37-logs/body-text-diff-accounting.txt`):
**9 of 10 faces body-SHA identical** (derived values render the same
0/152 / 152), academies 25643→25638 (−5 = "eleven"→"11" exactly),
metadata SHA identical on all 10 faces.

Full regression on the after build, all exit 0:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0 ×2, 558 pages, BOUNDARIES HOLD |
| Journey battery | **448/0** (+5 J-census-literals; 2 pins updated to derived mechanism, none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND |
| Gate posture probe | ALL POSTURES AS SPECIFIED |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib, Inc36 scope) | **21 (17E/4W, 12 files) — zero new** vs Inc36 |

- **No content bytes changed**: SHA-256 manifest of all 235 files under
  `webapp/data/` identical before/after and to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`.
- Holds intact: zero `origpool:` in prerendered academies faces;
  gate-on signed-out 401. Orphaned `next-server` processes on ports
  3120–3123 (probe pattern) killed; ports verified clear.
- One build failure during the increment, cured before commit:
  `load.index` narrowing lost inside the LearnerSearch results map —
  label now derived once before render; tsc 0 after.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as such).
  Independent acceptance (Slappy2) still owed for Increments 12–37.

Files changed (13 source + report): `lib/canonical.ts`,
`lib/delivery-guard.ts`, `lib/tutor/site-map.ts`, academies
index/lesson/search/objectives/passport/remediation pages, miss-journal
page, `LearnerSearch`, `RemediationPanel`, journey harness (+5 pins,
2 updated), plus this report. `inc37-logs/` untracked, as prior
increments.

## 4. Holds

SME 0/152 tree · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed · pricing DEFERRED, nothing
re-priced · Kids Corner move not executed · F2/F3 filed uncured ·
Inc28/29 packages not attempted · untracked tree items preserved
unstaged · no push/merge/deploy; this tree's HEAD is local-only.
