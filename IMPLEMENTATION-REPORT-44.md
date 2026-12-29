# Implementation Report 44 — /library React #418 hydration race, cured

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `792305e`
(Increment 43) verified first-hand before any edit. Local commit only —
no push, no merge, no deploy, no spend, no deletions.
Filed from: Increment 42 §1 / Increment 43 §4 (`/library` React #418
hydration page error, "needs its own diagnosis increment"). Posture
unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain,
pricing DEFERRED, scoredSimulationEligible:false, Talk to Dispatch
dark, ERG quarantine fenced, original-pool gate closed, Kids Corner
entangled filed not executed (move NOT made), journey-audit F2/F3
untouched (Eric/policy), red-token choice / brand logo masters /
contrast / lint-21 remainder untouched (filed, not guessed).

## 1. Audit — reproduced first

Fresh production build (GATE_ENABLED=0, exit 0, 558 pages, BOUNDARIES
HOLD), Playwright headless 130-face probe
(`inc44-logs/playwright-before.log`): **1 page error, on `/library`**,
minified React #418 (HTML hydration mismatch) — exactly as filed.
Heading-skip census 13 (the Increment 43 filed remainder), unchanged.

Diagnosis, by experiment on the before build:

- `/library` alone, 20 fresh-context loads: **#418 on 4/20** —
  intermittent, a race, not a static mismatch. A single isolated
  visit and a 74-face sequence both passed clean.
- Delaying all `/api/**` responses 3s: 0/20. The only API call on
  the face is the rail evaluate (401 signed-out); delaying it alone
  did not eliminate the error (2/20), so the racing resolution is
  the local auth session load, not a fetch.
- Mechanism: the server renders auth-dependent faces unresolved
  (auth starts not-ready — empty AuthNav, no Dispatch button, no
  footer Join link, library skeleton). Auth resolves from local
  state and can win the race against hydration of a
  Suspense/dynamic boundary — on `/library`, whose large catalog
  payload delays hydration — so that boundary's first client render
  is the resolved face against unresolved server HTML: #418, and
  React discards and client-renders the boundary.
- First cure draft (mount gate on LibraryClient alone) still failed
  4/20, proving the racing boundary was not (only) the library
  client: the same ready-gated pattern stands in the layout
  boundaries (DispatchChatBox dynamic+Suspense, FooterJoinLink
  inside FooterChrome's Suspense, AuthNav). Recorded because the
  repeat probe is the proof, and it did its job.

## 2. Cure — hydration gate, timing only

New `webapp/lib/use-hydrated.ts`: `useSyncExternalStore` with server
snapshot `false`, client snapshot `true` — false for the hydration
render, true immediately after. Applied to every ready-gated face
in the layout/library path: `LibraryClient` (skeleton),
`AuthNav` (empty nav), `FooterJoinLink` (null), `DispatchChatBox`
(null; Talk to Dispatch posture unchanged — the button still only
appears once auth is ready, now also only after hydration).

No copy, target, label, or posture changed; resolved faces are
byte-identical once mounted. No `suppressHydrationWarning` — the
mismatch is cured, not silenced.

After (fresh production build, same probe):

- `/library` repeat: **0 page errors in 40 fresh-context loads**
  (2×20; before 4/20 twice).
- 130-face probe: **0 page errors** (before 1); body-text SHA-256,
  metadata SHA, HTTP status, heading skips (13), dup ids, dangling
  refs, unlabeled controls, img alt — **identical on all 130
  faces** before/after.

## 3. Verification (logs in `inc44-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces + library repeats.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **483/0** (+5 J-library-hydration; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS 48/48 contracts |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND |
| Gate posture probe | ALL POSTURES AS SPECIFIED (first run failed to boot on orphan next-servers holding its ports; orphans killed, ports clear, re-run clean) |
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
  such). Signed-in render NOT TESTED (signed-out census; the gate
  is state-agnostic by construction). Independent acceptance
  (Slappy2) still owed for Increments 12–44.

Files changed (4 components + new hook + journey harness + report).
`inc44-logs/` untracked, as prior increments.

## 4. Filed, not cured

- Heading-order skips, 13 faces (Increment 43 remainder):
  shared/stateful components, auth/data branches, `.cardlink`,
  one-pager `.costs-carbon` h4s — design/branch-semantics ruling.
- Other ready-gated page-level faces (JoinFreeBand, BuyButton, etc.)
  carry the same theoretical race outside Suspense/dynamic
  boundaries; no error observed on the 130-face census — filed,
  not swept without evidence.
- Honeypot `input[name=website]` (TabMapCapture,
  SprintWaitlistForm) inside `aria-hidden` `.hp` with tabIndex -1:
  probe flags it unlabeled on `/cert/fi1/tab-map`; labeling a
  honeypot or changing its focus behavior is a spam-defense/a11y
  design call — filed, not guessed.
- Residual 48 site-map problems (13 mirrorGap, Kids 22 + canonical
  entry, success 7, launch-hidden Lab 6), duplicate-path door pairs
  (`/profile`, `/library`), 50 retained section labels (Inc39),
  lint remainder 21 (Inc35), button-boundary contrast / red-token
  conflict (#B3271E vs #C1272D) and brand-image 404s (Inc18/23):
  unchanged, Eric/design/product scope. Kids Corner move/root,
  F2/F3, seating / bank-of-record, pricing, R-02, plate E1–E9:
  policy/Eric-gated, not executed.

## 5. Holds

SME 0/152 tree · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed · pricing DEFERRED, nothing
re-priced · Kids Corner entangled filed not executed, move not made ·
F2/F3 filed uncured · Inc28/29 packages not attempted · untracked tree
items preserved unstaged · no push/merge/deploy; this tree's HEAD is
local-only.
