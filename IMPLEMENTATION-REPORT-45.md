# Implementation Report 45 — Ready-gated faces hydration sweep

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `52562e9`
(Increment 44) verified first-hand before any edit. Local commit only —
no push, no merge, no deploy, no spend, no deletions.
Filed from: Increment 44 §4 ("Other ready-gated page-level faces
(JoinFreeBand, BuyButton, etc.) carry the same theoretical race …
filed, not swept without evidence"). Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — separate grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk to
Dispatch dark, ERG quarantine fenced, original-pool gate closed, Kids
Corner entangled filed not executed (move NOT made), journey-audit
F2/F3 untouched (Eric/policy), heading-order 13 / site-map 48 /
lint-21 / red-token / brand 404 / contrast untouched (filed, not
guessed).

## 1. Audit — census first, reproduction attempted

Source census of every `useAuth()` consumer: 13 faces remained whose
rendered output depends on auth `ready` (or a ready-derived branch)
without the Increment 44 hydration gate — BuyButton, GiftForm,
JoinFreeBand, LadderGate, MissionSlot, PracticalsCta, HoverTutor,
DevRibbon, CollectionsClient, SprintWaitlistButton, ConfirmLanding,
plus ProfileDoorLink (`signedIn = ready && user`) and QotdWidget
(`signedOut = ready && !user`). Each renders an unresolved form on
the server (wait pill / null / visitor door) and a different resolved
form once auth resolves — the exact #418 mechanism Increment 44
proved on `/library`, minus the Suspense boundary that made it
observable there.

Reproduction attempt on the before build (fresh production build,
GATE_ENABLED=0, exit 0, 558 pages, BOUNDARIES HOLD): 20 fresh-context
loads each of `/pricing`, `/gift`, `/`, `/practicals`, `/library`
under 20× CPU throttling (`inc45-logs/race-before.log`): **0 page
errors in 100 loads**. The race did not reproduce outside a delayed
boundary — recorded plainly; this increment is a by-construction
elimination of the filed race class, not a reproduced-error cure.
130-face probe before: 0 page errors, heading skips 13 (filed
remainder), as Increment 44 left it.

## 2. Cure — same gate, timing only

The Increment 44 `useHydrated()` hook (server snapshot false) applied
to all 13 faces: `if (!hydrated || !ready)` on the eleven ready-gated
faces, `hydrated &&` folded into the two ready-derived branches.
Hook doc comment extended to record the sweep. No copy, target,
label, price, or posture changed; no `suppressHydrationWarning`.

After (fresh production build, same probes):

- Throttled repeat: **0 page errors in 100 loads** (same five faces,
  20× CPU, 20 fresh contexts each; `inc45-logs/race-after.log`).
- 130-face probe: **0 page errors**; body-text SHA-256, metadata SHA,
  HTTP status, heading skips (13), dup ids, dangling refs, empty
  names, unlabeled controls, img alt, tokens, h1 count — **identical
  on all 130 faces** before/after. Resolved faces unchanged.

Every auth-`ready`-dependent rendered face in the tree now renders
its server form for the hydration render by construction; the
Increment 44 filing is closed at source grain. Remaining `useAuth()`
consumers use auth only in handlers/effects or render branches that
do not differ between server and first client render signed-out;
signed-in first-render branches on profile/form faces remain
NOT TESTED (below).

## 3. Verification (logs in `inc45-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 130 faces + throttled repeats.

Full regression on the after build, all exit 0 unless stated:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **488/0** (+5 J-hydration-sweep; none weakened; F2/F3 pin untouched) |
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
  such). Signed-in render NOT TESTED (signed-out census; the gate
  is state-agnostic by construction). Independent acceptance
  (Slappy2) still owed for Increments 12–45.

Files changed (13 faces + hook comment + journey harness + report).
`inc45-logs/` untracked, as prior increments.

## 4. Filed, not cured

- Heading-order skips, 13 faces (Increment 43 remainder):
  shared/stateful components, auth/data branches, `.cardlink`,
  one-pager `.costs-carbon` h4s — design/branch-semantics ruling.
- Honeypot `input[name=website]` (TabMapCapture,
  SprintWaitlistForm) inside `aria-hidden` `.hp` with tabIndex -1:
  spam-defense/a11y design call — filed, not guessed.
- Signed-in first-render auth branches (profile/form faces):
  NOT TESTED in this census; no error observed signed-out.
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
