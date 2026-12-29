# Implementation Report — Increment 35: lint remainder, provably-safe subset

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `a64935e` (Increment 34,
verified first-hand). Local commit only — no push, no merge, no deploy,
no sends, no spend, no deletions. Authority: Batch 37 item 1 under the
Standing Development Authorization, Eric Miller Dec 23, 2026 standing
orders. Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME
0/152 tree grain, pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, original-pool gate closed
(`rulingReference` null, untouched), Kids Corner move NOT executed,
Inc28/29 packages NOT attempted, ESLint config untouched.

## 1. Reproduction (first-hand)

`npx eslint app components lib -f json` at baseline HEAD reproduces the
filed remainder **exactly: 24 problems (20 errors, 4 warnings, 14
files)** (`inc35-logs/eslint-before.json`), matching the Inc32 filing
(Inc33/34 zero new):

| Rule | Sev | Before | After | Disposition |
|---|---|---|---|---|
| react-hooks/set-state-in-effect | error | 12 | 9 | 3 cured (documented exemption), 9 filed |
| react-hooks/refs | error | 8 | 8 | filed |
| @next/next/no-location-assign-relative-destination | warn | 3 | 3 | filed (Eric/product decision) |
| react-hooks/exhaustive-deps | warn | 1 | 1 | filed (PhotoIdDeck clock) |
| **Total** | | **24** (20E/4W, 14 files) | **21** (17E/4W, 12 files) | 3 cured, 21 filed, zero new |

Zero new problems (no new file/rule pairs; `inc35-logs/eslint-after.json`).
Every one of the 24 sites was read first-hand this increment. The cure
line follows the Inc31/Inc32 precedent: a documented per-line exemption
only where the pattern is correct-by-construction (pure browser-source
hydration read, or async-load fetch whose synchronous limb is only a
loading-state reset / that same hydration read) and conversion is not
rendering-identical. Timer/state-machine transitions, side-effecting
mounts, derivation questions, engine refs, clock deps and reload
semantics stay filed — exempting those would paper over restructuring
that is possible in principle and needs browser timing verification or
an Eric/product ruling.

## 2. Cured — documented exemptions, comment-only (3)

Diff is **comment-only: 2 files, +3 lines** (`git diff --stat`
verified), rendering provably identical:

- **kids-consent/ConsentFlow.tsx:120** (now :121) — pure hydration
  read: `setDeviceReceipt(readDeviceReceipt())` on mount / view change.
  `readDeviceReceipt` (lib/kids-consent.ts:399) is localStorage-only
  with shape validation; initial state is the server-rendered default
  (null). A lazy initializer would hydration-mismatch;
  `useSyncExternalStore` changes first-paint sequencing and needs a
  cached-identity snapshot for the parsed value. Exactly the Inc32
  hydration-read class (18 sites); this site was filed in Inc32 as
  "device-receipt read" and is cured now on the same justification,
  re-verified first-hand.
- **kids-consent/ConsentFlow.tsx:250** (now :252) — async load:
  `refreshExisting` setState runs after awaited manage-view /
  my-consent fetches; the only synchronous limb is the signed-out
  no-token path into `refreshDeviceReceipt`, i.e. the same
  localStorage hydration read above. Inc31 async-load class.
- **TgFixWork.tsx:81** (now :82) — async load: gate fetch on mount /
  round change; the only synchronous setState is the loading-state
  reset inside `fetchGate` (initial state is already `loading`; on
  round change it clears the stale chain before the fetch). Deriving
  loading from a round key would restructure load/note sequencing —
  not rendering-identical. Inc31 async-load class, with the
  synchronous limb named in the justification (not hidden).

## 3. Playwright headless before/after

Fresh production builds before and after, served locally
`GATE_ENABLED=0`, playwright-core driving existing headless Chrome 159
(Inc24/31/32 pattern; probe `inc35-logs/playwright-probe.mjs`, results
`playwright-before/after.json` + `.log`). **5/5 pass before, 5/5 pass
after; body-text SHA-256 identical on all 5 faces**, input/textarea
value hashes identical, zero page errors both runs:

- `/junior-fire-academy` (ConsentFlow, signed-out, no token):
  sha `7f6df37f…be50` both.
- `/junior-fire-academy?manage=bogus-token-inc35` (manage-view async
  limb, bogus token rejected): sha `e07778c8…23e` both.
- `/junior-fire-academy` with a seeded device receipt in localStorage
  (receipt hydration read + validate-receipt async limb exercised —
  body SHA differs from the unseeded face, proving the read surfaces;
  stored receipt bytes unchanged): sha `cbf52667…285` both.
- `/lab/fix-the-work` (TgFixWork gate fetch, signed-out gate-closed
  face): sha `de875c8b…e52d` both.
- `/` home control: sha `371045f1…af49` both.

Headless evidence only: **browser/real-device/screen-reader NOT
TESTED**.

## 4. Filed, not cured — per-item reasons (21)

**set-state-in-effect, side-effecting mount effects (2)** —
FlashcardsPlayer:197 (schedule store write-back + `?deck=` deep-link
deck start; journey J-lint-debt-5.2 pins it unexempted),
MaydayScenario:53 (run resume across five state setters + feed
message; state machine, not a read). Restructuring judgment + seeded
browser verification required; an exemption would hide side effects,
not document a correct pattern.

**set-state-in-effect, transitions/timers/resets (6)** — each is a
state-machine transition driven by a clock or prop change; a real cure
exists in principle (derive, adjust-state-during-render, move into the
tick/event) but every variant changes a render/flash/timing window, so
identical behavior is unprovable without browser timing verification:
DiagnosticRunner:257 (deadline tick → review; deriving phase changes
autosave-effect and return-to-run sequencing), FieldModeDrills:59
(per-drill current/error reset + clock start; render-adjust removes
the one-frame stale-feedback render and moves clock start),
IbcQuiz:112 (expiry auto-submit; moving submit into the tick changes
busy/0:00 commit ordering and the timeLimitSec=0 entry), PhotoIdDeck:159
(drill per-card clock reset on deal; event-driven init must audit
every deal entry point or the clock breaks), SignInFilmPopup:200
(faded/armed reset on close; armed drives the focus/Escape effect, so
deriving changes effect sequencing), SprintWaitlistForm:27 (email
prefill only-if-empty; derivation differs on account switch and on
user-clears-field — product semantics, not a mechanical cure).

**set-state-in-effect, marks merge (1)** — FlashcardsPlayer:503
(merged marks computed from store/diags/streak, localStorage write +
`pd-marks` event dispatch, then setEarned). Side-effecting derivation;
restructuring changes when the write/event fires relative to render.
Browser verification required.

**refs (8)** — GuidedBreathingTool ×7 (lines 164, 165, 244, 247, 250
×2, 268: engine-as-state read during render under a 100 ms tick;
curing is animation-timing restructuring — phase label, scale,
seconds-left and round count all read `engine.current`), QuizEngine:1438
(`dwellRef.current` read in cite-mode result render; dwell-close
timing not provable from the render site — moving dwell into state
changes result-render identity). Both pinned filed by journey
J-lint-debt-5.3/6.2.

**exhaustive-deps (1)** — PhotoIdDeck:198 clock effect, untouched
(adding `finishRound`/`cardIdx`/`round.cards.length` re-runs the
effect and resets the drill clock; journey-pinned deps
`[phase, mode, pos, round.id, round.targetSec]`).

**no-location-assign (3)** — get-hired reload semantics
(app/profile/get-hired/page.tsx:79, [runId]/run-room-client.tsx:160,
:172), untouched: full-reload navigation after draw/abandon/next-loop
vs router push is an Eric/product decision (journey-pinned, no
`useRouter` substitution).

## 5. Verification (logs in `inc35-logs/`)

Full regression on the after build, all exit 0:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, boundary BOUNDARIES HOLD |
| Playwright headless before/after | 5/5 both, body-text SHA identical all 5 faces (§3) |
| Journey battery | 436/0 (+3 J-lint-debt-6, none weakened) |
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
| ESLint full tree | 24 → 21 as tabled, zero new |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after and to the standing pin,
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (`inc35-logs/data-manifest-before/after.txt`, diff empty, also
  identical to Inc34 after-manifest).
- **Holds intact**: zero `origpool:` in prerendered HTML faces;
  gate-on signed-out 401 (prerender probe + gate posture).
- Served probes left four orphaned `next-server` processes on ports
  3120–3123 (the Inc28–34 pattern); killed after the probes, ports
  verified clear. No check weakened or skipped.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as such).
  Independent acceptance (Slappy2) still owed for Increments 12–35.

Files changed (3 source + report/logs): `components/kids-consent/ConsentFlow.tsx`
(+2 comment lines), `components/TgFixWork.tsx` (+1 comment line),
`webapp/scripts/journey-academies-harness.mjs` (+3 J-lint-debt-6 pins),
plus this report and `inc35-logs/`. `webapp/eslint.config.mjs`
untouched.

## 6. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed (`rulingReference` null,
untouched) · pricing DEFERRED, nothing re-priced · untracked tree
items preserved unstaged · no push/merge/deploy; this tree's HEAD is
local-only.
