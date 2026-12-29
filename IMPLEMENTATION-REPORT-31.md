# Implementation Report — Increment 31: React Compiler hooks, behavior-neutral subset

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `91d2013` (Increment 30,
verified first-hand; untracked custody `SLAPPY2-ACCEPTANCE/`,
`inc11-logs/`, `incoming/increment-12-inc03r2-bank/` preserved unstaged,
untouched). Local commit only — no push, no merge, no deploy, no sends,
no spend. Authority: Batch 33 item 2 under the Standing Development
Authorization, Eric Miller Dec 23, 2026 standing orders. Posture
unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain,
pricing DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, original-pool gate closed (`rulingReference`
null, untouched), ESLint config untouched, Inc28/29 acceptance packages
not attempted (await Eric's fresh yes).

## 1. Reproduction (first-hand)

`npx eslint app components lib -f json` at baseline HEAD reproduces
Increment 30's filed remainder **exactly: 56 problems (52 errors,
4 warnings)** (`inc31-logs/eslint-before.json`):

| Rule | Sev | Before | After | Disposition |
|---|---|---|---|---|
| react-hooks/set-state-in-effect | error | 38 | 30 | 8 cured (documented exemption), 30 filed |
| react-hooks/refs | error | 8 | 8 | filed |
| react-hooks/purity | error | 6 | 0 | **6 cured (code)** |
| @next/next/no-location-assign-relative-destination | warn | 3 | 3 | filed (Eric/product decision) |
| react-hooks/exhaustive-deps | warn | 1 | 1 | filed (PhotoIdDeck clock) |
| **Total** | | **56** (52E/4W) | **42** (38E/4W, 30 files) | 14 cured, 42 filed, zero new |

Zero new problems (no new file/rule pairs; `inc31-logs/eslint-after.json`).

## 2. Cured — purity, code change, semantics identical (6)

Impure clock reads that only ever run in event handlers (or, for
`phaseElapsedMs`, in the tick-driven render the pace loop already
forces) were flagged because the functions were plain render-scope
declarations. Wrapping them in `useCallback` with exact dependency
arrays declares the handler boundary to the compiler; bodies are
byte-identical, dependency arrays name every reactive value read, and
the callbacks are consumed only as same-component `onClick` handlers
(no memoized child receives them), so identity timing cannot change
behavior:

- `components/FieldModeDrills.tsx` — `answer` (performance.now lookup
  clock) → `useCallback([drill, current, busy, stateId])`.
- `components/LabRookieRuns.tsx` — `pick` (Date.now pace) →
  `useCallback([current, picked, answers, items.length, tab])`; plus
  `useRef<number>(Date.now())` → `useRef<number>(0)`: the initial value
  is provably dead — `pick` requires a current item, and every entry
  into a run overwrites `itemStart` first (`startRun`, the first-item
  effect, and the post-pick timeout). The impure initializer was also
  re-evaluated on every render and discarded.
- `components/GuidedBreathingTool.tsx` — `playCue` (`useCallback([])`,
  refs only; added to the pace-loop effect deps as a stable identity,
  no re-run change), `phaseElapsedMs` (`useCallback([running])`),
  `startPause` (`useCallback([running, pattern, phaseElapsedMs,
  playCue])`), `choosePattern` (`useCallback([])`).

## 3. Cured — async-load false positives, documented exemption (8)

Eight `set-state-in-effect` flags trace a call to an async `load()`
whose **every** setState runs after an awaited `fetch` — there is no
synchronous setState in the effect body and no cascading render; the
rule traces the call, not the await boundary (verified per site
first-hand; a `.catch()` chain was tested and does not change the
trace). Disposition follows the estate's Inc30 documented-exemption
pattern: one per-line `eslint-disable-next-line` carrying the reason,
comment-only diff, rendering provably identical:

- `app/profile/get-hired/[runId]/run-room-client.tsx` (load → fetch run)
- `app/profile/get-hired/page.tsx` (load → fetch dashboard)
- `app/profile/inbox/page.tsx` (load → fetch inbox)
- `components/CompPersonas.tsx` (load → fetch comp personas)
- `components/InterviewHistory.tsx` (load → fetch recordings)
- `components/ResumeVault.tsx` (load → fetch member files)
- `components/ReviewerSection.tsx` (load → fetch reviewer)
- `components/ProfilePhoto.tsx` (loadPhoto → fetch photo blob)

Sites with a genuinely synchronous setState before the first await
were **not** exempted (TgFixWork loading state, ConsentFlow receipt
read — filed below).

## 4. Playwright headless before/after (each cure class)

Fresh production builds before and after, served locally
`GATE_ENABLED=0`, playwright-core 1.66.1 driving existing headless
Chrome 159 (Inc24 pattern; probe in `inc31-logs/playwright-probe.mjs`,
results `playwright-before/after.json` + `.log`). **11/11 pass before,
11/11 pass after, logs identical except the run label** — including
body-text SHA-256 identity on every face probed:

- Guided breathing (purity class, interactive): Start → "Breathe in" +
  Pause; Pause → "Keep going"; choose Long exhale → "Ready when you
  are" + 4 · 6 — identical before/after.
- Lab ladder + Field Mode WA (purity class faces): entitlement/grant-
  gated signed-out in this posture (ladder serves its upsell face,
  /field-mode/wa answers 404 signed-out — pre-existing, unchanged);
  face text hashes identical before/after. The `pick`/`answer`
  handlers themselves are NOT exercised headless (gated); their cure
  rests on the code-identity argument in §2.
- Get Hired / Inbox / Profile (async-exemption class, signed-out):
  faces render, text hashes identical before/after (comment-only diff).
- No page errors either run (pre-existing resource 404s + Vercel
  insights MIME refusal in local serve, identical both runs).

Headless evidence only: **browser/real-device/screen-reader NOT
TESTED**.

## 5. Filed, not cured — per-item reasons (42)

**set-state-in-effect, hydration reads (20)** — synchronous setState
from localStorage/window/URL on mount. Curing means
`useSyncExternalStore` or lazy initializers, which change first-paint/
hydration sequencing (flash timing, server-snapshot contract) and
need signed-in/seeded browser verification beyond this increment's
provably-neutral fence: ExamScoreLines:33, FlashcardsPlayer:197,
GuidedBreathingTool:68 (matchMedia), MaydayScenario:53,
PhotoIdDeck:89, ReadTheDoor:127, ShiftRecoveryTool:118,
SleepRoutineTool:93, StressReflectionTool:105, StudyPlanChecklist:60,
SupportPlanTool:153, TabMapCapture:28 (URL params),
kids/CompletionCertificate:25 (date label),
kids/EscapePlanBuilder:106, kids/EscapePlanGame:244,
kids/LessonReader:60, kids/OnlineColoring:136, kids/PassportBook:104,
kids/SpotHazardGame:66, kids/StationTour:257.

**set-state-in-effect, transitions/timers/resets (10)** — each is a
state-machine transition whose derivation changes render/effect
ordering and needs restructuring judgment + browser verification:
DiagnosticRunner:257 (deadline → review), FieldModeDrills:59
(per-drill reset + clock), FlashcardsPlayer:503 (marks merge +
localStorage write + event dispatch), IbcQuiz:112 (expiry auto-submit,
synchronous busy state), PhotoIdDeck:158 (drill clock reset),
SignInFilmPopup:200 (fade/armed reset), SprintWaitlistForm:27 (email
fill — derivation differs on account switch after typing, verified),
TgFixWork:81 (synchronous loading state), kids-consent/ConsentFlow:120
(synchronous device-receipt read), kids-consent/ConsentFlow:250
(refreshDeviceReceipt sets state synchronously on the no-receipt path).

**refs (8)** — GuidedBreathingTool ×7 (163, 164, 243, 246, 249×2, 267):
the engine ref is the component's state substitute, read during
render under a 100 ms tick; curing means moving phase/cycles/elapsed
into state — animation-timing restructuring. QuizEngine:1438:
`dwellRef` read in the cite-mode result render; curing means
snapshotting dwell at both `setResult` sites in the core grading
engine, and whether dwell can still close after result is not
provable from the render site — filed, not forced.

**exhaustive-deps (1)** — PhotoIdDeck:197 clock effect, untouched per
fence (adding `finishRound` resets the drill clock every render).

**no-location-assign (3)** — get-hired reload semantics, untouched per
fence (Eric/product decision).

## 6. Verification (logs in `inc31-logs/`)

Full regression on the after build, all exit 0:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, boundary BOUNDARIES HOLD (188 accounted) |
| Playwright headless before/after | 11/11 both, logs identical but label (§4) |
| Journey battery | 419/0 (+4 J-lint-debt-4, none weakened; J-lint-debt.2 pin updated to name InterviewHistory's single Inc31 exemption exactly) |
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
| ESLint full tree | 56 → 42 as tabled, zero new |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin,
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (`inc31-logs/data-manifest-after.txt`, diff vs Inc30 empty).
- **Holds intact**: zero `origpool:` in prerendered faces; gate-on
  signed-out 401 (prerender probe + gate posture).
- Served probes left four orphaned `next-server` processes on ports
  3120–3123 (the Inc28–30 pattern); killed after the probes, ports
  verified clear. No check weakened or skipped.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as such).
  Independent acceptance (Slappy2) still owed for Increments 12–31.

Files changed (12): the 11 source files in §2–3,
`webapp/scripts/journey-academies-harness.mjs`, plus this report and
`inc31-logs/`. `webapp/eslint.config.mjs` untouched.

## 7. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed (`rulingReference` null,
untouched) · pricing DEFERRED, nothing re-priced · untracked tree
items preserved unstaged · no push/merge/deploy; this tree's HEAD is
local-only.
