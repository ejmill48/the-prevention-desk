# Implementation Report 102 — lib bare scroll-wrapper remainder cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `3b2458d`
(Increment 101, journey 767/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-102.md` in Drive/Catalog
(exact-name search, 0 results), no Inc102 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc60+ scope); Inc101 §5 remainder
is design/Eric/Kids/ERG-gated, so the next class was censused fresh
from source, as Inc92/94/95/96/97/98/99/100/101 did. Local commit
only — no push, no merge, no deploy, no spend, no deletions, no
permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12
lessons / 0 tree bodies — three grains, never collapsed), pricing
DEFERRED, scoredSimulationEligible:false, Talk to Dispatch dark,
ERG quarantine fenced, FO1 70 governs / 165 candidate only, Kids
Corner entangled filed not executed, F2/F3 untouched,
seating/bank-of-record untouched.

## 1. Audit — censused first

Static census (`inc102-logs/census-before.txt`) of inline
`overflowX: "auto"` scroll wrappers and `<table>` elements across
`app/`+`components/`+`lib/` `.tsx`:

- **10 inline overflowX wrappers total** — 9 already named +
  keyboard-focusable regions (Inc52/75/76 pattern), and **1 bare**:
  `lib/companion-render.tsx:174`, the markdown-table wrapper behind
  the IBC companion reader (`renderCompanionMarkdown`). The
  Inc75/76 censuses scoped `app/`+`components/`; the `lib/` renderer
  was the remainder. A keyboard learner could not scroll a wide
  companion table, and a screen-reader learner got no name for the
  region.
- **8 tables total, 0 captions, 0 table aria-labels** — by design:
  the Inc52 pattern names the scroll region and leaves the table
  unnamed inside it to avoid duplicate announcement (pinned
  J-wordgames-scroll.2–.4, Inc76). An initial table-naming pass
  this increment was caught by those pins (journey 769/3) and
  reverted whole; the pattern stands.
- Adjacent classes checked (AST census): nav without accessible
  name 0, generic-element aria-label without role 0, details
  without summary 0, svg without aria-hidden/role/label 0,
  duplicate static ids same-file all mutually exclusive branches
  (library fallback/gate, cert slug families, reset-password and
  TgCasebook states) — no simultaneous duplicates.

## 2. Cure — companion wrapper named + focusable

- 1 line in `lib/companion-render.tsx`: the table wrapper gained
  `role="region"`, `tabIndex={0}`, and
  `aria-label={`Table: ${b.head.join(", ")}`}` — the label is
  derived from the table's own head cells, no new copy authored.
  The table inside stays unnamed (Inc52 pattern).
- No id, class, style, handler, or content bytes changed.
- Journey pins J-companion-scroll (+5, none weakened).

Census after (`inc102-logs/census-after.txt`): **bare inline
scroll wrappers 1 → 0 (10/10 named + focusable estate-wide).**

## 3. Verification (logs in `inc102-logs/`)

| Check | Result |
|---|---|
| Journey battery | **772/0** (+5 J-companion-scroll; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc101 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc101** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — server boot failed EADDRINUSE on fixed port 3120 (other-lane next-server already listening; not killed) — owed on port-free retry |
| Gate posture probe | **NOT completed** — server boot failed on fixed port 3121 (same other-lane occupancy) — owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  build, and HTTP-probe evidence only). Slappy2 acceptance still
  owed Inc11–102.

Files changed (1 source file + journey harness + this report).
`inc102-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc102 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): lib bare scroll-wrapper remainder cured — the
companion-markdown table wrapper (lib/companion-render.tsx, missed
by the Inc75/76 app+components censuses) gains role=region,
tabIndex=0, head-derived aria-label; bare inline scroll wrappers
1→0, estate 10/10 named+focusable, tables stay unnamed inside named
regions (Inc52 pattern, initial table-naming pass caught by
J-wordgames-scroll pins and reverted), journey 772/0, data
unchanged; tsc exit 0, changed-file ESLint exit 0, whole-ESLint
completed 112 identical to Inc101, production build exit 0 558/558
(config restored byte-exact), served smoke 19/0, prerender 17/0;
delivery-leak + gate-posture probes NOT completed (fixed ports
3120/3121 occupied by other-lane servers) — owed on port-free
retry. Browser/device/screen-reader NOT TESTED; Slappy2 acceptance
owed Inc11–102."

## 5. Filed, not cured

Delivery-leak + gate-posture probe retry (ports 3120/3121 free),
CSS-class scroll regions (`.tutor-log` — Talk to Dispatch dark
fence; `.fc-face` flashcard faces — aria-hidden flip pattern;
`.cert-menu`/`.certbar` — focusable children carry keyboard
access; `.ob-rubric-wrap`/`.ob-deck` — no JSX usage found, dead
CSS), form accessible names (27 forms unnamed — form-landmark
naming is a rotor-noise/product call), visible table captions
(copy/design call; region naming already carries the name),
9 pages without metadata export (forgot-password, lab/studio,
profile + 6 profile children — client components, layout-wrapper +
title copy call), new-tab announcement copy on the 14
non-SocialFollow anchors (visible/aria copy call, not guessed),
external same-tab link rel (no rel needed same-tab), autoCorrect on
prose/search inputs, enterKeyHint on non-search inputs (form-flow
call), iframe sandbox/referrerPolicy (behavior/security call),
fetchPriority on eager hero images (LCP call), img loading
remainder: Kids 6 (Kids fence) + InspectionGame/KnotGame/TicScene
scene plates and ProfilePhoto avatar (position-dependent),
absent-page fragment links + `/profile#ask-the-desk` (Inc94 §5),
Kids decorative SVGs (8), ERG-drill breadcrumb pair (ERG fence),
WellbeingW4Draft row + success legacy tab rows (correctly
unchanged, Inc53), Kids Corner generic-div aria-labels (5) +
breadcrumb separators (61 bare) + grid required-children + Kids
selected/correct state, arrow glyphs (648, design call), ErgWalk
right/wrong closer (ERG fence), kids-consent email inputMode
(1 site, Kids fence), site-map 48, lint remainder 21
(app+components; 112 at `eslint .` grain), red-token conflict
(#B3271E vs #C1272D), brand-image 404s, img width/height missing
on 24 (intrinsic heights not measurable in isolated copy — brand
files absent; not guessed), hero/popup video autoplay-without-muted
(behavior/design call, not changed), contrast: unchanged,
Eric/design/product scope. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9: policy/
Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
