# Implementation Report 150 — Iframe sandbox design pass

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `637dbc3`
(Increment 149, journey 1010/0) verified first-hand before any edit.
Class from Inc149 §5 filed remainder ("iframe sandbox tokens filed
(scripted same-origin players, needs design pass); autoplay-without-
muted and div onClick verified-stale classes carried as filed"),
verified first-hand before curing. Local-only; no push/merge/deploy.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids Corner entangled
filed not executed, seating/bank-of-record untouched.

## 1. Audit — verified first

Four iframes estate-wide (app/components tsx), none sandboxed. Framed
documents censused first-hand for the capabilities sandbox tokens gate
(script, localStorage/sessionStorage, form, window.open/_blank,
alert/confirm, download, top/parent navigation, postMessage, fetch):

| Frame | Script | Storage | Form | Popups/modals/nav |
|---|---|---|---|---|
| Lesson player (`canonical-bodies/*__player.html`, 1 servable body) | yes | localStorage progress | no | none |
| Cedar Hall demo | yes | none | 1, submit `preventDefault` | none |
| Panel Evidence Lab Frame 10 | no | none | no (no link/button/input) | none |
| Session 20 engines (FI1 academy) | yes | localStorage | no | none |

Verified-stale classes re-checked, no cure owed: both `autoPlay`
videos (HeroFilm, SignInFilmPopup) render only after a visitor click
sets `playing` — click-to-play, never autoplay on load; the sole
div `onClick` (FlashcardsPlayer card) is a pointer shortcut with a
real "Flip card" button as the keyboard/AT path (Inc18 comment).

## 2. Cure — least-privilege sandbox per frame

Attribute-only, 4 sites across 4 files, no copy/logic change:

- Lesson player: `sandbox="allow-scripts allow-same-origin"` —
  localStorage progress requires same-origin; top navigation,
  popups, modals, downloads and forms stay blocked.
- Engines: `sandbox="allow-scripts allow-same-origin"` — same
  localStorage requirement, same blocked remainder.
- Cedar Hall: `sandbox="allow-scripts allow-forms"` — scripted demo
  with one preventDefault form and no storage, so it runs in an
  opaque origin (stronger isolation); rest blocked.
- Panel Evidence Lab: `sandbox=""` — static frame, everything
  blocked.

Honest limit: `allow-scripts` + `allow-same-origin` together let a
framed document remove its own sandbox, so for the two storage
frames this guards against accidental top-nav/popup/modal/download
behavior by first-party bodies, not against hostile first-party
code. Cedar Hall and Panel frames get true opaque-origin isolation.

Journey pins J-iframe-sandbox (+5, none weakened): per-frame token
assertions plus estate census 4/4 sandboxed, Kids/ERG unedited.

## 3. Verification (logs in `inc150-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1015/0** (+5 J-iframe-sandbox; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc149 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0** clean |
| ESLint whole-estate | **112 problems**, same count as Inc149 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only) — in
particular framed-player behavior under sandbox (localStorage
progress, Cedar form submit) is source-reasoned, not browser-proven.
Slappy2 acceptance owed Inc11–150.

Files changed (4 page files + journey harness + this report).
`inc150-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc150 landed locally (isolated tree, no push/merge/deploy):
iframe sandbox design pass — 4/4 frames least-privilege (lesson
player + engines allow-scripts allow-same-origin for localStorage,
Cedar Hall allow-scripts allow-forms opaque origin, Panel empty
sandbox static); autoplay/div-onClick re-verified stale, no cure
owed; journey 1015/0, data unchanged; tsc 0, changed ESLint exit 0,
whole ESLint 112 same as Inc149, build 558/558 config restored,
smoke 19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121
occupied retry owed. Browser/device/screen-reader NOT TESTED;
Slappy2 owed Inc11–150."

## 5. Filed, not cured

Iframe sandbox class closed at source grain; browser proof of framed
behavior under sandbox owed with the real-browser pass. Autoplay and
div-onClick classes closed verified-stale. Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
