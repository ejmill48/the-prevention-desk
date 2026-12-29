# Implementation Report — Increment 32: hydration-read exemptions, rendering-identical subset

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `3b9e46d` (Increment 31,
verified first-hand; untracked custody `SLAPPY2-ACCEPTANCE/`,
`inc11-logs/`, `incoming/increment-12-inc03r2-bank/` preserved unstaged,
untouched). Local commit only — no push, no merge, no deploy, no sends,
no spend. Authority: Batch 34 item 1 under the Standing Development
Authorization, Eric Miller Dec 23, 2026 standing orders. Posture
unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain,
pricing DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, original-pool gate closed (`rulingReference`
null, untouched), ESLint config untouched.

## 1. Reproduction (first-hand)

`npx eslint app components lib -f json` at baseline HEAD reproduces
Increment 31's filed remainder **exactly: 42 problems (38 errors,
4 warnings, 30 files)** (`inc32-logs/eslint-before.json`):

| Rule | Sev | Before | After | Disposition |
|---|---|---|---|---|
| react-hooks/set-state-in-effect | error | 30 | 12 | 18 cured (documented exemption), 12 filed |
| react-hooks/refs | error | 8 | 8 | filed |
| @next/next/no-location-assign-relative-destination | warn | 3 | 3 | filed (Eric/product decision) |
| react-hooks/exhaustive-deps | warn | 1 | 1 | filed (PhotoIdDeck clock) |
| **Total** | | **42** (38E/4W) | **24** (20E/4W, 14 files) | 18 cured, 24 filed, zero new |

Zero new problems (no new file/rule pairs; `inc32-logs/eslint-after.json`).

## 2. Cured — pure hydration reads, documented exemption (18)

Every site was read first-hand and verified pure: the effect's only
work is setting state from a browser-only source (localStorage,
matchMedia, URL params, device date) on mount or identity-key change,
plus in some cases a `loaded` flag that gates the write-back effect.
Initial state is the server-rendered default in every case, so:

- a lazy `useState` initializer reading the browser value would
  hydration-mismatch against the server HTML;
- `useSyncExternalStore` would change first-paint sequencing (value
  applied in the hydration pass instead of after first paint — flash
  timing changes), and for parsed-JSON values also requires a
  cached-identity snapshot contract to avoid render loops — real
  restructuring, not rendering-identical;
- for TabMapCapture, `useSearchParams` would additionally force a
  Suspense boundary / static-rendering change.

Conversion is therefore not rendering-identical at any of the 18
sites; disposition follows the estate's Inc30/Inc31 documented-
exemption pattern: one per-line `eslint-disable-next-line` carrying
the source-specific reason, **comment-only diff** (18 files, +1 line
each, `git diff --stat` verified), rendering provably identical:

ExamScoreLines (localStorage scores/mirrors), GuidedBreathingTool
(matchMedia reduced-motion), PhotoIdDeck (localStorage round store),
ReadTheDoor (door store), ShiftRecoveryTool, SleepRoutineTool,
StressReflectionTool, StudyPlanChecklist, SupportPlanTool,
TabMapCapture (URL params), kids/CompletionCertificate (device date),
kids/EscapePlanBuilder, kids/EscapePlanGame, kids/LessonReader,
kids/OnlineColoring (saved sheet work; the store ref mirror is part
of the same load), kids/PassportBook, kids/SpotHazardGame,
kids/StationTour.

Two hydration-shaped sites were **not** exempted because the effect
does more than read: FlashcardsPlayer:197 (writes the schedule store
back and starts a deep-linked deck — side effects) and
MaydayScenario:53 (multi-state run resume + feed message — state
machine). Both filed below.

## 3. Playwright headless before/after

Fresh production builds before and after, served locally
`GATE_ENABLED=0`, playwright-core driving existing headless Chrome 159
(Inc24/31 pattern; probe `inc32-logs/playwright-probe.mjs`, results
`playwright-before/after.json` + `.log`). **19/19 pass before, 19/19
pass after; body-text SHA-256 identical on all 18 faces probed**, and
input/textarea value hashes identical:

- Seeded device-local values surface identically before/after
  (shift-recovery note, sleep-routine window seeded via init script —
  the hydration read itself exercised, not just the shell).
- Breathing (reduced-motion emulated), stress, support, tab-map
  `?l=1` (ok face) and idle, photo-id, study-plan, exam-system: 200,
  hashes identical.
- Kids faces (certificate, passport, spot-hazard, station-tour,
  escape-plan, escape-game, lesson-1, coloring): **404 signed-out in
  this posture, pre-existing and identical before/after** — their
  hydration reads are NOT exercised headless; the cure there rests on
  the comment-only diff. Same for ReadTheDoor (lab-gated face not
  probed).
- Page errors: 34 both runs, all pre-existing React #418 hydration
  errors (4 per kids 404 face, 1 each on study-plan and exam-system;
  zero on the other ten faces) — identical before/after, filed as an
  observation for a future increment, not cured or worsened here.
  Total console errors 116 before / 117 after (resource-404 noise).

Headless evidence only: **browser/real-device/screen-reader NOT
TESTED**.

## 4. Filed, not cured — per-item reasons (24)

**set-state-in-effect, side-effecting mount effects (2)** —
FlashcardsPlayer:197 (store write-back + deep-link deck start),
MaydayScenario:53 (run resume across six state setters + feed).
Restructuring judgment + seeded browser verification required.

**set-state-in-effect, transitions/timers/resets (10)** — unchanged
from Inc31 filing: DiagnosticRunner:257 (deadline → review),
FieldModeDrills:59 (per-drill reset + clock), FlashcardsPlayer:503
(marks merge + localStorage write + event dispatch), IbcQuiz:112
(expiry auto-submit), PhotoIdDeck:159 (drill clock reset),
SignInFilmPopup:200 (fade/armed reset), SprintWaitlistForm:27 (email
fill — derivation differs on account switch), TgFixWork:81
(synchronous loading state), kids-consent/ConsentFlow:120
(device-receipt read), kids-consent/ConsentFlow:250 (synchronous
no-receipt path).

**refs (8)** — GuidedBreathingTool ×7 (engine-as-state under a 100 ms
tick; curing is animation-timing restructuring), QuizEngine:1438
(`dwellRef` in cite-mode result render; dwell-close timing not
provable from the render site).

**exhaustive-deps (1)** — PhotoIdDeck:198 clock effect, untouched
(adding `finishRound` resets the drill clock every render).

**no-location-assign (3)** — get-hired reload semantics, untouched
(Eric/product decision).

**Observation filed** — pre-existing React #418 hydration errors on
kids 404 faces (×4 each), study-plan and exam-system (×1 each),
identical before/after (§3). Cause not investigated this increment;
not introduced or worsened by Inc32 (comment-only diff).

## 5. Verification (logs in `inc32-logs/`)

Full regression on the after build, all exit 0:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, boundary BOUNDARIES HOLD (188 accounted) |
| Playwright headless before/after | 19/19 both, body-text SHA identical all 18 faces (§3) |
| Journey battery | 423/0 (+4 J-lint-debt-5, none weakened; J-lint-debt.2 pin updated to name GuidedBreathingTool's single Inc32 exemption exactly) |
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
| Prerender-warning probe | 17/0 (gate-on signed-out 401, zero warnings) |
| tsc --noEmit | 0 (empty log) |
| ESLint full tree | 42 → 24 as tabled, zero new |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin,
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (`inc32-logs/data-manifest-after.txt`, diff vs Inc31 empty).
- **Holds intact**: zero `origpool:` in prerendered faces; gate-on
  signed-out 401 (prerender probe + gate posture).
- Served probes left four orphaned `next-server` processes on ports
  3120–3123 (the Inc28–31 pattern); killed after the probes, ports
  verified clear. No check weakened or skipped.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as such).
  Independent acceptance (Slappy2) still owed for Increments 12–32.

Files changed (20): the 18 source files in §2,
`webapp/scripts/journey-academies-harness.mjs`, plus this report and
`inc32-logs/`. `webapp/eslint.config.mjs` untouched.

## 6. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed (`rulingReference` null,
untouched) · pricing DEFERRED, nothing re-priced · untracked tree
items preserved unstaged · no push/merge/deploy; this tree's HEAD is
local-only.
