# Implementation Report 107 — OpenGraph url cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `4825232`
(Increment 106, journey 792/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-107.md` in Drive/Catalog
(exact-name search, 0 results), no Inc107 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc60+ execution scope). Inc106 §5
remainder is design/Eric/Kids/ERG-gated, so the next class was censused
fresh from source, as Inc92/94/95/96/97/98/99/100/101/102/103/104/105/106 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — censused first

Static census (`inc107-logs/census-before.txt`) of OpenGraph
metadata blocks (`openGraph: { … }`) — no block declared a `url`,
so built pages carried a canonical link but no `og:url`, leaving
share-card consumers to guess the canonical share address:

- **104 total sites** carry `openGraph`; **0** carried an
  OpenGraph `url` before the cure.
- **75 in-scope sites** (non-Kids, non-ERG, non-layout) each
  already declare `alternates: { canonical: … }` in the same
  metadata object (75/75, including 5 dynamic template
  canonicals) — the exact expression the OpenGraph `url` should
  carry, already authored.
- **26 Kids-fenced** and **2 ERG-fenced** sites
  (`app/cert/hazmat-awareness/erg-drill/page.tsx`,
  `app/lab/erg-walk/page.tsx`) likewise lack `url` — filed
  remainder, not touched.
- **1 layout site** (`app/layout.tsx`) has no canonical of its
  own; a layout-level `url` would falsely claim one address for
  every fallback page — excluded, filed.
- Prerender evidence before the cure: `.next/server/app/
  calculators.html` carried `rel="canonical"`
  `https://thepreventiondesk.com/calculators` but **no
  `og:url`** — confirmed in built HTML, not inferred from
  source alone.
- Adjacent classes checked: `twitter.card` is
  `summary_large_image` on all 104 Twitter sites; OG images carry
  width 1200 / height 630 on all 104 sites; OG type/siteName
  cured Inc106 on the same 75 in-scope sites.

## 2. Cure — url on all 75 in-scope OpenGraph blocks

- Each in-scope OpenGraph block gained, after its
  `type`/`siteName` pair, `url: <canonical expression>,` reusing
  that file's own `alternates.canonical` expression verbatim
  (static strings and the 5 dynamic templates alike, e.g.
  `` url: `/cert/${slug}`, ``). No new copy or address authored.
  No title, description, image, alt, or canonical bytes changed;
  diff is 75 insertions, 0 deletions across the 75 files.
- Kids 26, ERG 2, and layout sites untouched (fences hold).
- Journey pins J-og-url (+5, none weakened): in-scope total 75;
  with url 0 → 75; without url 75 → 0 with Kids bare 26 and
  ERG bare 2 still fenced; every cured url equals its same-file
  canonical (75/75 paired); dynamic cert `generateMetadata`
  site cured.

Census after (`inc107-logs/census-after.txt`): **in-scope
OpenGraph blocks without url 75 → 0 (75/75 with url); Kids bare
26, ERG bare 2, and layout remain filed remainder.**

## 3. Verification (logs in `inc107-logs/`)

| Check | Result |
|---|---|
| Journey battery | **797/0** (+5 J-og-url; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc106 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (76 changed files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc106** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Prerendered OG url | `og:url` = `https://thepreventiondesk.com/calculators` now present in built HTML (`/calculators`); Kids prerender still without `og:url` (fence intact) |
| Delivery leak probe | **NOT completed** — server boot failed EADDRINUSE on fixed port 3120 (other-lane next-server already listening; not killed) — owed on port-free retry |
| Gate posture probe | **NOT completed** — server boot failed on fixed port 3121 (same other-lane occupancy) — owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, prerender, and HTTP-probe evidence only).
  Slappy2 acceptance still owed Inc11–107.

Files changed (75 app files + journey harness + this report).
`inc107-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc107 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): OpenGraph url cured — all 75 in-scope
(non-Kids/non-ERG, non-layout) openGraph blocks gained
url:<canonical expression> reusing each file's own
alternates.canonical verbatim (no new copy/address; built pages
had carried a canonical link but no og:url, confirmed in
prerendered HTML); in-scope without url 75→0, Kids 26 + ERG 2 +
layout remain filed remainder, journey 797/0, data unchanged;
tsc exit 0, changed-file ESLint exit 0, whole-ESLint completed
112 identical to Inc106, production build exit 0 558/558 (config
restored byte-exact), served smoke 19/0, prerender 17/0, og:url
confirmed in prerendered HTML; delivery-leak + gate-posture
probes NOT completed (fixed ports 3120/3121 occupied by
other-lane servers) — owed on port-free retry.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–107."

## 5. Filed, not cured

Kids OpenGraph url (26 bare sites, Kids fence), ERG OpenGraph
url (2 bare sites, ERG fence), layout OpenGraph url (no layout
canonical; a layout url would misclaim fallback pages),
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
