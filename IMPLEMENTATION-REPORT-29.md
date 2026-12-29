# Implementation Report — Increment 29: filed lint debt, safe subset

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `d3b0d30` (Increment 28,
verified first-hand before building; untracked custody
`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/` preserved unstaged, untouched).
Local commit only — no push, no merge, no deploy, no sends, no spend.
Authority: Batch 30 item 2 under the Standing Development Authorization
(isolated development/defect correction/non-destructive testing), Eric
Miller Dec 23, 2026 standing orders. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152, pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, original-pool gate closed (`rulingReference` null, untouched),
no content bytes changed, ESLint config **not** weakened.

## 1. Reproduction (first-hand)

`npx eslint app components lib -f json` at baseline HEAD reproduces
Increment 26's filed remainder **exactly: 68 problems (53 errors,
15 warnings) in 40 files** (`inc29-logs/eslint-before.json`):

| Rule | Sev | Before | After | Disposition |
|---|---|---|---|---|
| react-hooks/set-state-in-effect | error | 38 | 38 | filed |
| react-hooks/refs | error | 8 | 8 | filed |
| @next/next/no-img-element | warn | 7 | 7 | filed |
| react-hooks/purity | error | 6 | 6 | filed |
| react-hooks/exhaustive-deps | warn | 4 | 1 | **3 cured**, 1 filed |
| @next/next/no-location-assign-relative-destination | warn | 3 | 3 | filed |
| @next/next/no-html-link-for-pages | error | 1 | 1 | filed |
| jsx-a11y/role-supports-aria-props | warn | 1 | 0 | **cured** |
| **Total** | | **68** (53E/15W) | **64** (53E/11W) | 4 cured, 64 filed |

Zero new problems (set-difference of before/after problem keys empty;
`inc29-logs/eslint-after.json` + `eslint-after-summary.txt`, 39 files).
ESLint exit 1 remains, on the filed set only.

## 2. Cured — mechanical, behavior-identical with proof (4)

- **jsx-a11y/role-supports-aria-props ×1**
  (`app/start-here/kids-corner/page.tsx`): removed
  `aria-disabled="true"` from the pending nav-card `<article>`.
  Proof of identity: (a) `aria-disabled` is unsupported on the
  `article` role — assistive technology ignores it there, so nothing
  announced changes; (b) the card is non-interactive (no href, no
  handler, not focusable) and its pending state is already carried in
  visible text by the `kids-status` line (`{card.pending}`) inside
  the card; (c) no CSS keys on this element's attribute — the only
  `[aria-disabled]` selector in the estate is `.btn[aria-disabled]`
  in `globals.css`, and the card carries `kids-nav-card` classes, not
  `btn`; its pending styling is `.kids-nav-card-pending`, untouched.
  A source comment records why the attribute stays off.
- **react-hooks/exhaustive-deps ×3** (`components/QuizEngine.tsx`):
  added `exam` to the dependency arrays of `persist`,
  `clearSavedRun`, and the resume-gate effect. Proof of identity:
  each array already contained an intermediary callback whose own
  dependency array contains `exam` — `persist` depends on
  `buildRunState` (deps include `exam`), `clearSavedRun` on
  `clearMirror` (deps `[cert, runMode, exam]`), the resume effect on
  `readMirror` (deps `[cert, runMode, exam]`). Any `exam` change
  therefore already recreated each callback/effect with a fresh
  closure before this change; declaring `exam` directly introduces
  zero new recreations or effect re-runs in any render sequence.
  Journey pins J-lint-debt-2.2/.3 hold both halves of the proof
  (declared deps + intermediary deps) so a future edit cannot
  silently break the identity.
- Journey battery gained 4 `J-lint-debt-2` assertions (aria cure +
  status text intact, QuizEngine deps, intermediary-dep proof,
  filed items untouched + holds): **411 passed, 0 failed** (was
  407/0 at Inc28, none weakened).

Files changed (3): `webapp/app/start-here/kids-corner/page.tsx`,
`webapp/components/QuizEngine.tsx`,
`webapp/scripts/journey-academies-harness.mjs`, plus this report and
`inc29-logs/`. `webapp/eslint.config.mjs` untouched.

## 3. Filed, not cured — per-item reasons (64)

- **react-hooks/set-state-in-effect ×38, refs ×8, purity ×6** (React
  Compiler rules): curing means component restructuring (state/effect
  timing, hydration, timer/animation behavior) that needs browser
  verification, which is NOT TESTED. Stay filed whole, per task
  fence. Full file/line list in `inc29-logs/eslint-after.json`.
- **@next/next/no-img-element ×7** (`app/page.tsx` purpose-grid
  cards): each `<img>` already carries a hand-tuned responsive
  `srcSet` (480/768/1024w WebP), explicit `sizes`, `loading="lazy"`,
  `decoding="async"`. `next/image` is **not** provably identical: it
  rewrites URLs through the `/_next/image` optimizer (re-encode at
  default quality, deviceSizes srcSet instead of the tuned widths,
  different preload/LCP behavior, optimizer bandwidth/cost on the
  host). Needs a sizes/quality/loading decision + browser/LCP
  verification. Filed.
- **react-hooks/exhaustive-deps ×1** (`components/PhotoIdDeck.tsx`
  clock effect, missing `cardIdx`, `finishRound`,
  `round.cards.length`): **not** mechanical. `finishRound` is a plain
  function recreated every render — adding it re-runs the effect on
  every render, clearing and recreating the drill interval and
  resetting `setSecondsLeft(round.targetSec)`, so the per-card clock
  would never tick down. Curing requires wrapping `finishRound` in
  `useCallback` with its own dependency restructuring (stat/store/
  mode/round) plus timer-behavior verification in a browser. Adding
  only `round.cards.length` would not clear the warning. Filed whole.
- **no-location-assign-relative-destination ×3** (get-hired):
  `window.location.href` full reloads vs router navigation is a
  state-reset semantics choice, not provably identical. Filed.
- **no-html-link-for-pages ×1** (`app/global-error.tsx`): plain-anchor
  full reload from the global error boundary is plausibly intentional
  recovery behavior (router state may be the thing that broke).
  Filed.

## 4. Verification (logs in `inc29-logs/`, 19 files)

Full regression on a fresh production build, all exit 0:

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, boundary BOUNDARIES HOLD (188 accounted) |
| Journey battery | 411/0 (+4 J-lint-debt-2, none weakened) |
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
| ESLint full tree | 68 → 64 as tabled, zero new |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after (`diff` empty), both
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (the standing pin; manifests in `inc29-logs/`).
- **Holds intact**: zero `origpool:` in prerendered faces (grep over
  `.next/server/app` HTML = 0); ERG quarantine fence serves (gate
  posture: quarantined lesson serves its fence, never the fenced
  items; boundary check held-hash sweep clean, quarantined player
  only at its quarantine path); gate-on signed-out 401 (prerender
  probe + gate posture).
- One environment note: four orphaned `next-server` processes
  (PPID 1, started 13:12 PST, before this increment) held the probes'
  hardcoded ports 3120–3123, the same pattern Increment 28 recorded.
  They were killed, ports verified clear, and all served probes ran
  clean against this increment's build. No check weakened or skipped.
- **Browser/screen-reader/real-device NOT TESTED** (source, build,
  HTTP and server-log level evidence only). Independent acceptance
  (Slappy2) still owed for Increments 12–29.

## 5. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed (`rulingReference` null,
untouched) · pricing DEFERRED, nothing re-priced · untracked tree
items (`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/`) preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
