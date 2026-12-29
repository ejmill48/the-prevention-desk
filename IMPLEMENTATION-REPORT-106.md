# Implementation Report 106 — OpenGraph type + siteName cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `7412808`
(Increment 105, journey 787/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-106.md` in Drive/Catalog
(exact-name search, 0 results), no Inc106 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc60+ scope); Inc105 §5 remainder
is design/Eric/Kids/ERG-gated, so the next class was censused fresh
from source, as Inc92/94/95/96/97/98/99/100/101/102/103/104/105 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — censused first

Static census (`inc106-logs/census-before.txt`) of OpenGraph
metadata blocks (`openGraph: { … }`) — a page-level `openGraph`
object replaces the layout's wholesale in Next's metadata merge,
so the layout's `type: "website"` and `siteName: "The Prevention
Desk"` were silently dropped on every page that declared its own
share card:

- **104 total sites** carry `openGraph`.
- **1 layout site** (`app/layout.tsx`) already carries
  `type: "website"` + `siteName: "The Prevention Desk"` — the
  source values, unchanged.
- **75 in-scope sites** (non-Kids, non-ERG, non-layout) carried
  title/description/images with no `type` and no `siteName`.
- **26 Kids-fenced** and **2 ERG-fenced** sites
  (`app/cert/hazmat-awareness/erg-drill/page.tsx`,
  `app/lab/erg-walk/page.tsx`) likewise lack the pair — filed
  remainder, not touched.
- Prerender evidence before the cure: `.next/server/app/
  calculators.html` carried `og:title`, `og:description`,
  `og:image` (+width/height/alt) but **no `og:type` and no
  `og:site_name`** — the drop confirmed in built HTML, not
  inferred from source alone.
- Adjacent classes checked: `twitter.card` is
  `summary_large_image` on all 104 Twitter sites; OG images carry
  width 1200 / height 630 on all 104 sites.

## 2. Cure — type + siteName on all 75 in-scope OpenGraph blocks

- Each in-scope OpenGraph block gained, as its first two fields,
  the layout's exact pair verbatim:
  `type: "website",` and `siteName: "The Prevention Desk",`
  (indentation matched per file, including the 7 deeper-indented
  `generateMetadata` sites). No new copy authored — both values
  are the layout's existing declarations reused verbatim. No
  title, description, image, or alt bytes changed; diff is
  150 insertions, 0 deletions across the 75 files.
- Kids 26 and ERG 2 sites untouched (fences hold).
- Journey pins J-og-type-sitename (+5, none weakened): in-scope
  total 75; with pair 0 → 75; without pair 75 → 0 with Kids bare
  26 and ERG bare 2 still fenced; layout source values unchanged
  and calculators page carries the same pair; dynamic cert
  `generateMetadata` site cured.

Census after (`inc106-logs/census-after.txt`): **in-scope
OpenGraph blocks without type/siteName 75 → 0 (75/75 with the
pair); Kids bare 26 and ERG bare 2 remain fenced remainder.**

## 3. Verification (logs in `inc106-logs/`)

| Check | Result |
|---|---|
| Journey battery | **792/0** (+5 J-og-type-sitename; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc105 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (76 changed files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc105** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Prerendered OG pair | `og:type` = `website` and `og:site_name` = "The Prevention Desk" now present in built HTML (e.g. `/calculators`); Kids prerender still without `og:site_name` (fence intact) |
| Delivery leak probe | **NOT completed** — server boot failed EADDRINUSE on fixed port 3120 (other-lane next-server already listening; not killed) — owed on port-free retry |
| Gate posture probe | **NOT completed** — server boot failed on fixed port 3121 (same other-lane occupancy) — owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, prerender, and HTTP-probe evidence only).
  Slappy2 acceptance still owed Inc11–106.

Files changed (75 app files + journey harness + this report).
`inc106-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc106 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): OpenGraph type + siteName cured — all 75 in-scope
(non-Kids/non-ERG, non-layout) openGraph blocks gained the layout's
exact type:"website" + siteName:"The Prevention Desk" pair verbatim
(no new copy; page-level openGraph had been replacing the layout's
and dropping og:type/og:site_name, confirmed in prerendered HTML);
in-scope without the pair 75→0, Kids 26 + ERG 2 bare remain fenced
remainder, journey 792/0, data unchanged; tsc exit 0, changed-file
ESLint exit 0, whole-ESLint completed 112 identical to Inc105,
production build exit 0 558/558 (config restored byte-exact), served
smoke 19/0, prerender 17/0, og:type/og:site_name confirmed in
prerendered HTML; delivery-leak + gate-posture probes NOT completed
(fixed ports 3120/3121 occupied by other-lane servers) — owed on
port-free retry. Browser/device/screen-reader NOT TESTED; Slappy2
acceptance owed Inc11–106."

## 5. Filed, not cured

Kids OpenGraph type/siteName (26 bare sites, Kids fence), ERG
OpenGraph type/siteName (2 bare sites, ERG fence),
Kids Twitter image alt (26 bare sites, Kids fence), ERG Twitter
image alt (2 bare sites, ERG fence),
delivery-leak + gate-posture probe retry (ports 3120/3121 free),
viewport themeColor export (manifest theme_color `#B3271E` has no
matching layout viewport export — chrome-color/design call, not
guessed),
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
call), FlowMediaPlayer captions track without `default` (HeroFilm/
SignInFilmPopup tracks carry default; descriptive-captions-not-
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
