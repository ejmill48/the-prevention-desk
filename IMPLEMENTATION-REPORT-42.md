# Implementation Report 42 — Tutor site-map blurbs in plain words + wide-face audit census

Date: Dec 23, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `19ad364`
(Increment 41) verified first-hand before any edit. Local commit only —
no push, no merge, no deploy, no spend, no deletions.
Filed from: Increment 41 §4 ("Tutor site-map blurbs still carry
`DEV_ONLY_UNVERIFIED`"). Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — separate grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, original-pool gate closed, Kids Corner entangled filed not
executed (move NOT made), journey-audit F2/F3 untouched (Eric/policy),
red-token choice / brand logo masters / seating / bank-of-record /
R-02 / plate E1–E9 untouched (Eric-gated).

## 1. Audit — reproduced first (wide census, new evidence)

Fresh production build (GATE_ENABLED=0, exit 0, 558 pages, BOUNDARIES
HOLD), Playwright headless probe over **130 static faces** (every
non-dynamic `app/**/page.tsx` route except Kids/start-here/auth;
`inc42-logs/playwright-before.log`), vs Increment 41's 12 faces:

- 120 faces HTTP 200; 10 HTTP 404, all filed classes: `/dev/benchmark`,
  `/dev/cohort-report`, `/field-mode`, `/lab/studio`, and the 6
  `/profession/success/**` old-tree routes (canonical tree absent,
  Increment 40 filing).
- Duplicate ids 0, dangling aria-controls/describedby/labelledby 0,
  empty-name links/buttons 0, img-without-alt 0, h1 count 1 on every
  200 face.
- Raw status tokens on rendered faces: only the two retained `<code>`
  provenance tokens (engines, assembly-observation) and identifiers
  (`MANIFEST_SHA256`, `TPD_ENGINES`, `HM_AWARENESS`/`HM_OPERATIONS`/
  `HM_TECHNICIAN`, media placeholder name) — Increment 41 cure holds
  at 130-face grain.
- **Heading-order skips on 23 faces** (h1→h3, one h2→h4 on
  `/one-pager`): flow-media (filed Increment 41) plus cfi/bridge,
  fi1/tab-map, hazmat-awareness/test-day, code-watch, departments,
  edition-checker, lab/casebook, lab/fix-the-work, lab,
  lab/right-hospital, library/posters, profession,
  profile/background-packet (+sample), profile/miss-journal, profile,
  profile/practice-application, profile/resume, qotd, reviews,
  seat-assignment. Filed whole, not cured: `section h2` / `.card h3`
  global styles mean an h3→h2 tag swap changes rendered size/border —
  a design/visual call, same reasoning as Increment 41. Census is the
  deliverable; no visual guess made.
- One unlabeled control: tab-map honeypot `input[name=website]`
  (TabMapCapture, `tabIndex={-1}`, `aria-hidden` wrapper) — anti-spam
  by design, same pattern as SprintWaitlistForm; labeling it would
  defeat the honeypot. Filed as by-design, not a defect.
- `/library` throws one React #418 hydration page error, identical
  before and after this increment (pre-existing, untouched by this
  diff). Filed for separate diagnosis; not cured here.

The filed defect reproduced in source: 5 tutor blurbs in
`lib/tutor/site-map.ts` carried raw status tokens — 2× `DEV_ONLY`
(academies index, canonical lesson) and 3× `DEV_ONLY_UNVERIFIED`
(search, objectives, remediation) — plus 1× shouted
`NOT RUNTIME INTEGRATED` (FI-I journey blurb). These blurbs are what
Talk to Dispatch site-help would quote to a member; the tutor stays
dark, but the map is the answer source of record.

## 2. Cure — mechanical de-underscore only

Same rule as Increment 41: the recorded token's own words, no new
claim, no gloss invented. `lib/tutor/site-map.ts` only (7 lines):

- `DEV_ONLY` → "development only" (×2, SME-not-reviewed retained).
- `DEV_ONLY_UNVERIFIED` → "development only — unverified" (×3, SME
  review pending retained; remediation keeps "not eligible for scored
  simulation").
- `NOT RUNTIME INTEGRATED` → "not runtime integrated" (serial
  acceptance owed / unscored / SME pending retained).
- `SITE_MAP_VERSION` 2026-12-23.7 → **2026-12-23.8** per the map's
  maintenance rule (bump on every edit).
- Journey pins asserting the old strings updated to the plain
  equivalents (version ×2, search blurb, FI-I blurb; none weakened);
  +5 J-plain-map assertions (no blurb carries `DEV_ONLY`; 2+3 plain
  forms present; plain not-integrated; version .8; holds intact).

After (`inc42-logs/playwright-after.log`): **body-text SHA-256,
metadata SHA, and HTTP status identical on all 130 faces** — the map
is tutor data, not rendered copy, and Talk to Dispatch stays dark.
Heading-skip census unchanged (23), `/library` #418 unchanged (1,
pre-existing).

## 3. Verification (logs in `inc42-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces as above.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **473/0** (+5 J-plain-map; 4 pins updated to plain equivalents/version, none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS 48/48 contracts |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND |
| Gate posture probe | ALL POSTURES AS SPECIFIED |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, exactly the filed classes (exit 1 by design, check unmodified; version .8 read back) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem-key set identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after).
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as
  such). Independent acceptance (Slappy2) still owed for
  Increments 12–42.

Files changed (1 source + journey harness + report):
`lib/tutor/site-map.ts` (6 blurb lines + version), journey harness
(+5 pins, 4 updated), plus this report. `inc42-logs/` untracked, as
prior increments.

## 4. Filed, not cured

- Heading-order skips, 23 faces (census §1): tag swap changes
  rendered size/border under global `section h2`/`.card h3` styles —
  design/visual ruling, Eric/design scope.
- `/library` React #418 hydration error: pre-existing, identical
  before/after; needs its own diagnosis increment.
- Tab-map honeypot unlabeled control: by design (anti-spam).
- Residual 48 site-map problems (13 mirrorGap, Kids 22 + canonical
  entry, success 7, launch-hidden Lab 6), duplicate-path door pairs
  (`/profile`, `/library`), 50 retained section labels (Inc39),
  lint remainder 21 (Inc35), button-boundary contrast / red-token
  conflict (#B3271E vs #C1272D) and brand-image 404s (Inc18/23):
  unchanged, Eric/design/product scope. Kids Corner move/root,
  F2 (XP zero-answer finalize) / F3 (legacy DEV label), seating /
  bank-of-record, pricing, R-02, plate E1–E9: policy/Eric-gated,
  not executed.

## 5. Holds

SME 0/152 tree · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed · pricing DEFERRED, nothing
re-priced · Kids Corner entangled filed not executed, move not made ·
F2/F3 filed uncured · Inc28/29 packages not attempted · untracked tree
items preserved unstaged · no push/merge/deploy; this tree's HEAD is
local-only.
