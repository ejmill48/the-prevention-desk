# Implementation Report 84 — Heading-order miss-journal remainder (1 face, 2 sites)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `2f55d14`
(Increment 83, journey 677/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-84.md` in Drive/Catalog
(exact-name search, 0 results), no Inc84 commit in tree — no collision.
Authorization: Eric Row 21 yes, Inc61+ scope.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Owed re-verification (build/tsc/ESLint) — memory gate

Memory at start: ~485–660 MB available of 8 GB under parallel-lane
pressure — below the ~800 MB level at which Inc81's build/tsc were
OOM-killed and inside/below the band where Inc82/Inc83 tsc/ESLint were
OOM-killed. Memory is therefore NOT clearly sufficient, so per tasking
the owed production build, tsc --noEmit, whole-estate ESLint, and
changed-file ESLint were **NOT attempted** this increment; all remain
owed when memory frees. Standing ESLint 21 carried, not re-verified.

## 2. Audit — reproduced first

Filed class since Inc43, remainder 7 faces after Inc83. Re-census at
baseline (`inc84-logs/census-before.txt`) found the miss-journal face
in that remainder with the same provable shape Inc81/Inc83 cured:
`/profile/miss-journal` renders its page h1, then `MissJournalFace`,
then the cause-list h2. In the face's unavailable and error branches
the sole heading is an h3 card title inside `.card`, with no h2
anywhere before it in the branch — an h1→h3 skip. The signed-in
branch carries its own h2 sections ("Your pattern", "Your sessions")
with the "Nothing journaled yet" h3 correctly nested under them;
that branch is untouched.

- Unavailable branch: "The journal isn't open yet", 1 site.
- Error branch: "Your journal couldn't be read here", 1 site.

## 3. Cure — tag + presentation-preserving class only

Both headings promoted h3 → h2 with `className="card-heading"`, the
Inc43 rule that replicates the exact `.card h3` presentation (1.22rem
display face, weight 700, margins) and neutralizes the `section h2`
treatment. Copy byte-identical; no other line changed. Journey
J-heading-miss-journal pins added (+5).

Census after (`inc84-logs/census-after.txt`): **filed h1→h3 skips on
this face, 2 sites → 0**; heading-order remainder 7 → 6 faces filed
(flow-media shared player, edition-checker dynamic component,
lab casebook/fix-the-work/right-hospital stateful components,
one-pager costs-carbon h4s).

## 4. Verification (logs in `inc84-logs/`)

| Check | Result |
|---|---|
| Journey battery | **682/0** (+5 J-heading-miss-journal pins; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal harness | **NOT completed** — OOM-killed (SIGKILL in its tsc subprocess) on two attempts; owed |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc83 (exit 1 by design) |
| Production build | **NOT attempted** — memory gate, see §1; owed |
| tsc --noEmit | **NOT attempted** — memory gate, see §1; owed |
| ESLint whole-estate / changed files | **NOT attempted** — memory gate; standing 21 carried; owed |
| Served smoke / leak / gate / prerender probes | **NOT run** — no fresh build to serve |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (standing manifest pin `9943d190…a32426d` carried,
  not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source and
  harness evidence only). Slappy2 acceptance still owed Inc11–84.
  Build/tsc/ESLint/miss-journal-harness re-verification owed when
  memory frees.

Files changed (1 source file + journey harness + this report).
`inc84-logs/` untracked, as prior increments.

## 5. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc84 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): heading-order miss-journal remainder —
unavailable/error branch card headings promoted h3→h2
presentation-preserved, skips 2 sites→0 (remainder 6 faces filed),
journey 682/0, data unchanged; build/tsc/ESLint NOT attempted
(memory gate ~485–660 MB), miss-journal harness OOM-killed twice,
all owed. Browser/device/screen-reader NOT TESTED; Slappy2 acceptance
owed Inc11–84."

## 6. Filed, not cured

Heading-order remainder (6 faces), Kids Corner generic-div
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
