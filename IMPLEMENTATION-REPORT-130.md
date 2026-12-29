# Implementation Report 130 — Inert selected chip state

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `489a12f`
(Increment 129, journey 907/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ scope, isolated tree,
local-only). Inc129 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–129 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of inert buttons — no `onClick`, not submit, not
disabled, Kids/ERG fenced (`inc130-logs/census-before.txt`):
exactly **2** estate-wide. JumpKitGame's current-mode button
carries `labmode on` + `aria-pressed={true}` (the standing
correct pattern for an inert current selection). StudioClient's
built-archetype chip carried neither: it renders only for a
built archetype (today exactly one, Single-story ranch; the
other four archetypes render no chip), does nothing on tap, and
showed no selected state — while the other three configurator
groups in the same component (fire location, smoke preset,
conditions) all show `picked` + `aria-pressed`. A sighted or
screen-reader user therefore got no indication the archetype
shown was the one in force.

Adjacent classes checked in the same census and found already
correct or filed: details/summary pairing, figure/figcaption
11/11, fieldset/legend 11/11, th scope, nav/aside labels,
generic link text 0, positive tabIndex 0.

## 2. Cure — selected state only

- The built-archetype chip gained `picked` (the standing
  selected-chip class) and `aria-pressed={true}`, matching the
  other three configurator groups and the JumpKit inert
  current-mode pattern. Chip words, title, built-only rendering,
  and all configurator logic unchanged; no new copy, claim, or
  address. 1 source file + journey harness + this report.
- Journey pins J-inert-chip (+5, none weakened).

Census after (`inc130-logs/census-after.txt`): inert buttons
without pressed state **1 → 0**.

## 3. Verification (logs in `inc130-logs/`)

| Check | Result |
|---|---|
| Journey battery | **912/0** (+5 J-inert-chip, none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc129 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (2 files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc129** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; the pressed
  state itself not driven in a browser).
  Slappy2 acceptance still owed Inc11–130.

Files changed (1 source file + journey harness + this
report). `inc130-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc130 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): inert selected chip state — fresh census found
exactly 2 inert buttons estate-wide; JumpKit's current-mode button
carries on + aria-pressed, but Studio's built-archetype chip (the
sole built archetype, Single-story ranch) showed no selected state
while the other three configurator groups show picked +
aria-pressed; chip now picked + aria-pressed=true, words/logic
unchanged, no new copy/claim/address; inert buttons without
pressed state 1→0, journey 912/0, data unchanged; tsc exit 0,
changed-file ESLint exit 0, whole-ESLint completed 112 log
identical to Inc129, production build exit 0 558/558 (config
restored byte-exact), served smoke 19/0, prerender 17/0;
delivery-leak + gate-posture probes NOT completed (fixed ports
3120/3121 occupied by other-lane servers) — owed on port-free
retry. Browser/device/screen-reader NOT TESTED; Slappy2
acceptance owed Inc11–130."

## 5. Filed, not cured

Inert-chip remainder: when a second archetype is built, the
chip group needs real selection state (which archetype is in
force) rather than the sole-built pressed form — a configurator
logic call for that batch, not guessed now. Inc129 §5 remainder
carried whole: hydration status announcement timing, other
aria-hidden loading glyphs, skip-target focus outline, other
fragment targets (28), global-error main, reorder end-of-list
no-ops + spoken move-confirmation, bad-email signup generic
error, Twitter-descriptor Kids/ERG string form, og-image asset
absent, og:locale, ErgDrill locked reason (ERG fence),
clipboard failure announcement, form-result non-form-class
lines, error-boundary announcement/focus, modal inert
background, loading-fallback ERG/Kids/homepage-QOTD, Kids
heading skips, practice italic/code markdown, share-card
excluded 14, Kids/ERG OpenGraph/Twitter, viewport themeColor,
CSS scroll regions, form accessible names (27), table
captions, 9 pages without metadata, new-tab announcement,
external same-tab rel, autoCorrect prose, enterKeyHint
non-search, FlowMediaPlayer track default, iframe
sandbox/referrerPolicy, fetchPriority, img loading
Kids/plates/avatar, absent-page fragments, Kids decorative
SVGs, arrow glyphs (648), kids-consent inputMode, site-map 48,
lint remainder, red-token conflict, brand-image 404s, img
width/height 24, autoplay-without-muted, DeleteAccount
autoFocus, div onClick surfaces, contrast. Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
