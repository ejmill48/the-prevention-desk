# Implementation Report — Increment 30: lint debt, documented-exemption subset

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `5f60aaa` (Increment 29,
verified first-hand before building; untracked custody
`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/` preserved unstaged, untouched).
Local commit only — no push, no merge, no deploy, no sends, no spend.
Authority: Batch 31 item 1 under the Standing Development Authorization
(isolated development/defect correction/non-destructive testing), Eric
Miller Dec 23, 2026 standing orders. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152, pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, original-pool gate closed (`rulingReference` null, untouched),
no content bytes changed, ESLint config **not** weakened.

## 1. Reproduction (first-hand)

`npx eslint app components lib -f json` at baseline HEAD reproduces
Increment 29's filed remainder **exactly: 64 problems (53 errors,
11 warnings) in 39 files** (`inc30-logs/eslint-before.json`):

| Rule | Sev | Before | After | Disposition |
|---|---|---|---|---|
| react-hooks/set-state-in-effect | error | 38 | 38 | filed |
| react-hooks/refs | error | 8 | 8 | filed |
| react-hooks/purity | error | 6 | 6 | filed |
| @next/next/no-img-element | warn | 7 | 0 | **cured (documented exemption)** |
| @next/next/no-location-assign-relative-destination | warn | 3 | 3 | filed |
| @next/next/no-html-link-for-pages | error | 1 | 0 | **cured (documented exemption)** |
| react-hooks/exhaustive-deps | warn | 1 | 1 | filed |
| **Total** | | **64** (53E/11W) | **56** (52E/4W) | 8 cured, 56 filed |

Zero new problems (set-difference of before/after problem keys empty;
`inc30-logs/eslint-after.json` + `eslint-after-summary.txt`, 37 files).
ESLint exit 1 remains, on the filed set only. The remaining 56 are
exactly the browser-verification-bound set: 52 React Compiler hooks
errors, PhotoIdDeck exhaustive-deps, and 3 reload-semantics warnings.

## 2. Cured — documented exemptions, rendering provably identical (8)

These are **not** `next/image` / `next/link` conversions. Conversion
was re-examined and is still not provably identical (below). The cure
is the estate's own established disposition for intentional,
hand-tuned markup: a per-line `eslint-disable-next-line` carrying the
substantive reason, exactly as the same file's corner-door pictures
already carry (`app/page.tsx` door pictures, hand-tuned 340/680 srcSets)
and as 30+ locked-master `<img>` sites estate-wide carry. The diff is
comment-only (8 insertions, 0 deletions in the two source files), so
rendering identity is provable, and was proven:

- **@next/next/no-img-element ×7** (`app/page.tsx` purpose-grid cards):
  each `<img>` already carries a hand-tuned responsive `srcSet`
  (480/768/1024w WebP), explicit `sizes`, `loading="lazy"`,
  `decoding="async"`. `next/image` is not rendering-identical: it
  rewrites URLs through the `/_next/image` optimizer (re-encode at
  default quality, deviceSizes srcSet instead of the tuned widths,
  different preload/LCP behavior, optimizer bandwidth/cost on the
  host); `unoptimized` would drop the srcSet entirely. Proof of
  identity: fresh production builds before and after; the 7
  purpose-card `<img>` tags extracted from prerendered
  `.next/server/app/index.html` are byte-identical before/after
  (`diff` empty, both SHA-256
  `b8fa08d98f4a772ef8856df67d9e00f3a4e6b5dc89ccdab92865c760f931e78b`;
  `inc30-logs/home-img-tags-before.txt` / `-after.txt`).
- **@next/next/no-html-link-for-pages ×1** (`app/global-error.tsx`):
  the file's own header documents that this boundary **replaces the
  root layout**, cannot rely on app providers, and must define its
  own `<html>/<body>`. A plain-anchor full reload to `/` is the
  recovery path when router/layout state may be the thing that
  broke; substituting `next/link` (router-dependent) is not provably
  identical and could fail in exactly the crash it exists for.
  Proof of identity: comment-only source diff; the anchor is not in
  the prerendered `_global-error.html` shell (client boundary), so
  identity rests on the diff + build/tsc, stated plainly.
- Journey battery gained 4 `J-lint-debt-3` assertions (7 exemptions +
  srcSets intact + no `next/image` import; global-error anchor kept,
  no `next/link`; get-hired reloads untouched; PhotoIdDeck deps
  untouched + ESLint config unweakened): **415 passed, 0 failed**
  (was 411/0 at Inc29, none weakened).

Files changed (3): `webapp/app/page.tsx`,
`webapp/app/global-error.tsx`,
`webapp/scripts/journey-academies-harness.mjs`, plus this report and
`inc30-logs/`. `webapp/eslint.config.mjs` untouched.

## 3. Filed, not cured — per-item reasons (56)

- **react-hooks/set-state-in-effect ×38, refs ×8, purity ×6** (React
  Compiler rules): curing means component restructuring (state/effect
  timing, hydration, timer/animation behavior) that needs browser
  verification, which is NOT TESTED. Stay filed whole, per task
  fence. Full file/line list in `inc30-logs/eslint-after.json`.
- **react-hooks/exhaustive-deps ×1** (`components/PhotoIdDeck.tsx`
  clock effect, missing `cardIdx`, `finishRound`,
  `round.cards.length`): not mechanical, re-verified first-hand.
  `finishRound` is a plain function recreated every render — adding
  it re-runs the effect on every render, clearing and recreating the
  drill interval and resetting `setSecondsLeft(round.targetSec)`, so
  the per-card clock would never tick down. Curing requires wrapping
  `finishRound` in `useCallback` with its own dependency
  restructuring plus timer-behavior verification in a browser.
  Untouched this increment, per task fence. Filed whole.
- **no-location-assign-relative-destination ×3** (get-hired draw ×2,
  abandon ×1): `window.location.href` full reloads vs
  `useRouter().push()` is not provably identical (router cache,
  auth-context persistence, scroll restoration, stale dashboard/run
  state on return), and unlike the img/global-error sites, the code
  carries no documented statement that the full-reload state reset
  is intentional — so neither conversion nor a documented exemption
  is justified without a product decision plus browser verification.
  `location.assign()` is flagged by the same rule and changes
  nothing. Filed whole, untouched (journey J-lint-debt-3.3 pins).

## 4. Verification (logs in `inc30-logs/`, 23 files)

Full regression on fresh production builds (before and after), all
exit 0:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, boundary BOUNDARIES HOLD (188 accounted) |
| Home img-tag comparison | 7/7 byte-identical, SHA-256 `b8fa08d9…` both |
| Journey battery | 415/0 (+4 J-lint-debt-3, none weakened) |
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
| ESLint full tree | 64 → 56 as tabled, zero new |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after (`diff` empty), both
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (the standing pin; manifests in `inc30-logs/`).
- **Holds intact**: zero `origpool:` in prerendered faces (grep over
  `.next/server/app` HTML = 0 files); ERG quarantine fence serves
  (gate posture: quarantined lesson serves its fence, never the
  fenced items; boundary held-hash sweep clean); gate-on signed-out
  401 (prerender probe + gate posture).
- One environment note: the served probes left four orphaned
  `next-server` processes on ports 3120–3123 (the pattern Inc28/29
  recorded); they were killed after the probes and ports verified
  clear. No check weakened or skipped.
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP and server-log level evidence only). Independent acceptance
  (Slappy2) still owed for Increments 12–30.

## 5. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed (`rulingReference` null,
untouched) · pricing DEFERRED, nothing re-priced · untracked tree
items (`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/`) preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
