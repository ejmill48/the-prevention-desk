# Implementation Report 109 — Form-control name cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `7cb9215`
(Increment 108, journey 802/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-109.md` in Drive/Catalog
(exact-name search, 0 results), no Inc109 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc60+ execution scope); the Inc108 §5
remainder is design/Eric/Kids/ERG-gated, so the next class was censused
fresh from source, as Inc92–108 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — censused first

Static census (`inc109-logs/census-before.txt`, brace-aware JSX tag
scan of `webapp/app` + `webapp/components`) of form controls
(`input`/`select`/`textarea`) that carry an authored `id` but no
`name` — without a `name`, a control is invisible to form-data
construction and to browser autofill/password-manager field
identification, even though its identifier is already authored:

- **58 in-scope controls** (non-Kids, non-ERG) carried `id` without
  `name`: 30 `input`, 21 `select`, 7 `textarea`, across 15 files.
  55 ids are static strings; 3 are dynamic template expressions
  (`note-${item.id}`, `newcol-${crew.id}`, `story-${p.key}`).
- 15 in-scope controls already carried `name` equal to `id`
  (14 input, 1 select) — the established pattern this cure completes;
  5 carried a deliberately different `name` (e.g. checkbox groups) —
  untouched.
- **1 Kids-fenced** control (`kids-certificate-name`) likewise lacks
  `name` — filed remainder, not touched. ERG: 0.
- Controls without any `id` were not cured: a `name` for them would
  need an invented identifier, not guessed.
- Adjacent classes checked: `th` scope complete (14/14), details/
  summary paired, figure/figcaption paired outside Kids, auth
  autoComplete tokens complete, OG/Twitter cured Inc105–108.

## 2. Cure — name from id on all 58 in-scope controls

- Each in-scope control gained `name=<its own id expression>`
  immediately after its `id` attribute, verbatim (static string or
  the same template expression). No id, type, value, handler, label,
  copy, or styling bytes changed; diff is 58 modified lines across
  15 files (plus the journey harness and this report). All enclosing
  forms are React `onSubmit`-handled; no native FormData payload in
  the estate reads these fields (checked).
- One prior journey pin (J-month-search-numeric.2) matched the
  pickQ/libSearch inputs by exact attribute adjacency; its expected
  strings were updated to include the new `name` — same assertion,
  not weakened.
- Kids 1 site untouched (fence holds).
- Journey pins J-control-name (+5, none weakened): in-scope bare
  58 → 0; name-eq-id 15 → 73; by kind input 44 / select 22 /
  textarea 7; dynamic expressions 3; Kids bare 1 still fenced.

Census after (`inc109-logs/census-after.txt`): **in-scope
id-bearing controls without name 58 → 0; Kids bare 1 remains filed
remainder.**

## 3. Verification (logs in `inc109-logs/`)

| Check | Result |
|---|---|
| Journey battery | **807/0** (+5 J-control-name; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc108 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (16 changed files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc108** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Prerendered control name | `name="learner-search-query"` present on the search input in built `/academies/search` HTML |
| Delivery leak probe | **NOT completed** — server boot failed EADDRINUSE on fixed port 3120 (other-lane next-server already listening; not killed) — owed on port-free retry |
| Gate posture probe | **NOT completed** — server boot failed on fixed port 3121 (same other-lane occupancy) — owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, prerender, and HTTP-probe evidence only).
  Slappy2 acceptance still owed Inc11–109.

Files changed (15 app/component files + journey harness + this
report). `inc109-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc109 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): form-control name cured — all 58 in-scope
(non-Kids/non-ERG) id-bearing input/select/textarea controls gained
name=<own id expression> verbatim (30/21/7; 55 static + 3 dynamic;
no new copy/identifier; controls had carried id without name,
invisible to form-data/autofill identification); in-scope without
name 58→0, Kids 1 bare remains fenced remainder, journey 807/0,
data unchanged; tsc exit 0, changed-file ESLint exit 0, whole-ESLint
completed 112 identical to Inc108, production build exit 0 558/558
(config restored byte-exact), served smoke 19/0, prerender 17/0,
name confirmed in prerendered HTML; delivery-leak + gate-posture
probes NOT completed (fixed ports 3120/3121 occupied by other-lane
servers) — owed on port-free retry. Browser/device/screen-reader
NOT TESTED; Slappy2 acceptance owed Inc11–109."

## 5. Filed, not cured

Kids form-control name (1 id-bearing input without name,
Kids fence), controls without id (name would need an invented
identifier — not guessed), Kids OpenGraph image type (26 bare sites, Kids fence), ERG
OpenGraph image type (2 bare sites, ERG fence),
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
