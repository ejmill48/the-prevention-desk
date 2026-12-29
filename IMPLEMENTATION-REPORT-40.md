# Implementation Report — Increment 40: tutor site-map audit, provable subset

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `297d394` (Increment 39,
verified first-hand before any tree write). Local commit only — no push,
no merge, no deploy, no sends, no spend, no deletions. Authority: Batch 42
item 1 under the Standing Development Authorization, Eric Miller.
Filed from: Increment 37/38/39 filing (tutor site-map 53 stale/unmapped).
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain, pricing DEFERRED, scoredSimulationEligible:false, Talk to Dispatch
dark, ERG quarantine fenced, original-pool gate closed, Kids Corner
entangled filed not executed (move NOT made), journey-audit F2/F3
untouched (Eric/policy), Inc28/29 packages NOT attempted.

## 1. Audit — the 53, classified whole

`scripts/check-site-map.mjs` at baseline (v2026-12-23.6, 90 entries,
185 routes): **53 problems**, reproduced first-hand and classified by
`inc40-logs/site-map-audit.mjs` against the map's own Inc03/08 register
(`inc40-logs/site-map-audit-before.txt`):

- **13 forward-stale entries, every one carrying a `mirrorGap`
  annotation** (field-mode ×2, nims-training, second-attempt, app-games,
  corrections-report, hiring-road, interviews, store, station-store,
  test-your-knowledge, prevention-community-education, kids-corner):
  each names its canonical path correctly; the canonical tree is absent
  from this isolated copy. Filed class — repointing at an old tree would
  serve a redirect into a 404, per the annotation's own reasoning.
- **35 unmapped routes in the register's filed classes**: Kids old tree
  `/start-here/kids-corner/**` 22 + success old tree
  `/profession/success/**` 7 (both permanent-redirect to absent
  canonicals — re-verified in `next.config.ts` this increment, both
  canonical trees still absent) + launch-hidden Lab 6 (erg-walk,
  incident-commander, pump-panel, rookie-hose, rookie-scba,
  technician-walk — each re-verified present in `LAUNCH_HIDDEN_LAB`).
- **5 unmapped Academies doors in no filed class**:
  `/academies/search`, `/academies/objectives`,
  `/academies/remediation`, `/academies/guided-practice/fi1-journey`,
  `/academies/guided-practice/flow-media` — page standing in this tree
  and linked from the Academies hub for all five, no entry, no mirror
  gap, no hidden state. Site-help could deny these doors exist. This is
  the provable subset: 13 + 35 + 5 = 53, nothing else (duplicate ids
  none; duplicate paths `/profile` ×2 and `/library` ×2 are distinct
  named doors sharing a path, retained — removing either loses its
  keywords, a product choice, not provable).

Kids Corner entanglement, stated plainly: the canonical entry names
`/kids-corner` (absent), the old tree redirects into it, and both faces
serve the 404 shell (Playwright before: `/kids-corner` and
`/start-here/kids-corner` both HTTP 404, identical body SHA, 4 React
#418 page errors each — Inc33 Limb A). **Filed, not executed**: no entry
repointed at the redirecting old tree, the move not made, no Kids source
touched.

## 2. Cure — five entries, derived from their faces

Five entries added to `lib/tutor/site-map.ts` (90 → 95 entries),
`SITE_MAP_VERSION` 2026-12-23.6 → **2026-12-23.7** per the map's
maintenance rule, and the register comment re-audited in place
(Increment 40 note). Blurbs derived from each face, carrying its own
honesty state, de-numbered (no census literal, Inc37 rule), no prices,
no promises: search (DEV_ONLY_UNVERIFIED, SME pending), objectives
(source-stated, not SME-approved; none invented), remediation (no
invented tutoring; unscored, not server-checked; not eligible for
scored simulation), FI-I journey (bundle NOT RUNTIME INTEGRATED, serial
acceptance owed not run, unscored, SME pending), flow-media (descriptive
captions, not a transcript; development only, unscored, SME pending).

After: check reports **48 problems — exactly the filed classes**
(13 mirrorGap forward + 22 Kids + 7 success + 6 Lab); R1 coverage
55 → 60; problem-set diff before/after is exactly the five Academies
removals, nothing introduced (`inc40-logs/check-site-map-*.log`,
`site-map-audit-after.txt`). The check itself was not modified and still
exits 1 on the filed residual — the staleness stays loud, as designed.

## 3. Verification (logs in `inc40-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 10 faces (home, academies hub,
the five cured doors, passport, Kids canonical + old tree):
**body-text SHA-256 and metadata SHA identical on all 10 faces**
(`inc40-logs/body-text-diff-accounting.txt`) — the map is tutor data,
not rendered copy, and Talk to Dispatch stays dark. Page errors 8 → 8,
all on the two Kids 404 faces (4 each, filed entanglement, unchanged);
0 on every other face both runs.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0 ×2, 558 pages, BOUNDARIES HOLD |
| check-site-map | 53 → **48**, residual exactly the filed classes (exit 1 by design, check unmodified) |
| Journey battery | **463/0** (+5 J-site-map; J-census-literals.5 version pin updated .6 → .7, none weakened; F2/F3 pin untouched) |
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
| ESLint (app+components+lib) | **21 (17E/4W, 12 files) — zero new** (key set identical to Increment 39 after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files under
  `webapp/data/` identical before/after and to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`.
- Holds intact: zero `origpool:` in prerendered academies faces;
  gate-on signed-out 401. Orphaned `next-server` processes killed;
  probe ports verified clear.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as such).
  Independent acceptance (Slappy2) still owed for Increments 12–40.

Files changed (1 source + journey harness + report):
`lib/tutor/site-map.ts` (+5 entries, version bump, register re-audit),
journey harness (+5 pins, 1 updated), plus this report. `inc40-logs/`
untracked, as prior increments.

## 4. Filed, not cured

- The residual 48: 13 mirrorGap canonicals (close when their trees
  cross), Kids old tree 22 + canonical entry (the entanglement above —
  Eric/design ruling on completing the move), success old tree 7
  (closes when `/profile/success/**` crosses), launch-hidden Lab 6
  (list on unhide, same change, per the map's rule).
- Duplicate-path door pairs (`/profile`, `/library`): retained.
- Lint remainder 21 (Increment 35 filing), 50 retained section labels
  (Increment 39), button-boundary contrast / red-token conflict and
  brand-image 404s (Increment 23): unchanged, Eric/design/product scope.

## 5. Holds

SME 0/152 tree · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed · pricing DEFERRED, nothing
re-priced · Kids Corner entangled filed not executed, move not made ·
F2/F3 filed uncured · Inc28/29 packages not attempted · untracked tree
items preserved unstaged · no push/merge/deploy; this tree's HEAD is
local-only.
