# Implementation Report 100 — new-tab rel normalization cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `6076dad`
(Increment 99, journey 757/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-100.md` in Drive/Catalog
(exact-name search, 0 results), no Inc100 commit in tree — no collision.
Authorization: Eric Row 21 yes, Inc60+ scope; Inc99 §5 filed remainder
is design/Eric/Kids/ERG-gated, so the next class was censused fresh
from source, as Inc92/94/95/96/97/98/99 did. Local commit only — no
push, no merge, no deploy, no spend, no deletions, no permission
changes. Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED,
SME 0/152 tree grain (416 objectives / 12 lessons / 0 tree bodies —
three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — censused first

Static census (`inc100-logs/census-before.txt`) of `target="_blank"`
anchors across `app/`+`components/` `.tsx` and `lib/` `.ts`:

- **15 new-tab anchors total** — only **3 carry the full
  `rel="noopener noreferrer"`** (hazmat test-day PDF link,
  SocialFollow chips, lib/gate-page social template); **11 carry
  `rel="noreferrer"` only** (dump-vs-desk, field-mode ×3, maps,
  AskTheDesk, EditionChecker, FieldModeDrills ×2, InspectionGame ×2)
  and **1 carries `rel="noopener"` only** (CitationLinks cb-chip).
  Modern browsers imply noopener from noreferrer, but the estate's
  own full form is the explicit pair, and the noopener-only chip
  still leaks the referrer — inconsistent, implicit protection is
  the defect.
- Adjacent classes checked: credential email/password autoComplete
  tokens already complete estate-wide (login current-password,
  signup/reset new-password, capture emails email/off by intent);
  button type, th scope, img alt censuses clean; external same-tab
  links need no rel; iframe sandbox/referrerPolicy remains a
  behavior/security call, filed not guessed.

## 2. Cure — full rel on all 12 partial sites

- 11 `rel="noreferrer"` → `rel="noopener noreferrer"` and 1
  `rel="noopener"` → `rel="noopener noreferrer"`, across 8 files.
- No href, target, class, style, label, or copy bytes changed; no
  navigation behavior change (noreferrer already implied noopener;
  the CitationLinks chip additionally stops sending the referrer,
  matching every other new-tab anchor in the estate).
- Journey pins J-blank-rel (+5, none weakened).

Census after (`inc100-logs/census-after.txt`): **partial-rel new-tab
anchors 12 → 0; full-rel 3 → 15 (15/15).**

## 3. Verification (logs in `inc100-logs/`)

| Check | Result |
|---|---|
| Journey battery | **762/0** (+5 J-blank-rel; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc99 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 1 pre-existing problem (FieldModeDrills set-state-in-effect, line 59), none on diff lines |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc99** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — static scan ran, server boot failed EADDRINUSE on fixed port 3120 (other-lane next-server already listening; not killed) — owed on port-free retry |
| Gate posture probe | **NOT completed** — server boot failed on fixed port 3121 (same other-lane occupancy) — owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  build, and HTTP-probe evidence only). Slappy2 acceptance still
  owed Inc11–100.

Files changed (8 source files + journey harness + this report).
`inc100-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc100 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): new-tab rel normalization cured — all 15
target=_blank anchors (app+components+lib) now carry full
rel=noopener noreferrer, partial-rel 12→0 (11 noreferrer-only +
1 noopener-only CitationLinks), journey 762/0, data unchanged;
tsc exit 0, changed-file ESLint 1 pre-existing none on diff lines,
whole-ESLint completed 112 identical to Inc99, production build
exit 0 558/558 (config restored byte-exact), served smoke 19/0,
prerender 17/0; delivery-leak + gate-posture probes NOT completed
(fixed ports 3120/3121 occupied by other-lane servers) — owed on
port-free retry. Browser/device/screen-reader NOT TESTED; Slappy2
acceptance owed Inc11–100."

## 5. Filed, not cured

Delivery-leak + gate-posture probe retry (ports 3120/3121 free),
new-tab announcement copy on the 14 non-SocialFollow anchors
(visible/aria copy call, not guessed), external same-tab link rel
(no rel needed same-tab), autoCorrect on prose/search inputs,
enterKeyHint on non-search inputs (form-flow call), iframe
sandbox/referrerPolicy (behavior/security call), fetchPriority on
eager hero images (LCP call), img loading remainder: Kids 6 (Kids
fence) + InspectionGame/KnotGame/TicScene scene plates and
ProfilePhoto avatar (position-dependent), absent-page fragment
links + `/profile#ask-the-desk` (Inc94 §5), Kids decorative SVGs
(8), ERG-drill breadcrumb pair (ERG fence), WellbeingW4Draft row +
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
