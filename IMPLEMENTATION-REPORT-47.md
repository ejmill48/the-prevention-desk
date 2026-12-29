# Implementation Report 47 — Composite-role, nav-element, table-scope and popup semantics

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `c96473c`
(Increment 46) verified first-hand before any edit. Local commit only —
no push, no merge, no deploy, no spend, no deletions.
Fresh audit at HEAD (source census + 130-face headless probe)
reproduced four provable semantics classes; only mechanical cures with
no policy, design or copy guesses were made, the rest filed (§4).
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — separate grains,
never collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced (HM_AWARENESS-M2-L02,
5 items), FO1 70 governs / 165 candidate only, original-pool gate
closed, Kids Corner entangled filed not executed (move NOT made),
journey-audit F2/F3 untouched (Eric/policy), heading-order 13 /
site-map 48 / lint-21 / red-token / brand 404 / contrast untouched
(filed, not guessed).

## 1. Audit — reproduced first

Fresh production build at baseline (GATE_ENABLED=0, exit 0, 558
pages, BOUNDARIES HOLD), 130-face headless probe
(`inc47-logs/playwright-before.log`, playwright-core + headless
Chrome 159, signed-out, 0 page errors) plus source census:

- **Composite roles without their required children, 6 containers.**
  `role="tablist"` at 5 source sites (JumpKitGame, PhotoIdDeck,
  ReadTheDoor, ReadTheImager, ReadingSmoke) whose children are plain
  buttons — no `role="tab"`, no `aria-selected`, no tabpanel, no tab
  keyboard pattern; and `role="radiogroup"` in MiniDiagnostic whose
  children are `aria-pressed` buttons, not radios. ARIA requires
  tablist to own tabs and radiogroup to own radios, so the announced
  pattern does not exist. None of the six renders signed-out on the
  130 probed faces (gated lab/diagnostic faces) — source-grain
  defect, stated as such. Inside each container the selected state
  was visual only (`on`/`picked` class), except MiniDiagnostic,
  whose buttons already carry `aria-pressed`.
- **`div role="navigation"`, 3 source sites** (home sticky CTA,
  qotd-archive filter chips, QuizEngine question map). Rendered
  signed-out: the home sticky CTA on 1 face; the archive chips do
  not render in the signed-out empty state and the question map is
  interaction-gated — source grain for those two. The landmark
  already exists; only the element is wrong.
- **Table header cells without `scope`, 14 thead sites** (practicals
  3, dev benchmark 4, RookiePackRuns 3, LabRookieRuns 3,
  companion-render 1 — the Increment 46 filing plus the
  companion-render site its census missed), rendered signed-out on
  /practicals (3). The library-posters tables carry the same class
  in row form: bold term cells as plain `td` heading each row
  (19 rendered rows signed-out).
- **`aria-haspopup="true"` on the Certifications disclosure, 112
  rendered faces.** `"true"` is defined as `menu`; the controlled
  element is a `nav` landmark of links with no menu/menuitem roles
  and no menu keyboard pattern, so assistive tech is told a menu
  opens where a navigation disclosure does. HoverTutor's
  `aria-haspopup="dialog"` is correct (a dialog opens) and stands.

Expanded audit otherwise clean at baseline, as Increment 46:
positive tabindex 0, nested interactive 0, aria-hidden focusable 0
(honeypot tabIndex -1 as filed), invalid list children 0,
filename/"image of" alt 0, autocomplete missing 0, unlabeled nav 0,
empty headings 0, dup ids 0, dangling refs 0, empty names 0,
img-no-alt 0, redundant element roles 0, iframe titles present 4/4.

## 2. Cure — semantics only, no copy invented

- Six tablist/radiogroup containers → `role="group"` (the tree's
  existing named-group pattern for mode pickers), labels verbatim;
  the visual `on`/`picked` state inside them is now exposed as
  `aria-pressed` from the same state expression that drives the
  class (JumpKit rounds/cards as literal true/false in the round
  phase render). No tab/radio pattern was invented.
- Three `div role="navigation"` → `nav` elements, class/style/label
  verbatim, closing tags matched.
- `scope="col"` on all 14 thead header cells; poster term cells →
  `th scope="row"` with the same inline style (`.mig-table th`
  already carries the same padding/alignment/weight rules as `td`).
- `aria-haspopup="true"` removed from the Certifications button;
  `aria-expanded` + conditional `aria-controls` disclosure semantics
  stand as built.

After (fresh production build, same probe,
`inc47-logs/playwright-after.log`):

- 130 faces, **0 page errors**; body-text SHA-256, metadata SHA,
  HTTP status, title, heading skips (13 filed), dup ids, dangling
  refs, empty names, unlabeled controls, img alt, tokens, h1 count,
  mains, nav landmark names — **identical on all 130 faces**
  before/after.
- `div[role=navigation]` rendered 1 → 0 (home nav element count
  5 → 6, landmark name "Quick actions" unchanged);
  `aria-haspopup` instances 112 → 0; header cells with scope
  0 → 22 rendered (practicals 3 `col`, posters 19 `row`), none
  left scopeless on probed faces. Tablist/radiogroup rendered
  0 → 0 signed-out both runs (source-grain cure, journey-pinned).

## 3. Verification (logs in `inc47-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces. One after-probe
run was killed mid-run by a service restart and was rerun whole;
the completed run is the evidence. Probe-spawned next-servers on
3120–3123 (this lane's, cwd-verified) were stopped after; ports
clear.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **498/0** (+5 J-aria-roles; none weakened; F2/F3 pin untouched) |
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
  Independent acceptance (Slappy2) still owed for Increments 12–47.

Files changed (16 source files + journey harness + this report).
`inc47-logs/` untracked, as prior increments.

## 4. Filed, not cured

- Visual-only selected state outside the six cured containers:
  `on`/`picked` mode buttons with no `aria-pressed` remain in
  RookiePackRuns/LabRookieRuns run-mode groups, LabLabeling,
  LabSequencer, PlanFind, TriageSort, ReadTheImager palette and
  inner pickers, ReadTheDoor inner pickers and others — same
  honesty class, wider than this increment's composite-role scope;
  filed for its own census-and-cure pass, not partially guessed.
- WordGames crossword/word-search tables: interactive grids carried
  as data tables with `aria-label`; grid semantics need
  row/gridcell structure and keyboard design — filed.
- Kids `role="grid"`/`gridcell` (bingo, word-search) and
  `role="list"` with button children (StationTour): same
  required-children class, Kids surfaces untouched by this lane's
  fence — filed for the Kids ruling lane.
- `target="_blank"` links (28 instances, 5 rendered faces, Inc46)
  still announce no new tab; dynamic-route titles (4), heading-order
  skips (13 faces), honeypot `input[name=website]`, signed-in
  first-render branches: unchanged, filed.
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
