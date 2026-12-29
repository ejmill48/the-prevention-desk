# Implementation Report 96 — embedded-media loading/playback hints cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `0b40803`
(Increment 95, journey 737/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-96.md` in Drive/Catalog
(exact-name search, 0 results), no Inc96 commit in tree — no collision.
Authorization: Eric Row 21 yes, Inc60+ filed-class scope. The Inc95 §5
filed remainder is design/Eric/Kids/ERG-gated, so the next class was
censused fresh from source, as Inc92/94/95 did. Local commit only — no
push, no merge, no deploy, no spend, no deletions, no permission
changes. Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED,
SME 0/152 tree grain (416 objectives / 12 lessons / 0 tree bodies —
three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — censused first

Static census (`inc96-logs/census-before.txt`) of embedded media across
`app/`+`components/` `.tsx`:

- **iframe 4 total, 1 with `loading=`** (the lesson player, Inc19
  pattern: heavy self-contained body below the header, defer until it
  nears the viewport); **3 without** — cedar-hall demo,
  panel-evidence-lab frame, engines FI1 academy page. Each embeds a
  heavy self-contained HTML body below its page header and loaded
  eagerly on arrival.
- **audio 2 total, 0 with `preload=`** — InterviewHistory (member
  recording served from `/api/member/recordings/…`) and
  OralBoardRecorder hear-first playback (blob URL). Without
  `preload="metadata"` the browser may fetch the whole recording
  before the learner presses play.
- **video 3 total, 2 with `playsInline`** (HeroFilm, SignInFilmPopup —
  the estate pattern); **1 without** — FlowMediaPlayer, which iOS
  Safari would force into fullscreen playback instead of playing in
  the page.

Adjacent classes checked and already clean: iframe `title` 4/4,
audio/video `aria-label` 5/5 (J-media-input-types), img `alt` 42/42
and non-Kids `decoding` (Inc95), `target="_blank"` rel + announcement
14/14 (Inc95).

## 2. Cure — hints on the 6 sites

- cedar-hall, panel-evidence-lab, engines iframes gain
  `loading="lazy"` (Inc19 lesson-player pattern). Same src/title/style
  bytes — loading hint only.
- InterviewHistory and OralBoardRecorder audio gain
  `preload="metadata"`: duration/metadata load up front, the recording
  itself only on play.
- FlowMediaPlayer video gains `playsInline` (HeroFilm pattern), so it
  plays in-page on iOS instead of forcing fullscreen.
- No src, title, label, style, handler, or copy bytes changed.
- Journey pins J-media-hints (+5, none weakened); the older
  J-media-input-types.2 exact-string pin updated to the new exact
  OralBoardRecorder audio tag (same exactness, not weakened).

Census after (`inc96-logs/census-after.txt`): **iframe without
loading 3 → 0 (4/4 lazy); audio without preload 2 → 0 (2/2 metadata);
video without playsInline 1 → 0 (3/3 inline).**

## 3. Verification (logs in `inc96-logs/`)

| Check | Result |
|---|---|
| Journey battery | **742/0** (+5 J-media-hints; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc95 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0** (6 touched source files) |
| ESLint whole-estate | **completed**: 112 problems (17E/95W), log identical to Inc95 |
| Production build (owed Inc95 retry) | **NOT completed** — 2 attempts OOM-killed in the TypeScript phase under parallel memory pressure (single-worker temporary config `cpus: 1`, heap 768 MB then 1024 MB; compile finished both attempts, BOUNDARIES HOLD both; `next.config.ts` restored byte-exact SHA `e8b6ad3a…` after every attempt, git clean) |
| Served smoke / leak / gate / prerender probes | **NOT run** — no completed build to serve; not run against a stale/partial `.next`; still owed on a memory-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  and compile-level evidence only; iOS playsInline behavior not
  device-verified). Build completion + served probes owed on a
  memory-free retry. Slappy2 acceptance still owed Inc11–96.

Files changed (6 source files + journey harness + this report).
`inc96-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc96 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): embedded-media hints cured — 3 iframes gain
loading=lazy (4/4), 2 audios gain preload=metadata (2/2),
FlowMediaPlayer video gains playsInline (3/3), journey 742/0, data
unchanged; tsc exit 0, changed-file ESLint exit 0, whole-ESLint 112
identical to Inc95; production build NOT completed (2 OOM kills in
TypeScript phase on the owed Inc95 retry, compile finished,
BOUNDARIES HOLD, config restored byte-exact), served/leak/gate/
prerender probes NOT run — owed on memory-free retry.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–96."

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
absent; not guessed), hero/popup video autoplay-without-muted
(behavior/design call, not changed), contrast: unchanged,
Eric/design/product scope. Kids Corner move/root, F2/F3,
seating/bank-of-record, pricing, R-02, plate E1–E9: policy/Eric-gated,
not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
