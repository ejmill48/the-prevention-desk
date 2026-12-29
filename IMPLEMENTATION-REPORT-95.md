# Implementation Report 95 — image decoding cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `b7c4a6c`
(Increment 94, journey 732/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-95.md` in Drive/Catalog
(exact-name search, 0 results), no Inc95 commit in tree — no collision.
Authorization: Eric Row 21 yes, Inc60+ filed-class scope. The Inc94 §5
filed remainder is design/Eric/Kids/ERG-gated, so the next class was
censused fresh from source, as Inc92/94 did. Local commit only — no
push, no merge, no deploy, no spend, no deletions, no permission
changes. Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED,
SME 0/152 tree grain (416 objectives / 12 lessons / 0 tree bodies —
three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — censused first

Static census (`inc95-logs/census-before.txt`): 42 `<img>` elements
across `app/`+`components/` `.tsx`. Only 12 carried a `decoding`
attribute (homepage/products/profile, all `decoding="async"` — the
estate's own established pattern); **30 had none**, of which 6 are
Kids-fenced (kids-corner pages ×2, `components/kids/` ×4) and **24
are non-Kids** across 21 files (cadet, get-hired ×2, cert seal,
assembly overlay, CertCover, DeskMarks, FlashcardsPlayer mark,
GateCircuit art, HeroFilm poster, InspectionGame plate, KnotGame,
LabTileArt ×2, Logo, LogoCompact, OccupancyWorked, ProfilePhoto,
ScenicBand, SignInFilmPopup poster, TicScene, TrackBand ×2,
TrackCoin). Without `decoding="async"` the browser may decode these
images synchronously on the main thread, stalling first paint and
interaction on image-heavy faces; the attribute lets decode happen
off the critical path with no visual change. Adjacent classes checked
and already clean: `alt` present 42/42, `target="_blank"` rel +
"(opens in new tab)" announcement 14/14, button `type` present,
positive `tabIndex` 0, disclosure `aria-expanded`/`aria-controls`
paired, tables region-labelled with scoped headers.

## 2. Cure — decoding="async" on the 24 non-Kids sites

- All 24 non-Kids `<img>` without `decoding` gain
  `decoding="async"` (21 files; get-hired, LabTileArt, TrackBand ×2
  each). No src, alt, class, style, handler, or copy bytes changed.
- Kids 6 untouched (Kids fence), pinned in the journey harness.
- Journey pins J-img-decoding (+5, none weakened).

Census after (`inc95-logs/census-after.txt`): **non-Kids img without
decoding 24 → 0**; total 42, present 36 (12 prior + 24 cured), Kids
fenced missing 6 unchanged.

## 3. Verification (logs in `inc95-logs/`)

| Check | Result |
|---|---|
| Journey battery | **737/0** (+5 J-img-decoding; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc94 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB retry after 1024 MB OOM) |
| ESLint changed files | 3 pre-existing errors in touched files (FlashcardsPlayer ×2, SignInFilmPopup ×1, `react-hooks/set-state-in-effect`), none on diff lines; part of standing 112 |
| ESLint whole-estate | **completed**: 112 problems (17E/95W), log identical to Inc94 |
| Production build | **NOT completed** — 5 attempts OOM-killed under parallel memory pressure (single-worker temporary config each time, `next.config.ts` restored byte-exact SHA `e8b6ad3a…` after every attempt, git clean); compile + TypeScript finished on the completed-compile attempts, static generation killed at 139–278/558. BOUNDARIES HOLD on every attempt |
| Served smoke / leak / gate / prerender probes | **NOT run** — no completed build to serve; not run against a stale/partial `.next` |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  and compile-level evidence only). Build completion + served probes
  owed on a memory-free retry. Slappy2 acceptance still owed
  Inc11–95.

Files changed (21 source files + journey harness + this report).
`inc95-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc95 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): image decoding cured — 24 non-Kids img across 21
files gain decoding=async (estate pattern), non-Kids img without
decoding 24→0, Kids 6 fenced unchanged, journey 737/0, data
unchanged; tsc exit 0, whole-ESLint 112 identical to Inc94;
production build NOT completed (5 OOM kills under parallel memory
pressure, compile+TS finished, config restored byte-exact),
served/leak/gate/prerender probes NOT run — owed on memory-free
retry. Browser/device/screen-reader NOT TESTED; Slappy2 acceptance
owed Inc11–95."

## 5. Filed, not cured

Kids img without decoding (6, Kids fence), absent-page fragment links
+ `/profile#ask-the-desk` (Inc94 §5), Kids decorative SVGs (8),
ERG-drill breadcrumb pair (ERG fence), WellbeingW4Draft row + success
legacy tab rows (correctly unchanged, Inc53), Kids Corner generic-div
aria-labels (5) + breadcrumb separators (61 bare) + grid
required-children + Kids selected/correct state, arrow glyphs (648,
design call), ErgWalk right/wrong closer (ERG fence), kids-consent
email inputMode (1 site, Kids fence), site-map 48, lint remainder 21
(app+components; 112 at `eslint .` grain), red-token conflict
(#B3271E vs #C1272D), brand-image 404s, img width/height missing on
24 (intrinsic heights not measurable in isolated copy — brand files
absent; not guessed), contrast: unchanged, Eric/design/product
scope. Kids Corner move/root, F2/F3, seating/bank-of-record, pricing,
R-02, plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
