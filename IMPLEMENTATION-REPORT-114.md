# Implementation Report 114 — Practice-item markdown bold cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `3bce531`
(Increment 113, journey 827/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ isolated-tree scope); the
Inc113 §5 remainder was all filed/Eric-gated, so this class came
from a fresh census, verified first-hand before curing, as
Inc92–113 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of literal markdown artifacts in the Inc113
prerendered HTML (`inc114-logs/census-before.txt`): entities,
unicode escapes, `[object Object]`, `undefined`/`NaN`, backticks,
and markdown links all zero; exactly **one literal `**…**` pair**
estate-wide, on `/academies/HM_OPERATIONS-M3-L01`: practice item
orig:HMO-Q46's stem, "Which NFPA 470 (2022) chapter covers
Operations **Mission-Specific** competencies such as PPE (9.2)
and Product Control (9.6)?" — the asterisks reached the face
because bound practice text renders as plain JSX text.
Bank census confirms the scope: exactly **1 bold-bearing string
in all recovered banks** (that stem; no other `*` or backtick
anywhere), and 1 single-star string in the gated original pool
(no bold, no backtick). The same bound items render plain on
three faces: CanonicalLessonReader (1 question site) and
RemediationPanel (draw + missed, 2 question sites), with
title/options/rationale/citation plain alongside — 15 practice
text sites in all.
Excluded, correct as-is: fill-in blanks (`______`), lesson-body
markdown (already rendered by lib/canonical.ts `inline()`), and
single asterisks (multiplication/footnote ambiguity — not
guessed; filed §5).

## 2. Cure — bold pairs render as strong, words unchanged

- New client-safe helper `webapp/lib/practice-inline.tsx`
  (`renderPracticeInline`): splits `**bold**` pairs into
  `<strong>`, everything else passes through byte-unchanged.
  Bold-only by design — single `*`, backticks, and all other
  characters are untouched, so no other bound item's face
  changes. (lib/canonical.ts's renderer is server-only; this
  helper carries no fs.)
- Applied at all 15 practice text sites: reader 5
  (title/question/options/rationale/citation), remediation 10
  (draw 5 + missed 5, bound-key option included) — one face
  rule for bound practice text, so the same item cannot render
  two ways.
- Presentation only: bank bytes, keys, scoring, and words
  unchanged; no new copy, claim, or address.
- Diff: 1 new helper + 2 component files (15 sites) + journey
  harness + this report.
- Journey pins J-practice-inline-bold (+5, none weakened):
  helper renders strong; reader sites 5; remediation sites 10;
  bound stem bytes unchanged in the bank; no plain-text question
  render remains on either face.

Census after (`inc114-logs/census-after.txt`): **prerendered
literal `**` estate-wide 2 → 0; `Operations
<strong>Mission-Specific</strong> competencies` confirmed in
built HM_OPERATIONS-M3-L01 HTML.**

## 3. Verification (logs in `inc114-logs/`)

| Check | Result |
|---|---|
| Journey battery | **832/0** (+5 J-practice-inline-bold; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc113 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (4 changed files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc113** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Prerendered stem | `<strong>Mission-Specific</strong>` confirmed; literal `**` estate-wide 0 |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, prerender, and HTTP-probe evidence only).
  Slappy2 acceptance still owed Inc11–114.

Files changed (1 new helper + 2 component files + journey
harness + this report). `inc114-logs/` untracked, as prior
increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc114 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): practice-item markdown bold cured — the one
bold-bearing bound stem (orig:HMO-Q46, Operations
**Mission-Specific** competencies) had rendered its asterisks
literal as plain JSX text; a client-safe bold-only inline helper
now renders **pairs** as <strong> at all 15 practice text sites
(reader 5, remediation draw+missed 10), words/bank bytes/keys
unchanged, single asterisks untouched, no new copy/claim/address;
prerendered literal ** estate-wide 2→0, journey 832/0, data
unchanged; tsc exit 0, changed-file ESLint exit 0, whole-ESLint
completed 112 identical to Inc113, production build exit 0
558/558 (config restored byte-exact), served smoke 19/0,
prerender 17/0, <strong>Mission-Specific</strong> confirmed in
prerendered HTML; delivery-leak + gate-posture probes NOT
completed (fixed ports 3120/3121 occupied by other-lane servers)
— owed on port-free retry. Browser/device/screen-reader NOT
TESTED; Slappy2 acceptance owed Inc11–114."

## 5. Filed, not cured

Practice-text italic/code markdown (single `*` is
multiplication/footnote-ambiguous and backticks census zero in
the recovered banks — bold-only was the verified defect; not
guessed), excluded share-card remainder
(14: junior-fire-academy consent 1, profile miss-journal private
2, academies DEV_ONLY faces 11 — public share card is a product
call), Kids form-control name (1, Kids fence), controls without
id (name would need an invented identifier — not guessed), Kids
OpenGraph image type/url/type+siteName/Twitter alt (26 bare sites
each, Kids fence), ERG same four (2 bare sites each, ERG fence),
layout OpenGraph url (no layout canonical; a layout url would
misclaim fallback pages), viewport themeColor export (manifest
theme_color `#B3271E` has no matching layout viewport export —
chrome-color/design call, not guessed), CSS-class scroll regions
(`.tutor-log` — Talk to Dispatch dark fence; `.fc-face` flashcard
faces — aria-hidden flip pattern; `.cert-menu`/`.certbar` —
focusable children carry keyboard access; `.ob-rubric-wrap`/
`.ob-deck` — no JSX usage found, dead CSS), form accessible names
(27 forms unnamed — form-landmark naming is a rotor-noise/product
call), visible table captions (copy/design call; region naming
already carries the name), 9 pages without metadata export
(forgot-password, lab/studio, profile + 6 profile children —
client components, layout-wrapper + title copy call), new-tab
announcement copy on the 14 non-SocialFollow anchors
(visible/aria copy call, not guessed), external same-tab link rel
(no rel needed same-tab), autoCorrect on prose/search inputs,
enterKeyHint on non-search inputs (form-flow call), FlowMediaPlayer
captions track without `default` (descriptive-captions-not-
transcript labeling makes default-on a product call, not guessed),
iframe sandbox/referrerPolicy (behavior/security call),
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
(behavior/design call, not changed), DeleteAccount autoFocus
(1 site — focus-management behavior call), div onClick surfaces
(FlashcardsPlayer card, InspectionGame zoom, HoverTutor scrim,
Kids coloring stage — interaction-pattern/Kids calls), contrast:
unchanged, Eric/design/product scope. Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
