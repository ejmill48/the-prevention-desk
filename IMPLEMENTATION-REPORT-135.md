# Implementation Report 135 — Table caption cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `3210175`
(Increment 134, journey 932/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ website increments,
local-only). Class from Inc134 §5 filed remainder ("table
captions"), verified first-hand before curing.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of tables, Kids/ERG fenced
(`inc135-logs/census-before.txt`): exactly **8** in-scope
`<table>` elements with **zero** `<caption>` elements anywhere —
WordGames 2 (crossword, word-search), LabRookieRuns 1,
RookiePackRuns 1, companion-render 1, practicals 1, dev/benchmark
1, library/posters 1. Kids/ERG fenced tables: 0. Every table
already sat inside a `role="region"` scroll wrapper carrying an
aria-label, and column/row headers already carried `scope` — but
the table element itself had no caption, so table-navigation in a
screen reader announced an unnamed table. The `.sr-only` utility
already existed in globals.css (used estate-wide for new-tab
announcements), so no CSS change was needed.

## 2. Cure — sr-only caption reusing each existing region label

- All 8 tables (**7 source files**) gained one
  `<caption className="sr-only">…</caption>` as first child and
  nothing else: diff is 8 insertions, 0 deletions
  (`inc135-logs/diff-purity.txt`). Each caption reuses the exact
  text/expression of its wrapper's existing aria-label
  (poster.title, puzzle.title, cardLabel/cardTitle, companion
  head join, and the four literal labels) — no new copy, claim, or
  address; visible rendering unchanged (sr-only).
- Journey pins J-table-caption (+5, none weakened): 8/8 tables
  captioned, per-file label reuse pinned.

Census after (`inc135-logs/census-after.txt`): in-scope tables
without caption **8 → 0**.

## 3. Verification (logs in `inc135-logs/`)

| Check | Result |
|---|---|
| Journey battery | **937/0** (+5 J-table-caption; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | ALL CHECKS PASSED (46/0) |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc134 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (8 files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc134** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT RUN — port 3120 occupied** by other-lane process, not killed; owed on port-free retry |
| Gate posture probe | **NOT RUN — port 3121 occupied** by other-lane process, not killed; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; caption
  announcement itself not driven in a screen reader).
  Slappy2 acceptance still owed Inc11–135.

Files changed (7 source files + journey harness + this report).
`inc135-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc135 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): table captions — census found exactly 8 in-scope
tables with zero captions (Kids/ERG 0); all 8 (7 files) gained an
sr-only caption reusing the existing region aria-label text, no new
copy/claim/address, visible rendering unchanged; tables without
caption 8→0, journey 937/0, data unchanged; tsc exit 0,
changed-file ESLint 0 problems, whole-ESLint completed 112 log
identical to Inc134, production build exit 0 558/558 (config
restored byte-exact), served smoke 19/0, prerender 17/0;
delivery-leak/gate-posture NOT RUN, ports 3120/3121 occupied
other-lane, owed port-free retry. Browser/device/screen-reader
NOT TESTED; Slappy2 acceptance owed Inc11–135."

## 5. Filed, not cured

Inc134 §5 remainder carried whole minus table captions: checkout
action anchors rel (Stripe fenced), todays-briefing mixed source
anchors, Link-component external hrefs if any appear, busy buttons
disabled-only (~100), busy-state announcement timing, status
announcement timing on insertion, ERG/Kids/homepage-QOTD fallbacks
(fences/design), one-way reveal notes and launch-note role=status
announcement timing; inert-chip second-archetype selection state,
hydration status announcement timing, other aria-hidden loading
glyphs, skip-target focus outline, other fragment targets (28),
global-error main, reorder end-of-list no-ops + spoken
move-confirmation, bad-email signup generic error,
Twitter-descriptor Kids/ERG string form, og-image asset absent,
og:locale, ErgDrill locked reason (ERG fence), clipboard failure
announcement, form-result non-form-class lines, error-boundary
announcement/focus, modal inert background, Kids heading skips,
practice italic/code markdown, share-card excluded 14, Kids/ERG
OpenGraph/Twitter, viewport themeColor, CSS scroll regions, form
accessible names (27), 9 pages without metadata, autoCorrect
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
