# Implementation Report 92 — Decorative SVG focus semantics (24 sites)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `63cb2f6`
(Increment 91, journey 717/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-92.md` in Drive/Catalog
(exact-name search, 0 results), no Inc92 commit in tree — no collision.
Authorization: Eric Row 21 scope (next filed class, isolated local-only).
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

The filed remainder (arrow glyphs, success legacy tabs, red-token,
brand 404s, site-map 48, lint 21) is design/Eric/Kids-gated, so the
next class was censused fresh from source. Decorative inline SVGs
that are `aria-hidden` can still take keyboard focus in some browsers
unless `focusable="false"` is set — a hidden element entering the tab
order. Census at baseline (`inc92-logs/census-before.txt`): **24
decorative non-Kids SVGs without `focusable="false"`** across 9 files
(22 already `aria-hidden`, plus 2 homepage glyphs hidden only by an
`aria-hidden` parent span). One prior site (SocialFollow) already
carried both attributes. Informative `role="img"` SVGs (19) and Kids
decorative SVGs (8) excluded and untouched.

## 2. Cure — aria-hidden + focusable="false" on the 24 sites

Each of the 24 decorative SVGs now carries `focusable="false"`; the
2 parent-hidden homepage glyphs also gain their own
`aria-hidden="true"`. No copy, style, class, handler, stored value,
or visual presentation changed. Journey J-decorative-svg pins added
(+5, none weakened), including pins that informative and Kids SVGs
stay untouched.

Census after (`inc92-logs/census-after.txt`): **decorative non-Kids
SVGs without focusable="false" 24 → 0**. Decorative-SVG class is now
exhausted at source grain outside the Kids fence.

## 3. Verification (logs in `inc92-logs/`)

| Check | Result |
|---|---|
| Journey battery | **722/0** (+5 J-decorative-svg; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc91 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 1024 MB) |
| ESLint changed files | exit 0, 0 problems |
| ESLint whole-estate | **completed**: 112 problems (17E/95W), identical to Inc91 |
| Production build | **exit 0**, BOUNDARIES HOLD, 558/558 pages |
| Served smoke | **19/0** (alt port 3587) |
| Delivery leak probe | **NO LEAKS FOUND** (alt port 3588) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** (alt ports 3589–3591) |
| Prerender-warning probe | **17/0** (alt ports 3592–3593) |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  build, and HTTP-level served evidence only; decorative-SVG tab
  order NOT TESTED in a real browser). Slappy2 acceptance still owed
  Inc11–92.

Files changed (9 pages/components + journey harness + this report).
`inc92-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc92 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): decorative SVG focus semantics — 24 decorative
non-Kids SVGs now carry aria-hidden + focusable=false so hidden
glyphs cannot enter the tab order, filed sites 24→0, journey 722/0,
data unchanged; build exit 0 (558 pages), whole-ESLint 112 identical,
served 19/0, leak NO LEAKS, gate ALL POSTURES, prerender 17/0.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–92."

## 5. Filed, not cured

Kids decorative SVGs (8, Kids fence), ERG-drill breadcrumb pair (ERG
fence), WellbeingW4Draft row + success legacy tab rows, Kids Corner
generic-div aria-labels (5) + breadcrumb separators (61 bare) + grid
required-children + Kids selected/correct state, arrow glyphs (648,
design call), ErgWalk right/wrong closer (ERG fence), kids-consent
email inputMode (1 site, Kids fence), site-map 48, lint remainder 21
(app+components; 112 at `eslint .` grain), red-token conflict
(#B3271E vs #C1272D), brand-image 404s, contrast: unchanged,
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
