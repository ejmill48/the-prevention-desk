# Implementation Report 83 — Heading-order auth-door remainder (4 faces, 7 sites)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `2001ee6`
(Increment 82, journey 672/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-83.md` in Drive/Catalog
(exact-name search, 0 results), no Inc83 commit in tree — no collision.
Authorization: Eric Row 21 yes, Inc61+ scope.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Owed re-verification (build/tsc/whole-ESLint) — memory gate

Memory at start: ~551–751 MB available of 8 GB under parallel-lane
pressure — below the ~800 MB level at which Inc81's build/tsc were
OOM-killed and inside the 680–750 MB band where Inc82's tsc/whole-ESLint
were OOM-killed. Memory is therefore NOT clearly sufficient, so per
tasking the owed production build, tsc --noEmit, and whole-estate
ESLint were **NOT attempted** this increment; all three remain owed
when memory frees. Standing ESLint 21 carried, not re-verified.

ESLint changed-files was attempted and disclosed: 5-file run
(`--max-old-space-size=256`) **OOM-killed, exit 137**; single-file
retry (`--max-old-space-size=192`) also **OOM-killed, exit 137**.
Changed-file lint is therefore NOT verified this increment either;
the diff is tag+class only (see §2). Logs: `inc83-logs/eslint-*.log`.

## 2. Audit — reproduced first

Filed class since Inc43, remainder 11 faces after Inc81. Re-census at
baseline (`inc83-logs/census-before.txt`) found four auth-door faces in
that remainder with the same provable shape Inc81 cured on reviews:
in the loading and/or signed-out branch the page h1 (LoadingDoor title
or form-card h1) is followed by exactly one heading, an h3 card title
inside `.card`, with no h2 anywhere in the branch — an h1→h3 skip.
Signed-in branches carry their own h2 sections and are untouched;
these headings render only in the loading/signed-out branches.

- Profile (`app/profile/page.tsx`): "📄 Career support lives here",
  loading + signed-out, 2 sites.
- Resume Builder (`app/profile/resume/page.tsx`): "The guidance is
  public today", loading + signed-out, 2 sites.
- Background Packet (`app/profile/background-packet/page.tsx`): "The
  stage guidance is public today", loading + signed-out, 2 sites.
- Practice Application (`app/profile/practice-application/page.tsx`):
  "The process guidance is public today", signed-out, 1 site.

## 3. Cure — tag + presentation-preserving class only

All 7 headings promoted h3 → h2 with `className="card-heading"`, the
Inc43 rule that replicates the exact `.card h3` presentation (1.22rem
display face, weight 700, margins) and neutralizes the `section h2`
treatment. Copy byte-identical; no other line changed. Journey
J-heading-auth-doors pins added (+5).

Census after (`inc83-logs/census-after.txt`): **filed h1→h3 skips on
these 4 faces, 7 sites → 0**; heading-order remainder 11 → 7 faces
filed (flow-media shared player, edition-checker dynamic component,
lab casebook/fix-the-work/right-hospital stateful components,
one-pager costs-carbon h4s, miss-journal signed-in branch).

## 4. Verification (logs in `inc83-logs/`)

| Check | Result |
|---|---|
| Journey battery | **677/0** (+5 J-heading-auth-doors pins; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc82 (exit 1 by design) |
| Production build | **NOT attempted** — memory gate, see §1; owed |
| tsc --noEmit | **NOT attempted** — memory gate, see §1; owed |
| ESLint whole-estate | **NOT attempted** — memory gate; standing 21 carried; owed |
| ESLint changed files | **NOT completed** — OOM-killed exit 137 (5-file and single-file); owed |
| Served smoke / leak / gate / prerender probes | **NOT run** — no fresh build to serve |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source and
  harness evidence only). Slappy2 acceptance still owed Inc11–83.
  Build/tsc/whole-ESLint/changed-file-ESLint re-verification owed
  when memory frees.

Files changed (4 source files + journey harness + this report).
`inc83-logs/` untracked, as prior increments.

## 5. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc83 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): heading-order auth-door remainder — profile/resume/
background-packet/practice-application guidance-card headings promoted
h3→h2 presentation-preserved, skips 7 sites→0 (remainder 7 faces
filed), journey 677/0, data unchanged; build/tsc/whole-ESLint NOT
attempted (memory gate ~551–751 MB), changed-file ESLint OOM-killed,
all owed. Browser/device/screen-reader NOT TESTED; Slappy2 acceptance
owed Inc11–83."

## 6. Filed, not cured

Heading-order remainder (7 faces), Kids Corner generic-div
aria-labels (5) + breadcrumb separators (61 bare) + grid
required-children + Kids selected/correct state, arrow glyphs
(648, design call), success legacy tab rows + WellbeingW4Draft row,
ErgWalk right/wrong closer (ERG fence), resume legacy month values,
resume combined City-State + residence/reference purpose tokens,
kids-consent email inputMode (1 site, Kids fence), site-map 48,
lint remainder 21, red-token conflict (#B3271E vs #C1272D),
brand-image 404s, contrast: unchanged, Eric/design/product scope.
Kids Corner move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 7. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
