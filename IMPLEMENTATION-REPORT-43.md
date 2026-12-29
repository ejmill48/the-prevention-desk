# Implementation Report 43 — Heading-order skips, provable subset

Date: Dec 23, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `b3db855`
(Increment 42) verified first-hand before any edit. Local commit only —
no push, no merge, no deploy, no spend, no deletions.
Filed from: Increment 42 §1/§4 (heading-order skips on 23 faces, filed
whole because a bare h3→h2 tag swap changes rendered size/border under
global `section h2` / `.card h3` styles). Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — separate grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk to
Dispatch dark, ERG quarantine fenced, original-pool gate closed, Kids
Corner entangled filed not executed (move NOT made), journey-audit
F2/F3 untouched (Eric/policy), red-token choice / brand logo masters /
seating / bank-of-record / R-02 / plate E1–E9 untouched (Eric-gated).

## 1. Audit — reproduced first

Fresh production build (GATE_ENABLED=0, exit 0, 558 pages, BOUNDARIES
HOLD), Playwright headless probe over the same **130 static faces** as
Increment 42 (`inc43-logs/playwright-before.log`), extended to capture
every heading's computed style + bounding box: **23 skip faces,
exactly the Increment 42 census**, one skip each (22× h1→h3, one
h2→h4 on `/one-pager`). `/library` React #418 hydration page error
identical (1, pre-existing, filed Increment 42).

Classification of the 23, by source context:

- **Provable mechanical subset (10 faces):** static page files where
  every heading before the first h2 is a uniform `.card` title (the
  `.card h3` presentation: 1.22rem display face) and the whole sibling
  group can be promoted together — cfi/bridge (5), fi1/tab-map (1),
  code-watch (4), departments (first 3), lab (first 4),
  library/posters (map, 1 source site), profession (6), qotd (3),
  seat-assignment (1), profile/background-packet/sample (map, 1
  source site). 29 source sites; 40 rendered headings.
- **Design-call / entangled remainder (13 faces), filed unchanged:**
  flow-media (shared FlowMediaPlayer h3), hazmat test-day
  (`.cardlink`, not `.card`), edition-checker (dynamic component,
  subsection headings inside one card), lab/casebook + lab/fix-the-work
  + lab/right-hospital (stateful game components; h4 children would
  re-skip), one-pager (h4→h3 would trigger `.costs-carbon h3` 30px +
  `::after` rule), profile / background-packet / practice-application
  / resume / miss-journal (auth/state branches, signed-in render not
  in census), reviews (data-state branch). Promoting any of these is a
  design or branch-semantics call, not a mechanical cure.

## 2. Cure — tag + presentation-preserving class only

No copy invented or changed; heading text byte-identical at all 29
sites (diff is tag + class only, inline margin styles retained).

- New `.card h2.card-heading` rule in `globals.css`, beside `.card h3`:
  replicates the `.card h3` presentation exactly (display face,
  1.22rem, weight 700, margin-top 0 under the global reset,
  margin-bottom 6px) and neutralizes the `section h2` treatment
  (stamp face, weight 800, letter-spacing, 7px ember border-left,
  14px padding-left, 1.8rem). Inline site margins still win.
- Whole sibling groups promoted h3→h2 with that class — never
  first-heading-only, which would have mis-nested the remaining card
  titles as subsections of the first card.
- The probe caught the first draft: `margin-top: 1em` (UA h3 margin)
  differed from the rendered 0px (global `* { margin: 0 }` reset) on
  27 rendered headings. Corrected to `margin-top: 0`, rebuilt,
  re-probed clean. Recorded because the before/after computed-style
  comparison is the proof, and it did its job.

After (`inc43-logs/playwright-after.log`): **skip faces 23 → 13**,
exactly the filed remainder; the 10 cured faces have no skips.
**Body-text SHA-256, metadata SHA, and HTTP status identical on all
130 faces. Heading computed-style + bounding-box diffs: 0 across all
130 faces** (font size/family/weight, letter-spacing, line-height,
color, margins, padding, border, width, height — level and class
excluded by design). `/library` #418 unchanged (1, pre-existing).

## 3. Verification (logs in `inc43-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces as above.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **478/0** (+5 J-heading-order; none weakened; F2/F3 pin untouched) |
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
| check-site-map | 48 problems, exactly the filed classes (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem-key set identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after).
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as
  such). Heading outline is proven at DOM/computed-style grain, not
  by a screen reader. Independent acceptance (Slappy2) still owed for
  Increments 12–43.

Files changed (10 page files + globals.css + journey harness +
report): 29 heading sites, one CSS rule, +5 journey pins.
`inc43-logs/` untracked, as prior increments.

## 4. Filed, not cured

- Heading-order skips, 13 faces (§1 remainder): shared/stateful
  components, auth/data branches, `.cardlink`, and the one-pager
  `.costs-carbon` h4s — design/branch-semantics ruling, Eric/design
  scope. The `card-heading` class now exists if a later ruling
  promotes any `.card`-title subset among them.
- `/library` React #418 hydration error: pre-existing, identical
  before/after; needs its own diagnosis increment.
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
