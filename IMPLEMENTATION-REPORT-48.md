# Implementation Report 48 — Visual-only selected state exposed (aria-pressed sweep)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `62e3c53`
(Increment 47) verified first-hand before any edit; tree clean apart
from preserved untracked items (SLAPPY2-ACCEPTANCE/, inc11-logs/,
incoming/increment-12-inc03r2-bank/ gate-rejected untouched, prior
inc*-logs/). Local commit only — no push, no merge, no deploy, no
spend, no deletions, no permission changes.
This increment executes the Increment 47 §4 filing: visual-only
`on`/`picked` selected state on mode/answer buttons with no
`aria-pressed`. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — separate grains, never collapsed),
pricing DEFERRED (nothing re-priced), scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced (HM_AWARENESS-M2-L02,
5 items, not rewritten), FO1 70 governs / 165 candidate only,
original-pool gate closed, Kids Corner entangled filed not executed
(move NOT made), journey-audit F2/F3 untouched (Eric/policy),
seating/bank-of-record untouched, heading-order 13 / site-map 48 /
lint-21 / brand 404 / contrast untouched (filed, not guessed).

## 1. Audit — reproduced first

Brace-aware source census of every `<button>` in `app/` +
`components/` whose className conditionally adds ` on`, ` picked`,
` is-active` or ` is-selected` (`inc48-logs/census-before.txt`):
**65 sites, 41 without `aria-pressed`, 24 already carrying it**
(the tree's established pattern, e.g. ReadTheDoor/ReadTheImager
forms, EditionChecker, MiniDiagnostic, all 5 Kids sites). The 41
span 17 non-Kids components: AssessmentInterview (2), ErgDrill (1),
JumpKitGame (2), LabLabeling (4), LabRookieRuns (2), LabSequencer
(1), Mayday (1), MaydayScenario (2), MissDeck (1), PlanFind (4),
RadioReport (1), ReadTheImager inner pickers (9), ReadingSmoke (3),
RookiePackRuns (2), SizeUp (2), StudioClient (3), TriageSort (1).
Selected state was conveyed by class alone, so assistive tech
announced every option identically whether chosen or not.

Fresh production build at baseline (GATE_ENABLED=0, exit 0, 558
pages, BOUNDARIES HOLD) + 130-face headless probe
(`inc48-logs/playwright-before.log`, playwright-core + headless
Chrome 159, signed-out, 0 page errors): rendered
`button.on/button.picked` without `aria-pressed` = 0 on all 130
faces at initial signed-out render (these controls are
interaction-gated or lab-gated; 32 already-pressed buttons render
on 4 faces). Defect is therefore source/interaction grain, stated
as such — same grain as Increment 47's tablist cure.

One of the 41 is not a selection state: SizeUp's side chip carries
`picked` when the side has been *visited* (`visited.includes`),
with a ✓ in its text; `aria-pressed` there would announce visited
sides as currently pressed. Filed, not cured (§4).

## 2. Cure — semantics only, no copy invented

`aria-pressed={EXPR}` added at the other **40 sites**, EXPR being
the exact condition that drives the `on`/`picked` class (mode/tab
pickers, answer picks, scene/palette/side/format picks), with
`Boolean(picked)` at the 3 sites where the pick variable may be
undefined (RadioReport, ReadingSmoke fields, SizeUp answers —
same form as ReadingSmoke's existing fixture pressed). No class,
handler, copy or layout changed: the 40-line diff is byte-identical
to baseline after stripping the added attributes (verified
mechanically). Census after (`inc48-logs/census-after.txt`):
65 sites, exactly 1 without `aria-pressed` — the filed SizeUp
visited chip.

After (fresh production build, same probe,
`inc48-logs/playwright-after.log`): 130 faces, **0 page errors**;
body-text SHA-256, metadata SHA, HTTP status, title, heading skips
(13 filed), dup ids, dangling refs, empty names, unlabeled
controls, img alt, tokens, h1 count, mains, nav landmark names,
rendered visual-no-pressed (0) and rendered pressed buttons (32) —
**identical on all 130 faces** before/after, as expected for an
interaction-grain semantics cure.

## 3. Verification (logs in `inc48-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces signed-out.
Probe server port 3193 clear after.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **503/0** (+5 J-pressed-state, incl. estate census pin 65/1; none weakened; F2/F3 pin untouched) |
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
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem keys identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after).
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as
  such). Signed-in render NOT TESTED (signed-out census).
  Interaction-state announcement NOT TESTED with assistive tech.
  Independent acceptance (Slappy2) still owed for Increments 11–48
  (Inc11 payloads PASS / Build-Journey HOLD as recorded).

Files changed (17 source files + journey harness + this report).
`inc48-logs/` untracked, as prior increments.

## 4. Filed, not cured

- SizeUp visited-side chip (above): needs a visited-vs-current
  design call (e.g. aria-current for current side), not guessed.
- WordGames crossword/word-search tables and Kids
  grid/list required-children (Inc47 filing): unchanged, Kids
  surfaces untouched by this lane's fence.
- `target="_blank"` links still announce no new tab; dynamic-route
  titles (4), heading-order skips (13 faces), honeypot
  `input[name=website]`, signed-in first-render branches:
  unchanged, filed.
- Residual 48 site-map problems, duplicate-path door pairs
  (`/profile`, `/library`), 50 retained section labels (Inc39),
  lint remainder 21, button-boundary contrast / red-token conflict
  (#B3271E vs #C1272D) and brand-image 404s: unchanged,
  Eric/design/product scope. Kids Corner move/root, F2/F3, seating /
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
