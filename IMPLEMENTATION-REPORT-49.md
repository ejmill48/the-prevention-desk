# Implementation Report 49 — Visual-only selected state exposed, second sweep (btn/alt class, style-helper and inline-background forms)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `ec0a89c`
(Increment 48) verified first-hand before any edit; tree clean apart
from preserved untracked items (SLAPPY2-ACCEPTANCE/, inc11-logs/,
incoming/increment-12-inc03r2-bank/ gate-rejected untouched, prior
inc*-logs/). Local commit only — no push, no merge, no deploy, no
spend, no deletions, no permission changes.
Increment 48 cured selected state carried by `on`/`picked` classes.
This increment executes the same honesty class in the three forms
that census could not see: selection carried by a `btn` vs
`btn alt`/`btn ghost` (or `gbtn`/`gbtn alt`, template `ghost`/`alt`)
class choice, by an inline-style helper (`chip`/`chipBtn`/`stepBtn`/
`optBtn`) taking the comparison, and by an inline `background`
ternary on the selected item. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain, pricing DEFERRED
(nothing re-priced), scoredSimulationEligible:false, Talk to
Dispatch dark, ERG quarantine fenced (HM_AWARENESS-M2-L02, 5 items,
not rewritten), FO1 70 governs / 165 candidate only, original-pool
gate closed, Kids Corner entangled filed not executed (move NOT
made), journey-audit F2/F3 untouched (Eric/policy), seating/
bank-of-record untouched, heading-order 13 / site-map 48 / lint-21 /
brand 404 / contrast untouched (filed, not guessed).

## 1. Audit — reproduced first

Brace-aware source census of every `<button>` in `app/` +
`components/` whose selected state is carried by one of the three
forms above (`inc49-logs/census.py`, `census-before.txt` regenerated
from baseline HEAD bytes): **40 sites, 25 without `aria-pressed`,
15 already carrying it** (the tree's established pattern, e.g.
AskTheDesk scope, EditionTab, ErgWalk/PumpPanel mode, MiniDiagnostic
ghost picks, PhotoIdDeck mode, TgCasebook `optBtn(picked === i)`).
The 25 span 11 non-Kids components: DailyBoardGame (4: cert + board
view chips), ErgDrill (1: mode), IncidentCommanderChallenge (2:
node/item picks), InspectionGame (2: selected finding, scene hotspot
+ findings list), LibraryClient (2: cert filter), MiniSim (1:
answer picks), PhotoIdDeck (1: round picker), TechWalk (3: mode,
gate pick, closer), TgClearPath (3: shell + fixture chips),
TgFixWork (2: mastery picks, picked step), TheCall (4: mode +
decision/feature picks). Selected state was conveyed by class or
inline style alone, so assistive tech announced every option
identically whether chosen or not.

Fresh production build at baseline (GATE_ENABLED=0, exit 0, 558
pages, BOUNDARIES HOLD) + 130-face headless probe
(`inc49-logs/playwright-before.log`, playwright-core + headless
Chrome 159, signed-out, 0 page errors): rendered
`button[aria-pressed]` = 32 across 4 faces, none of the 25 cured
controls rendering at initial signed-out render (interaction- or
lab-gated). Defect is therefore source/interaction grain, stated as
such — same grain as Increments 47–48.

Excluded from the census, filed not cured (§4): `right`/`wrong`
closer buttons and LabSequencer `placed` chips (disabled,
post-answer state), SizeUp visited chip (Inc48 filing), Kids
`is-correct`/`is-checked`/`is-found` (Kids fence), DispatchChatBox
`home` class (layout, not selection), QuizEngine run-map
(`aria-current` already carried).

## 2. Cure — semantics only, no copy invented

`aria-pressed={EXPR}` added at the **25 sites**, EXPR being the
exact condition that drives the class/style/background choice. No
class, handler, copy or layout changed: the 25-site diff is
byte-identical to baseline after stripping the added attributes
(verified mechanically per file). Census after
(`inc49-logs/census-after.txt`): 40 sites, **0 without
`aria-pressed`**.

After (fresh production build, same probe,
`inc49-logs/playwright-after.log`): 130 faces, **0 page errors**;
body-text SHA-256, metadata SHA, HTTP status, title, heading skips
(13 filed), dup ids, dangling refs, empty names, unlabeled
controls, img alt, tokens, h1 count, mains, nav landmark names and
rendered pressed buttons (32) — **identical on all 130 faces**
before/after (`inc49-logs/playwright-diff.txt`), as expected for an
interaction-grain semantics cure. Probe port 3194 clear after.

## 3. Verification (logs in `inc49-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces signed-out.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **508/0** (+5 J-pressed-state-2, incl. estate census pin 40/0; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS 48/48 contracts |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (168 served responses; port-remapped copy 3195 — shipped port 3120 held by another lane's server, script unmodified) |
| Gate posture probe | ALL POSTURES AS SPECIFIED (port-remapped copy 3196–3198 — 3121–3123 likewise held, script unmodified) |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| check-site-map | 48 problems, byte-identical problem set to Inc48 (exit 1 by design, check unmodified) |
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
  Independent acceptance (Slappy2) still owed for Increments 11–49
  (Inc11 payloads PASS / Build-Journey HOLD as recorded).

Files changed (11 source files + journey harness + this report).
`inc49-logs/` untracked, as prior increments.

## 4. Filed, not cured

- `right`/`wrong` closer buttons (ErgWalk, GateCircuit, LabLabeling,
  LabSequencer, TgMarkStem autopsy) and LabSequencer `placed`
  chips: disabled post-answer/placed state; whether pressed is the
  right exposure for a locked answer is a design call, not guessed.
- SizeUp visited-side chip (Inc48): unchanged, needs visited-vs-
  current design call.
- WordGames crossword/word-search tables and Kids
  grid/list required-children, Kids `is-correct`/`is-checked`/
  `is-found` selected/correct state: unchanged, Kids surfaces
  untouched by this lane's fence.
- 55 buttons without a `type` attribute (DailyBoardGame, IbcQuiz,
  InspectionRunner, Tg* games, error faces): none proven inside a
  form in this pass; filed for its own census before any cure.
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
F2/F3 filed uncured · untracked tree items preserved unstaged ·
no push/merge/deploy; this tree's HEAD is local-only.
