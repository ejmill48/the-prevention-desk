# Implementation Report 105 — Twitter share-card image alt cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `a9db48e`
(Increment 104, journey 782/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-105.md` in Drive/Catalog
(exact-name search, 0 results), no Inc105 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc60+ scope); Inc104 §5 remainder
is design/Eric/Kids/ERG-gated, so the next class was censused fresh
from source, as Inc92/94/95/96/97/98/99/100/101/102/103/104 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — censused first

Static census (`inc105-logs/census-before.txt`) of Twitter
share-card metadata (`twitter.images`) — a bare image string gives
screen-reader and link-preview consumers no text alternative for
the card image:

- **104 total sites** carry `twitter.images`.
- **76 in-scope sites** (non-Kids, non-ERG) carried a bare image
  string/identifier with no `alt`: 75 `["/og-image.png"]` plus the
  dynamic cert page `[ogImage]`.
- **26 Kids-fenced** bare sites and **2 ERG-fenced** bare sites
  (`app/cert/hazmat-awareness/erg-drill/page.tsx`,
  `app/lab/erg-walk/page.tsx`) — filed remainder, not touched.
- Every in-scope site already had an OpenGraph twin in the same
  file: `images: [{ url, width: 1200, height: 630, alt: … }]` —
  the ruled alt expression already exists, one block over.
- Next's installed Twitter metadata type supports the descriptor:
  `TwitterImageDescriptor { url, alt?, secureUrl?, type?, width?,
  height? }` (verified in
  `webapp/node_modules/next/dist/lib/metadata/types/twitter-types.d.ts`).
- Adjacent classes checked: button without `type` 0, `img`
  without `alt` 0, `iframe` without `title` 0.

## 2. Cure — alt descriptor on all 76 in-scope Twitter images

- Each in-scope Twitter image changed from a bare string/identifier
  to `{ url: <same url>, alt: <same alt expression as that file's
  OpenGraph twin> }`. No new copy authored — every alt is the
  file's existing OpenGraph alt expression reused verbatim,
  including dynamic template alts (e.g. practice
  `${pName} — Free Sample Practice — The Prevention Desk`) and the
  resources page's escaped form
  (`"Resource Directory \u2014 First Responder Mental Health"`).
- Examples: `app/layout.tsx` —
  `images: [{ url: "/og-image.png", alt: "The Prevention Desk — Find it fast. Walk in ready." }]`;
  `app/cert/[slug]/page.tsx` —
  `images: [{ url: ogImage, alt: cert.name }]`.
- Kids 26 and ERG 2 bare sites untouched (fences hold).
- Journey pins J-twitter-image-alt (+5, none weakened): in-scope
  total 76; with-alt 0 → 76; without-alt 76 → 0 with Kids bare 26
  and ERG bare 2 still fenced; every cured site pairs with its
  OpenGraph alt in the same file, layout alt verbatim; dynamic
  cert site cured with `ogImage` + `cert.name`.

Census after (`inc105-logs/census-after.txt`): **in-scope Twitter
images without alt 76 → 0 (76/76 with alt); Kids bare 26 and ERG
bare 2 remain fenced remainder.**

## 3. Verification (logs in `inc105-logs/`)

| Check | Result |
|---|---|
| Journey battery | **787/0** (+5 J-twitter-image-alt; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc104 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (77 changed files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc104** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Prerendered card alt | `twitter:image:alt` present in built HTML (e.g. `/` — "The Prevention Desk — Find it fast. Walk in ready."; `/calculators` — "Code Calculators — The Prevention Desk") |
| Delivery leak probe | **NOT completed** — server boot failed EADDRINUSE on fixed port 3120 (other-lane next-server already listening; not killed) — owed on port-free retry |
| Gate posture probe | **NOT completed** — server boot failed on fixed port 3121 (same other-lane occupancy) — owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, prerender, and HTTP-probe evidence only).
  Slappy2 acceptance still owed Inc11–105.

Files changed (76 app files + journey harness + this report).
`inc105-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc105 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): Twitter share-card image alt cured — all 76
in-scope (non-Kids/non-ERG) twitter.images sites changed from bare
image strings to {url, alt} descriptors reusing each file's
existing OpenGraph alt verbatim (no new copy); in-scope without
alt 76→0, Kids 26 + ERG 2 bare remain fenced remainder, journey
787/0, data unchanged; tsc exit 0, changed-file ESLint exit 0,
whole-ESLint completed 112 identical to Inc104, production build
exit 0 558/558 (config restored byte-exact), served smoke 19/0,
prerender 17/0, twitter:image:alt confirmed in prerendered HTML;
delivery-leak + gate-posture probes NOT completed (fixed ports
3120/3121 occupied by other-lane servers) — owed on port-free
retry. Browser/device/screen-reader NOT TESTED; Slappy2 acceptance
owed Inc11–105."

## 5. Filed, not cured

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
