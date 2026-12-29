# Implementation Report 115 — Prerender heading-skip cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `8d12417`
(Increment 114, journey 832/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ isolated-tree scope); the
Inc114 §5 remainder was all filed/Eric-gated, so this class came
from a fresh census, verified first-hand before curing, as
Inc92–114 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of heading order in the Inc114 prerendered HTML
(`inc115-logs/census-before.txt`): exactly **7 heading-level skips
estate-wide**, all h1→h3. Four are Kids Corner faces (coloring,
lessons, library, stories — Kids fence, filed §5). The **3
in-scope skips**:

- `/cert/cfi`: h1 "NFPA Certified Fire Inspector" → h3 "⏰ Who
  the CFI prep on this page is for" (`CfiPipelineNote`, sole usage
  immediately after the cert h1, before the "The Exam" h2).
- `/cert/emt`: h1 "NREMT EMT" → h3 "🚑 Your prep is closing.
  This desk is open." (`GuardianWelcomeBanner`, sole usage
  immediately after the cert h1; the lower full
  `GuardianWelcomeNote` h3 sits correctly under the Products h2
  and is untouched).
- `/profession/success/watch-outs`: h1 → seven card h3s with no
  h2 anywhere on the page (Social media, Driving record, Money,
  Drugs & alcohol, Tattoos & appearance, Application-period
  traps, References who don't know).

Source-level heading censuses in Inc81–87 exhausted their
remainder; these three survived because the cert notes render
through components whose heading level is only wrong in the
composed page, and the watch-outs cards carry no section h2.
Excluded: the 4 Kids skips (Kids fence), all other prerendered
pages (0 skips), duplicate-id/button-type/artifact censuses run
the same pass (all zero — buttons 764/764 typed, duplicate ids
0 pages, TODO/TBD/literal-entity/escape artifacts 0).

## 2. Cure — first card headings are h2, presentation unchanged

- `CfiPipelineNote`: h3 → `<h2 className="card-heading">` (1 site).
- `GuardianWelcomeBanner`: h3 → `<h2 className="card-heading">`
  (1 site; lower full note remains h3).
- Watch-outs: all 7 card h3s → `<h2 className="card-heading">`.
- `.card h2.card-heading` is the standing Inc43 pattern: exact
  `.card h3` presentation (size, display face, weight, margins),
  none of the section-h2 treatment — no visual change; inline
  `marginTop: 8` at the cert sites still wins. Words, copy,
  claims, and addresses unchanged; no new copy.
- Diff: 3 files (9 heading sites) + journey harness + this
  report.
- Journey pins J-prerender-heading-skips (+5, none weakened):
  CFI note h2/no h3; EMT banner h2 + lower note h3; watch-outs
  7× h2/no h3; watch-outs words unchanged; cert words unchanged.

Census after (`inc115-logs/census-after.txt`): **prerendered
heading skips 7 → 4, in-scope 3 → 0**; the 4 remaining are the
Kids-fenced faces. CFI/EMT/watch-outs outlines confirmed
h1 → h2 in built HTML.

## 3. Verification (logs in `inc115-logs/`)

| Check | Result |
|---|---|
| Journey battery | **837/0** (+5 J-prerender-heading-skips; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc114 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (4 changed files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc114** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Prerendered outlines | CFI/EMT/watch-outs h1→h2 confirmed; in-scope skips 0 |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, prerender, and HTTP-probe evidence only).
  Slappy2 acceptance still owed Inc11–115.

Files changed (3 component/page files + journey harness + this
report). `inc115-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc115 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): prerender heading-skip cured — fresh prerendered
census found 7 h1→h3 skips estate-wide, 3 in-scope (CFI pipeline
note, EMT guardian banner, watch-outs seven cards with no h2 on
the page) and 4 Kids-fenced; the 9 in-scope card titles are now
h2.card-heading (standing Inc43 pattern, exact .card h3
presentation, no visual change), words unchanged, no new
copy/claim/address; prerendered in-scope heading skips 3→0
(Kids 4 remain fenced), journey 837/0, data unchanged; tsc exit
0, changed-file ESLint exit 0, whole-ESLint completed 112
identical to Inc114, production build exit 0 558/558 (config
restored byte-exact), served smoke 19/0, prerender 17/0,
h1→h2 outlines confirmed in prerendered CFI/EMT/watch-outs HTML;
delivery-leak + gate-posture probes NOT completed (fixed ports
3120/3121 occupied by other-lane servers) — owed on port-free
retry. Browser/device/screen-reader NOT TESTED; Slappy2
acceptance owed Inc11–115."

## 5. Filed, not cured

Kids prerender heading skips (4: coloring, lessons, library,
stories h1→h3 — Kids fence), practice-text italic/code markdown
(single `*` is multiplication/footnote-ambiguous and backticks
census zero in the recovered banks — bold-only was the verified
defect; not guessed), excluded share-card remainder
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
