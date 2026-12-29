# Implementation Report 137 — Viewport themeColor cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `da44d9f`
(Increment 136, journey 942/0) verified first-hand before any edit.
Class from Inc136 §5 filed remainder ("viewport themeColor"),
verified first-hand before curing. Local commit only — no push,
no merge, no deploy, no spend, no deletions, no permission changes.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152
tree grain (416 objectives / 12 lessons / 0 tree bodies — three
grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG
quarantine fenced, FO1 70 governs / 165 candidate only, Kids
Corner entangled filed not executed, F2/F3 untouched,
seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census, Kids/ERG fenced (`inc137-logs/census-before.txt`):
**zero** `themeColor` occurrences and **zero** `export const
viewport` anywhere in `webapp/app` + `webapp/components`. The
install manifest (`webapp/public/manifest.webmanifest`) already
declares `theme_color: #B3271E` (background `#E8ECF0`), so the
browser-chrome color was the only missing leg: installed surface
declared a theme, browser surface declared none. Value `#B3271E`
is taken byte-exact from the manifest — no new color, copy,
claim, or address. Next 16.4.5 docs in-tree
(`generate-viewport.md`) confirm `themeColor` belongs in the
`viewport` export, deprecated in `metadata`.

## 2. Cure — root viewport export

- `webapp/app/layout.tsx` only: `Viewport` type added to the
  existing `next` type import, and one root
  `export const viewport: Viewport = { themeColor: "#B3271E" }`
  with a provenance comment. No other file edited; Kids/ERG
  files unedited (root layout is in-scope per Inc136 census
  grain; the export is site chrome, not lesson/Kids/ERG content).
- Journey pins J-viewport-theme (+5, none weakened): type
  import, export present, value pinned, manifest match exact,
  exactly one viewport export estate-wide with zero in
  Kids/ERG files.
- Built HTML carries `<meta name="theme-color"
  content="#B3271E">` (verified in `.next/server/app/*.html`).

Census after (`inc137-logs/census-after.txt`): viewport exports
**0 → 1** (root layout), themeColor **0 → 1**.

## 3. Verification (logs in `inc137-logs/`)

| Check | Result |
|---|---|
| Journey battery | **947/0** (+5 J-viewport-theme; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | ALL CHECKS PASSED (46/0) |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc136 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (2 files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc136** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied** by other-lane process, not killed; owed on port-free retry |
| Gate posture probe | **NOT RUN — port 3121 occupied** by other-lane process, not killed; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; browser-chrome
  tinting not driven on a device).
  Slappy2 acceptance still owed Inc11–137.

Files changed (layout + journey harness + this report).
`inc137-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc137 landed locally (isolated tree, no push/merge/deploy):
viewport themeColor — census zero themeColor/viewport exports;
root layout gained viewport themeColor #B3271E pinned byte-exact
to manifest theme_color, Kids/ERG files unedited; viewport
exports 0→1, journey 947/0, data unchanged; tsc exit 0,
changed-file ESLint 0 problems, whole-ESLint completed 112 log
identical to Inc136, production build exit 0 558/558 (config
restored byte-exact), served smoke 19/0, prerender 17/0;
delivery-leak/gate-posture NOT RUN, ports 3120/3121 occupied
other-lane, owed port-free retry. Browser/device/screen-reader
NOT TESTED; Slappy2 acceptance owed Inc11–137."

## 5. Filed, not cured

Inc136 §5 remainder carried whole minus viewport themeColor:
checkout action anchors rel (Stripe fenced), todays-briefing
mixed source anchors, Link-component external hrefs if any
appear, busy buttons disabled-only (~100), busy-state
announcement timing, status announcement timing on insertion,
ERG/Kids/homepage-QOTD fallbacks (fences/design), one-way
reveal notes and launch-note role=status announcement timing;
inert-chip second-archetype selection state, hydration status
announcement timing, other aria-hidden loading glyphs,
skip-target focus outline, other fragment targets (28),
global-error main, reorder end-of-list no-ops + spoken
move-confirmation, bad-email signup generic error,
Twitter-descriptor Kids/ERG string form, og-image asset absent,
Kids/ERG og:locale (26 + 2 fenced), ErgDrill locked reason (ERG
fence), clipboard failure announcement, form-result non-form-class
lines, error-boundary announcement/focus, modal inert background,
Kids heading skips, practice italic/code markdown, share-card
excluded 14, Kids/ERG OpenGraph/Twitter, CSS scroll regions,
form accessible names (27), 9 pages without metadata, autoCorrect
prose, enterKeyHint non-search, FlowMediaPlayer track default,
iframe sandbox/referrerPolicy, fetchPriority, img loading
Kids/plates/avatar, absent-page fragments, Kids decorative SVGs,
arrow glyphs (648), kids-consent inputMode, site-map 48, lint
remainder, red-token conflict, brand-image 404s, img width/height
24, autoplay-without-muted, DeleteAccount autoFocus, div onClick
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
