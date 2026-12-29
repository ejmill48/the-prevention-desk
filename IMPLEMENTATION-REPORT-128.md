# Implementation Report 128 — Skip-link target focus

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `c3ee813`
(Increment 127, journey 897/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ scope, isolated
local-only). Inc127 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–127 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of the bypass block (`inc128-logs/census-before.txt`):
exactly **1 skip link** estate-wide (`SkipLink.tsx`, "Skip to main
content", href `#main-content`, reveal-on-focus) and exactly **1
target** (root layout `<main id="main-content">`). The target
carried **no `tabIndex`**, so it was not focusable: activating the
skip link scrolled to main but did not reliably move keyboard
focus there — the next Tab press could return to the header chrome
the bypass exists to skip, in engines that do not move the
sequential-focus starting point to a non-focusable anchor target.

Adjacent classes checked in the same census and found already
correct or filed: fieldsets 15/15 with legends, aria-expanded
10/10 with aria-controls, file inputs 2/2 aria-labeled, email/
password/name autocomplete present, reduced-motion global rule
present, scroll-padding for the sticky header present.

## 2. Cure — focusable target only, nothing visible changed

- Root layout main gained `tabIndex={-1}` with an Inc128 comment:
  focusable programmatically/by anchor, not in the tab order.
- Skip link href, words, and reveal-on-focus behavior unchanged;
  no new visible copy, claim, or address. 1 source file + journey
  harness + this report.
- Journey pins J-skip-target (+5, none weakened); 2 prior census
  pins (J-a11y.13, J-landmark-names.1) updated to the cured exact
  main tag, same assertions, stronger.

Census after (`inc128-logs/census-after.txt`): non-focusable
skip-link targets **1 → 0**.

## 3. Verification (logs in `inc128-logs/`)

| Check | Result |
|---|---|
| Journey battery | **902/0** (+5 J-skip-target, none weakened; 2 prior pins updated to cured tag) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc127 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (2 files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc127** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; skip-link focus
  movement itself not driven in a browser).
  Slappy2 acceptance still owed Inc11–128.

Files changed (1 source file + journey harness + this
report). `inc128-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc128 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): skip-link target focus — fresh census found the
1 estate skip link (Skip to main content → #main-content) pointed
at a non-focusable main, so activation scrolled without reliably
moving keyboard focus past the header chrome; main now
tabIndex={-1} (focusable by anchor, out of the tab order), skip
link words/behavior unchanged, no new copy/claim/address;
non-focusable skip targets 1→0, journey 902/0, data unchanged;
tsc exit 0, changed-file ESLint exit 0, whole-ESLint completed 112
log identical to Inc127, production build exit 0 558/558 (config
restored byte-exact), served smoke 19/0, prerender 17/0;
delivery-leak + gate-posture probes NOT completed (fixed ports
3120/3121 occupied by other-lane servers) — owed on port-free
retry. Browser/device/screen-reader NOT TESTED; Slappy2
acceptance owed Inc11–128."

## 5. Filed, not cured

Skip-target remainder: focus outline on the whole main when the
skip link lands focus there (global :focus-visible ring; suppressing
it is a design call, not guessed), other in-page fragment targets
(28 links; sections/headings non-focusable — same starting-point
question per surface, not guessed wholesale), global-error main
(no skip link on that face). Inc127 §5 remainder carried whole:
reorder end-of-list no-ops + spoken move-confirmation, bad-email
signup generic error, Twitter-descriptor Kids/ERG string form,
og-image asset absent, og:locale, ErgDrill locked reason (ERG
fence), clipboard failure announcement, form-result non-form-class
lines, error-boundary announcement/focus, modal inert background,
loading-fallback ERG/Kids/homepage-QOTD, Kids heading skips,
practice italic/code markdown, share-card excluded 14, Kids/ERG
OpenGraph/Twitter, viewport themeColor, CSS scroll regions, form
accessible names (27), table captions, 9 pages without metadata,
new-tab announcement, external same-tab rel, autoCorrect prose,
enterKeyHint non-search, FlowMediaPlayer track default, iframe
sandbox/referrerPolicy, fetchPriority, img loading Kids/plates/
avatar, absent-page fragments, Kids decorative SVGs, arrow glyphs
(648), kids-consent inputMode, site-map 48, lint remainder,
red-token conflict, brand-image 404s, img width/height 24,
autoplay-without-muted, DeleteAccount autoFocus, div onClick
surfaces, contrast. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
