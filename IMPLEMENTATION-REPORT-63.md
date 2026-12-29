# Implementation Report 63 — Search inputs gain search landmarks (3 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `5b339b1`
(Increment 62) verified first-hand before any edit; tree clean apart
from preserved untracked items. Authorization: Eric Row 21 yes
Dec 24, 2026 18:45 PST, verbatim "Row 21: Yes — Inc60 runs in the
isolated tree." (relayed Slappy), Inc61+ scope. Local commit only —
no push, no merge, no deploy, no spend, no deletions, no permission
changes. Row 2 acceptance packages lane separate, not collided with.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, original-pool gate closed, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Inc62 filed: search inputs outside a search landmark/form. Census
(`inc63-logs/census-before.txt`, baseline HEAD bytes): **3
`type="search"` inputs estate-wide, 0 `role="search"` landmarks** —
LearnerSearch (academies/search), LibraryClient (library),
CollectionDetailClient (library/collections/[id]); three distinct
pages, one search input each, each already labelled by a visible
`<label htmlFor>`. No other search inputs exist.

## 2. Cure — semantics only, visible copy unchanged

- LearnerSearch: section gains `role="search"`, keeping its existing
  aria-label "Search lessons and seated study items".
- LibraryClient: field wrapper gains `role="search"` +
  aria-label "Search your library" (its visible label text).
- CollectionDetailClient: field wrapper gains `role="search"` +
  aria-label "Find the question" (its visible label text); results
  list stays inside the landmark.
- Labels, handlers, Enter behavior, copy and styling unchanged; no
  form element introduced, so no submission behavior changes.

Census after (`inc63-logs/census-after.txt`): **3 search inputs,
3 search landmarks**.

## 3. Verification (logs in `inc63-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **578/0** (+5 J-search-landmark census pins; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 |
| Delivery leak probe | **NO LEAKS FOUND** |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** |
| check-site-map | 48 problems, problem set identical to Inc62 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 — zero new**, problem keys identical to Inc62 |

- Leak/gate probes ran from untracked copies in `inc63-logs/`
  differing from the Inc62 alternate-port copies only in port
  literals (3140–3143), avoiding parallel-lane servers; tracked
  scripts untouched.
- **No content bytes changed**: 235 files under `webapp/data/`,
  manifest SHA `9943d190…a32426d` identical before/after.
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–63.

Files changed (3 components + journey harness + this report).
`inc63-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc63 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes Dec 24 18:45 PST): 3 search inputs gain named
search landmarks, journey 578/0, lint 21 zero-new, build 558 pages,
data pin unchanged; leak NO LEAKS + gate ALL POSTURES on alternate
ports 3140–3143. Browser/device/screen-reader NOT TESTED; Slappy2
acceptance owed Inc11–63."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + WordGames typeless letter input (1) + grid
required-children + Kids selected/correct state, breadcrumb ol/li,
arrow glyphs, auth id-without-name, form error association,
text-changing disclosure toggles, success legacy tab rows +
WellbeingW4Draft row, non-table scroll wrappers, right/wrong closer
+ placed chips, SizeUp visited chip, resume free-text expiry/end +
legacy month values, Years-known, credential inputMode,
City-State/signature/prior-names/reviewer-name purpose tokens,
Phone-or-email fields, dynamic-route titles, heading-order skips
(13), site-map 48, lint remainder 21, red-token conflict
(#B3271E vs #C1272D), brand-image 404s, contrast: unchanged,
Eric/design/product scope. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9: policy/
Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
