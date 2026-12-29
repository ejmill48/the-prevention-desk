# Implementation Report 111 — Wellbeing share-title double-escape cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `d86c449`
(Increment 110, journey 812/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-111.md` in Drive/Catalog
(exact-name search, 0 results), no Inc111 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc60+ isolated-tree scope); the class
was the Inc110 §5 filed remainder (wellbeing resources OpenGraph/Twitter
title + image alt double-escaped `\\u2014`, 4 sites), verified first-hand
before curing, as Inc92–110 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Estate census (`inc111-logs/census-before.txt`) for double-escaped
unicode (`\\uXXXX`) across `webapp/app`, `webapp/components`,
`webapp/lib`:

- **5 hits total.** **4 in-scope**, all on
  `app/profession/wellbeing/resources/page.tsx`: OpenGraph title
  (line 12), OpenGraph image alt (line 14), Twitter title (line 18),
  Twitter image alt (line 20) — each
  `"Resource Directory \\u2014 First Responder Mental Health"`,
  which renders the literal text `\u2014` in share cards instead of
  an em dash.
- The page's own metadata title (line 6) already carried the correct
  single-escaped `\u2014` — the cure target is verbatim in-file.
- **1 excluded, intentional:** `app/layout.tsx:203`
  `JSON.stringify(jsonLd).replace(/</g, "\\u003c")` — JSON-LD
  script-escape, correct as authored, untouched.

## 2. Cure — 4 share-card sites single-escaped

- Each of the 4 sites changed `\\u2014` → `\u2014`, so OpenGraph
  title/alt and Twitter title/alt now reuse the page title literal
  verbatim. No new copy, claim, or address.
- Diff: 4 lines changed in 1 page file (plus the journey harness
  and this report). No page body, description, canonical, or
  styling bytes changed.
- Journey pins J-wellbeing-share-title (+5, none weakened):
  double-escaped unicode in app/components/lib excluding the layout
  JSON escape 4 → 0; wellbeing title literal single-escaped at all
  5 sites (page + OG title/alt + Twitter title/alt); no literal
  backslash-u2014 remains on the page; layout `\\u003c` intentional
  and untouched; share image alt reuses the page title verbatim.

Census after (`inc111-logs/census-after.txt`): **wellbeing
double-escaped 4 → 0; single-escaped title sites 5; only the
intentional layout JSON escape remains estate-wide.**

## 3. Verification (logs in `inc111-logs/`)

| Check | Result |
|---|---|
| Journey battery | **817/0** (+5 J-wellbeing-share-title; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc110 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (2 changed files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc110** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; first attempt interrupted by a service restart mid-TypeScript, retry completed; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Prerendered share card | `og:title`/`og:image:alt`/`twitter:title`/`twitter:image:alt` confirmed in built wellbeing-resources HTML rendering `Resource Directory — First Responder Mental Health` (em dash, 10 occurrences incl. flight data) |
| Delivery leak probe | **NO LEAKS FOUND** (port 3120 free this increment — clears the probe owed since Inc100) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** (port 3121 free — clears the probe owed since Inc100) |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, prerender, and HTTP-probe evidence only).
  Slappy2 acceptance still owed Inc11–111.

Files changed (1 page file + journey harness + this report).
`inc111-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc111 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): wellbeing share-title double-escape cured — all 4
double-escaped sites on profession/wellbeing/resources (OpenGraph
title/alt + Twitter title/alt) changed \\u2014 to \u2014, reusing the
page's own title literal verbatim (share cards had rendered literal
backslash-u2014; no new copy/claim/address); double-escaped unicode
estate-wide 4→0 excluding the intentional layout JSON-LD \\u003c
escape, journey 817/0, data unchanged; tsc exit 0, changed-file
ESLint exit 0, whole-ESLint completed 112 identical to Inc110,
production build exit 0 558/558 (config restored byte-exact),
served smoke 19/0, prerender 17/0, og:title em dash confirmed in
prerendered HTML; delivery-leak probe NO LEAKS and gate-posture
probe ALL POSTURES AS SPECIFIED (ports 3120/3121 free — owed
probes since Inc100 cleared). Browser/device/screen-reader NOT
TESTED; Slappy2 acceptance owed Inc11–111."

## 5. Filed, not cured

Wellbeing resources body JSX-text unicode escapes (`\u2014` ×23,
`\u00B7` ×15, `\u2019` ×6, `\u2013` ×2 in source incl. string
props; JSX-text occurrences render literal backslash-u text in
prerendered HTML — confirmed first-hand this increment, filed for
its own increment, copy-adjacent), excluded share-card remainder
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
