# Implementation Report 99 — autocorrect-off companion cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `e5f0430`
(Increment 98, journey 752/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-99.md` in Drive/Catalog
(exact-name search, 0 results), no Inc99 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc60+ scope). Inc98 §5 filed remainder
is design/Eric/Kids/ERG-gated, so the next class was censused fresh
from source, as Inc92/94/95/96/97/98 did. Local commit only — no push,
no merge, no deploy, no spend, no deletions, no permission changes.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — censused first

Static census (`inc99-logs/census-before.txt`) of `spellCheck`-false
sites and `autoCorrect` across `app/`+`components/` `.tsx`:

- **17 sites already declare `spellCheck` false** — 10 direct JSX
  (`spellCheck={false}`: 9 email inputs + WordGames crossword letter)
  and 7 opts call sites (`spellCheck: false`: 5 email + 2 resume
  expiry free-text) — **0 with `autoCorrect`**, and no `autoCorrect`
  anywhere in app/components. These fields already declare
  no-spellcheck (and, for email, `autoCapitalize="none"`), so
  autocorrect-off is the same declared intent — mobile autocorrect
  rewriting an email address or a crossword letter is the defect;
  no prose field is touched.
- Adjacent classes checked: enterKeyHint (Inc98), img
  decoding/loading (Inc95/97), iframe/audio/video hints (Inc96)
  already cured; iframe sandbox/referrerPolicy remains a
  behavior/security call, filed not guessed.

## 2. Cure — autoCorrect="off" on all 17 sites

- 10 direct sites gain `autoCorrect="off"` appended after
  `spellCheck={false}` (existing exact-adjacency journey pins keep
  matching, none weakened).
- 4 opts helpers (background-packet, run-room, practice-application,
  resume) gain `autoCorrect?: string` in the opts type and forward
  `autoCorrect={opts?.autoCorrect}`; their 7 `spellCheck: false`
  call sites gain `autoCorrect: "off"`.
- No type, id, label, value, handler, placeholder, style, or copy
  bytes changed.
- Journey pins J-autocorrect-off (+5, none weakened).

Census after (`inc99-logs/census-after.txt`): **spellCheck-false sites
without autoCorrect 17 → 0 (17/17 off).**

## 3. Verification (logs in `inc99-logs/`)

| Check | Result |
|---|---|
| Journey battery | **757/0** (+5 J-autocorrect-off; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc98 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 3 pre-existing problems (1 error, 2 warnings), none on diff lines |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc97** — owed Inc98 whole-ESLint retry cleared |
| Production build (owed retry) | **exit 0, BOUNDARIES HOLD, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) — owed Inc95–98 build cleared |
| Served smoke | **19/0** |
| Delivery leak probe | **NO LEAKS FOUND** |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** |
| Prerender-warning probe | **17/0** |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  build, and HTTP-probe evidence only; on-screen-keyboard autocorrect
  behavior not device-verified). Slappy2 acceptance still owed
  Inc11–99.

Files changed (13 source files + journey harness + this report).
`inc99-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc99 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): autocorrect-off companion cured — all 17
spellCheck-false sites (9 email + WordGames letter direct, 5 email +
2 resume expiry opts, 4 helpers forward) gain autoCorrect=off,
without-autoCorrect 17→0, journey 757/0, data unchanged; tsc exit 0,
changed-file ESLint 3 pre-existing none on diff lines; owed retries
CLEARED — whole-ESLint completed 112 identical to Inc97, production
build exit 0 BOUNDARIES HOLD 558/558 (config restored byte-exact),
served smoke 19/0, leak NO LEAKS FOUND, gate ALL POSTURES AS
SPECIFIED, prerender 17/0. Browser/device/screen-reader NOT TESTED;
Slappy2 acceptance owed Inc11–99."

## 5. Filed, not cured

autoCorrect on prose/search inputs (autocorrect is wanted there —
not guessed), enterKeyHint on non-search inputs (form-flow call),
iframe sandbox/referrerPolicy (behavior/security call on same-origin
self-contained frames), fetchPriority on eager hero images (LCP
call), img loading remainder: Kids 6 (Kids fence) +
InspectionGame/KnotGame/TicScene scene plates and ProfilePhoto
avatar (position-dependent), absent-page fragment links +
`/profile#ask-the-desk` (Inc94 §5), Kids decorative SVGs (8),
ERG-drill breadcrumb pair (ERG fence), WellbeingW4Draft row +
success legacy tab rows (correctly unchanged, Inc53), Kids Corner
generic-div aria-labels (5) + breadcrumb separators (61 bare) +
grid required-children + Kids selected/correct state, arrow glyphs
(648, design call), ErgWalk right/wrong closer (ERG fence),
kids-consent email inputMode (1 site, Kids fence), site-map 48,
lint remainder 21 (app+components; 112 at `eslint .` grain),
red-token conflict (#B3271E vs #C1272D), brand-image 404s, img
width/height missing on 24 (intrinsic heights not measurable in
isolated copy — brand files absent; not guessed), hero/popup video
autoplay-without-muted (behavior/design call, not changed),
contrast: unchanged, Eric/design/product scope. Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02, plate
E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
