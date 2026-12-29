# Implementation Report — Increment 24: Playwright learner journeys + two cures

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `ee5fdfd` (Increment 23,
verified first-hand before building). Local commit only — no push, no
merge, no deploy. Authority: Eric Miller, Dec 23, 2026, "Dont stop
working all day" + "Make sure we use resources when needed" (Batch 21
item 2). Tool free, no account, no spend: **Playwright-core 1.66.1**
installed into scratch `~/workspace/batch21-item2-tools/` (outside the
tree; nothing added to `webapp/package.json`), driving the existing
headless Chrome for Testing 159.0.8154.112 from the Batch 20 scratch
(no browser download needed). Served mode: production build
(`npm run build`, 558 pages) via `next start`, `GATE_ENABLED=0`
development posture, 127.0.0.1 only, servers stopped after.
**Real-device/browser acceptance NOT TESTED** — headless evidence only,
labeled as such. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152, pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, original-pool gate closed (`rulingReference` null, untouched),
no content bytes changed.

## 1. Journeys run (phone 390×844 + desktop 1280×900, same script)

Eight journeys, 29 assertions per viewport, state carried within each
viewport's session (practice finalize → remediation → passport):

1. Hub `/` → Academies index `/academies` (152 lessons, academy
   sections) → academy page `/cert/ff1`.
2. Index link → lesson `/academies/FF1-M1-L01`: Learning objectives
   section present, DEV_ONLY_UNVERIFIED + SME PENDING labels visible.
3. Lesson bound practice (8 items seated): answered to a miss
   (`orig:FF1-Q02`), counts-only summary ("1 matched the bound key,
   1 missed… Counts only — practice here is unscored"), no
   score/percentage; finalize records attempt + per-item detail.
   Free sample `/practice/ff1`: hold disclosure stands (14 served of
   the 15 pack, ff1-143 held), answer registers 1 of 14.
4. Lesson-bound flashcards (65 cards): flip → Back, mark known
   (1 known), mark still-learning (1 still learning). `/flashcards`
   signed-out shows the honest member gate, no deck data.
5. Search `/academies/search`, query "friction loss": labeled results
   (22 lesson links), DEV_ONLY/SME labels present.
6. Career Passport `/academies/passport`: 152-lesson ledger,
   progress by academy, holds labels.
7. Remediation loop: Miss Journal `/profile/miss-journal` signed-out
   shows honest NOT READ face (API 401 — journal is signed-in only);
   remediation list shows the recorded miss; focused draw seats
   (5 items, journaled item first), answer → counts-only summary;
   unknown focus id → honest not-in-catalog face.
8. Objectives `/academies/objectives`: 43 stated + 1 reading-component
   = 44 of 152, per-academy split.

**Before cures: 45/56 assertions pass** (3 of the 11 fails were
assertion-text errors in the journey script, corrected and re-run;
the rest were the two real defects below). **After cures: 58/58 pass**
(the draw-answer assertion now runs at both viewports). Full log:
`inc24-logs/playwright-journeys.log`; screenshots in scratch
`batch21-item2-tools/shots/`.

Console/network noise on every face, all previously filed: brand
images 404 (Inc23 filed item 1 — no master designated, nothing
fabricated), `/_vercel/*` insight scripts 404 locally (localhost
artifact), RSC prefetches 404 for `/store`, `/profile/success`,
`/fire-education`, `/about`, `/store/department` (routes absent from
this tree; prefetch-only, no learner-facing break observed — filed),
`/api/miss-journal` 401 signed-out (by design).

## 2. Defects found and cured

1. **Phone header overflow on every face.** At 390px the document
   measured 507px wide; Products/Departments tabs sat off-frame with
   page-level horizontal scroll. Root cause: the ≤640px tab form
   (Eric's Nov 8, 2026 one-row composition) was built for five chips;
   Academies (Inc01) and Passport (Inc03) joined the row — seven
   rendered chips cannot stand on one phone row at readable size,
   and `flex-wrap: nowrap` + `overflow: visible` pushed the tail
   off-frame. Cure (`app/globals.css`): phone form wraps — all doors
   visible, none clipped, no scroll. Verified 390px and 360px:
   document width = viewport, nav right edge = viewport. The
   five-chip one-row composition is superseded by the row's own
   composition change; **Eric's sight pass on the wrapped form is
   owed** (filed, not claimed approved).
2. **Remediation list focus link never seated the draw.** Clicking
   "Focused practice draw for …" while already on
   `/academies/remediation` changed the URL fragment but seated no
   draw (cross-page arrivals from the lesson summary / journal
   worked via the mount read). Root cause: the panel seats from the
   `hashchange` event; Next's `<Link>` intercepts the same-page
   fragment click into a pushState navigation that fires no
   `hashchange`. Cure (`components/RemediationPanel.tsx`): that one
   link is a plain `<a>` — the browser sets the fragment natively
   and `hashchange` fires. Verified in-browser both viewports:
   list click → draw seats, journaled item first.

## 3. Verification (logs in `inc24-logs/`)

- Playwright journeys **58/58** after cures (29 × 2 viewports).
- Journey battery **391/0** (387 + 4 new J-playwright-journeys, none
  weakened): phone wrap rule, tab composition unchanged, plain-anchor
  focus link + hashchange listener, holds in touched sources.
- Build exit 0, **558 pages** (boundary check BOUNDARIES HOLD, 188
  accounted). Canonical route check ALL CHECKS PASSED, census 152/152
  · practice-state 65/0 · Delivery Guard 33/0 · miss-journal 46/0 ·
  engines 48/48 · ingestion gate 18/0/0 · unified gate battery 15/0 ·
  leak probe NO LEAKS · gate posture ALL POSTURES AS SPECIFIED ·
  served smoke 19/0 · tsc 0 · ESLint 0/0 on touched files.
- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after:
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (the Increment 19–23 pin, unchanged).
- Probe servers stopped; ports 3120–3136 clear. (The gate-posture
  probe leaves its boot servers running — stopped by hand again.)
- **Real-device/browser/screen-reader NOT TESTED.** Independent
  acceptance (Slappy2) still owed for Increments 12–24.

Files changed: `webapp/app/globals.css`,
`webapp/components/RemediationPanel.tsx`,
`webapp/scripts/journey-academies-harness.mjs`
(J-playwright-journeys), this report, `inc24-logs/` (17 logs).
Tooling stayed in scratch outside the tree; nothing was added to
`package.json`.

## 4. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed (`rulingReference` null,
untouched) · pricing DEFERRED, nothing re-priced · untracked tree
items (`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/`) preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
