# Implementation Report 97 — image loading hints cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `b1c057b`
(Increment 96, journey 742/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-97.md` in Drive/Catalog
(exact-name search, 0 results), no Inc97 commit in tree — no collision.
Authorization: Eric Row 21 yes, Inc60+ filed-class scope. The Inc96 §5
filed remainder is design/Eric/Kids/ERG-gated, so the next class was
censused fresh from source, as Inc92/94/95/96 did. Local commit only —
no push, no merge, no deploy, no spend, no deletions, no permission
changes. Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED,
SME 0/152 tree grain (416 objectives / 12 lessons / 0 tree bodies —
three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — censused first

Static census (`inc97-logs/census-before.txt`, brace-aware tag scan) of
`<img>` loading hints across `app/`+`components/` `.tsx`:

- **42 img total, 20 with `loading="lazy"`** (the estate pattern:
  homepage cards, LabTileArt, TrackBand, CertCover, products),
  **0 with `loading="eager"`**, **22 with no loading hint at all** —
  6 Kids-fenced, 16 non-Kids.
- The 16 non-Kids split by provable position: 5 are header/hero/
  header-art (site-header Logo + LogoCompact, HeroFilm poster,
  cadet header emblem under the h1, get-hired entry header photo
  above the h1) where eager is the correct explicit hint; 7 are
  below-fold / popup / in-player / list art (DeskMarks deep on
  /profile, FlashcardsPlayer emblem, GateCircuit lab art,
  OccupancyWorked plate below its brief, SignInFilmPopup poster,
  get-hired Career Passport cover below the intro, assembly-
  observation checkpoint overlay in its list) where lazy matches
  the estate pattern; 4 are position-dependent primary scenes
  (InspectionGame, KnotGame, TicScene plates — the interactive
  scene itself) plus the ProfilePhoto avatar, filed unchanged
  rather than guessed.

Adjacent classes checked and already clean: img `alt` 42/42 and
non-Kids `decoding` (Inc95), table `th scope` all scoped with
region-labelled wrappers, label association (no unassociated
label found), reduced-motion global collapse in globals.css,
iframe/audio/video hints (Inc96).

## 2. Cure — hints on the 12 provable sites

- Logo, LogoCompact, HeroFilm poster, cadet emblem, and get-hired
  entry header gain `loading="eager"`: header/hero art declares
  itself instead of relying on the browser default.
- DeskMarks, FlashcardsPlayer emblem, GateCircuit, OccupancyWorked,
  SignInFilmPopup poster, get-hired passport cover, and the
  assembly-observation overlay gain `loading="lazy"` (estate
  card/art pattern): deferred until near the viewport; the popup
  poster no longer fetches before the popup is opened.
- No src, alt, class, style, handler, or copy bytes changed.
- Journey pins J-img-loading (+5, none weakened), remainder pinned
  exactly (Kids 6 fenced, 4 position-dependent filed).

Census after (`inc97-logs/census-after.txt`): **img without loading
22 → 10 (lazy 20 → 27, eager 0 → 5); non-Kids provable sites
12 → 0 cured, 4 filed position-dependent, Kids 6 fenced unchanged.**

## 3. Verification (logs in `inc97-logs/`)

| Check | Result |
|---|---|
| Journey battery | **747/0** (+5 J-img-loading; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc96 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 3 pre-existing errors in touched files (FlashcardsPlayer ×2, SignInFilmPopup ×1, react-hooks/set-state-in-effect), none on diff lines |
| ESLint whole-estate | **completed**: 112 problems (17E/95W), log identical to Inc96 |
| Production build (owed retry) | **NOT completed** — OOM-killed (exit 137) in the TypeScript phase under parallel memory pressure (~1.07 GB available; single-worker temporary config `cpus: 1`, heap 1024 MB; compile finished, BOUNDARIES HOLD; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke / leak / gate / prerender probes | **NOT run** — no completed build to serve; not run against a stale/partial `.next`; still owed on a memory-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  and compile-level evidence only; LCP/loading behavior not
  device-verified). Build completion + served probes owed on a
  memory-free retry. Slappy2 acceptance still owed Inc11–97.

Files changed (11 source files + journey harness + this report).
`inc97-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc97 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): image loading hints cured — 5 header/hero img gain
loading=eager, 7 below-fold/popup/in-player img gain loading=lazy,
img without loading 22→10 (Kids 6 fenced, 4 game-scene/avatar filed
position-dependent), journey 747/0, data unchanged; tsc exit 0,
whole-ESLint 112 identical to Inc96, changed-file ESLint 3
pre-existing none on diff lines; production build NOT completed
(OOM kill in TypeScript phase, compile finished, BOUNDARIES HOLD,
config restored byte-exact), served/leak/gate/prerender probes NOT
run — owed on memory-free retry. Browser/device/screen-reader NOT
TESTED; Slappy2 acceptance owed Inc11–97."

## 5. Filed, not cured

Img loading remainder: Kids 6 (Kids fence) + InspectionGame/
KnotGame/TicScene scene plates and ProfilePhoto avatar
(position-dependent eager/lazy call, not guessed), absent-page
fragment links + `/profile#ask-the-desk` (Inc94 §5), Kids decorative
SVGs (8), ERG-drill breadcrumb pair (ERG fence), WellbeingW4Draft
row + success legacy tab rows (correctly unchanged, Inc53), Kids
Corner generic-div aria-labels (5) + breadcrumb separators (61
bare) + grid required-children + Kids selected/correct state, arrow
glyphs (648, design call), ErgWalk right/wrong closer (ERG fence),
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
