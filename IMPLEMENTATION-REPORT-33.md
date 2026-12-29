# Implementation Report — Increment 33: React #418 hydration errors root-caused, filed not cured

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `13edeb0` (Increment 32,
verified first-hand; untracked custody `SLAPPY2-ACCEPTANCE/`,
`inc11-logs/`, `incoming/increment-12-inc03r2-bank/` preserved unstaged,
untouched). Local commit only — no push, no merge, no deploy, no sends,
no spend, no deletions. Authority: Batch 35 item 1 under the Standing
Development Authorization, Eric Miller Dec 23, 2026 standing orders.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain, pricing DEFERRED, scoredSimulationEligible:false, Talk to
Dispatch dark, ERG quarantine fenced, original-pool gate closed
(`rulingReference` null, untouched).

**Disposition: no cure applied.** Both error limbs were reproduced and
root-caused; every available cure changes rendering/behavior or needs
an Eric/design ruling, so per the batch fence both are filed per-item
with evidence and no partial cure was planted. The only tree changes
are this report and four journey pins (J-hydration-418) that pin the
filed state so a future cure must update them consciously.

## 1. Reproduction (first-hand)

Fresh production build at baseline HEAD, served locally
`GATE_ENABLED=0`, playwright-core driving headless Chrome 159
(Inc24/31/32 pattern; probe `inc33-logs/playwright-probe.mjs`): the
18 Inc32 faces × phone 390 + desktop 1280.

- **Phone 390: 34 page errors** — 4 each on the eight kids faces
  (all HTTP 404), 1 on study-plan, 1 on exam-system, 0 on the other
  eight faces. Exactly Inc32's filed count.
- **Desktop 1280: 33 before / 34 after** (same distribution;
  exam-system intermittent, §3). Desktop body-text SHA-256 values
  match Inc32's run face-for-face.
- Every error is React #418 with `args[]=HTML` (structural hydration
  mismatch), identical message on all faces.
- Dev-mode run (`inc33-logs/dev-hydration-probe.mjs`) shows **zero**
  hydration errors on kids-certificate, study-plan, exam-system and
  the breathing control — both limbs are production-prerender/streaming
  phenomena, not component markup defects. (Dev also 404s the kids
  path; the redirect is config-level.)

## 2. Limb A — kids/corner 404s: 32 of 34, deterministic, root-caused

**Mechanism, proven end to end:**

1. `next.config.ts` permanently redirects `/start-here/kids-corner`
   and `/start-here/kids-corner/:path*` to `/kids-corner…` (comment:
   Structure Alignment Batch S-7, Oct 29, 2026 — the corner tree
   "moved" to its own root; inherited into this tree at the baseline
   commit `4db8ade`).
2. **The move never landed in this tree**: the kids pages still live
   at `app/start-here/kids-corner/…` (prerendered ○ in the build
   table) and `app/kids-corner` does not exist. Every kids URL
   therefore redirects to a nonexistent route and serves the branded
   404. `scripts/journey-kids.mjs` still names
   `ROOM = "/start-here/kids-corner"`.
3. The `_not-found` shell is fully static (○): it is prerendered once
   with a non-corner pathname, so the four commerce-chrome components
   that stand down on Corner routes in render code
   (`HamburgerMenu`, `ChromeNav`, `FooterChrome`, `DispatchChatBox`,
   each `if (isCornerPath(pathname)) return null;`) render **into**
   the served HTML. Served bytes for `/kids-corner/certificate` and
   `/nonexistent-xyz` are identical (28,617 B, both containing
   CERTIFICATIONS + the Academies nav).
4. At hydration on a `/kids-corner/*` URL, `usePathname()` resolves
   to a corner path (`lib/corner.ts` keys on `/kids-corner`, not
   `/start-here/kids-corner`), all four components return null, and
   React throws one #418 per component — **4 per kids face** — then
   client-renders. Final DOM is the corner-suppressed 404 (no Main
   nav, no CERTIFICATIONS button, no Dispatch button, static footer
   only; `inc33-logs/dom-evidence.json`).
5. Controls confirm the mechanism: non-corner 404s
   (`/nonexistent-xyz`, `/cert/bogus-cert`) throw **0**; the
   wellbeing corner (`/profession/wellbeing/guided-breathing`),
   prerendered at its own corner path, serves already-suppressed
   HTML and throws **0**; `/junior-fire-academy` and `/cadet` throw 0.

Note the fence consequence beyond the console errors: commerce
chrome currently ships in the **served HTML** of every
`/kids-corner/*` URL (removed only by client render), against the
FC-08/Sweep #2 L6-01 standard that the stand-down hold in served
HTML, not only in the rendered view.

**Why no cure this increment** — every option changes rendering or
behavior, or is a design ruling:

- Complete the Oct 29 move (kids tree → `app/kids-corner`, internal
  links/fences/journey-kids re-keyed): kids faces go 404 → 200.
  Rendering change; also the largest option and the one the config
  comment claims was already executed elsewhere — Eric/design to
  confirm it governs this tree.
- Drop the redirect pair: kids faces render at
  `/start-here/kids-corner/*`, but `isCornerPath` does not match that
  prefix, so commerce chrome and analytics stand **up** on kids
  pages — a fence violation, not a cure.
- Plant a corner not-found route (e.g. `app/kids-corner/page.tsx`
  calling `notFound()`, or a proxy rewrite of corner paths to a
  corner-keyed 404): final DOM/status/URL could stay identical, but
  it papers over the missing kids tree with a fake root, changes
  served HTML/no-JS posture and the route census, and prejudges the
  move decision. Design ruling.
- Make `_not-found` dynamic (`connection()`): changes caching/posture
  of **every** 404 estate-wide to fix a corner-only mismatch.
- Mount-gate the chrome components (render null until mounted):
  chrome pops in after mount on every page and leaves no-JS/SEO
  HTML — rendering change estate-wide.
- `suppressHydrationWarning`: does not cover structural child
  mismatch; would only hide the signal.

**Filed for Eric/design:** which of the above governs — most
plausibly completing the ruled Oct 29 move in this tree — with the
evidence above. Until then the four J-hydration-418 pins hold the
filed state exact.

## 3. Limb B — study-plan / exam-system: 1 + 1, intermittent race

`/practice/fi1/study-plan`, `/practice/fi2/study-plan` and
`/practice/[cert]/system` each throw a single #418 **intermittently**
(before run: study-plan 2/2 viewports, exam-system 1/2; after run:
2/2 and 2/2; isolated fresh-context repeats 2/24; same-context
repeats sometimes clean, sometimes not; sequence-priming and CPU
throttling 4×/10× did not deterministically reproduce —
`inc33-logs/cold-warm.log`, `sequence.log`, `throttle.log`).

What is established:

- Both faces are ◐ Partial Prerender: a static shell carrying a
  Suspense fallback ("Hold on — you are being dispatched…") with the
  entitlement gate (`await connection()` + `getServerAccess()`)
  streamed in at request time. The fi1 study-plan additionally
  soft-404s inside that boundary (draft gate, `notFound()` after the
  shell streams; HTTP 200).
- Face components are hydration-clean by construction:
  `StudyPlanChecklist` / `ExamScoreLines` initial state is the
  server-rendered default, browser values load in the Inc32-exempted
  mount effect. Dev mode throws nothing.
- The error is therefore a timing race between streamed-boundary
  resolution and hydration (component-level site not pinned; prod
  #418 carries no component stack, and the race does not reproduce
  deterministically enough to bisect). React recovers by client
  render; final body text is identical error-or-not (SHA-stable
  across all runs above).

**Why no cure:** restructuring the streamed gate (fallback shape,
static gate, boundary placement) changes first-paint/rendering, and
behavior-identical proof is impossible against an intermittent
baseline — a clean after-run would prove nothing. Filed with rates;
a future increment can attack it with an onRecoverableError capture
or a deterministic reproduction first.

## 4. Playwright before/after (headless)

Same probe, fresh builds before and after (app code unchanged; only
journey pins + this report added):

- Body-text SHA-256 **identical on all 36 face-viewports**;
  input/textarea value hashes identical.
- Page errors: phone 34 → 34, desktop 33 → 34 (exam-system
  intermittency, §3); per-face distribution unchanged. Nothing
  introduced, nothing worsened, nothing cured — as filed.
- Headless evidence only: **browser/real-device/screen-reader NOT
  TESTED**.

## 5. Verification (logs in `inc33-logs/`)

Full regression on the after build, all exit 0:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, boundary BOUNDARIES HOLD |
| Playwright headless before/after | 36 face-viewports, body-text SHA identical all; errors 34/33 → 34/34 (§4) |
| Journey battery | 427/0 (+4 J-hydration-418, none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152 slots |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND |
| Gate posture probe | ALL POSTURES AS SPECIFIED |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| tsc --noEmit | 0 (empty log) |
| ESLint full tree | 24 problems (20E/4W, 14 files) — Inc32's after-count, zero new |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin,
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (`inc33-logs/data-manifest-after.txt`, diff vs Inc32 empty).
- **Holds intact**: zero `origpool:` in prerendered faces; gate-on
  signed-out 401 (prerender probe + gate posture).
- Probe servers on 3143–3148 all stopped, ports verified clear. No
  check weakened or skipped.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as such).
  Independent acceptance (Slappy2) still owed for Increments 12–33.

## 6. Filed items (owner decision)

1. **Kids Corner root** (Limb A): complete the Oct 29 move in this
   tree, or rule another option in §2. Blocks: 32 console errors per
   18-face sweep, commerce chrome in served HTML on corner URLs,
   kids faces unreachable (404) at both old and new paths.
2. **Streamed-gate hydration race** (Limb B): needs deterministic
   reproduction / recoverable-error capture before any restructuring.
