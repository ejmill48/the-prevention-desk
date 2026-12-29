# Implementation Report 78 — Non-Kids breadcrumbs are ordered lists (60 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `1f54a9b`
(Increment 77, journey 648/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-78.md` in Drive/Catalog
(exact-name search, 0 results), no Inc78 commit in tree — no collision.
Authorization: Eric Row 21 yes (Inc61+ scope), isolated tree, local-only.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Filed class since the Inc58 separator cure: breadcrumb structure.
Census (`inc78-logs/census-before.txt`, baseline HEAD bytes): **60
non-Kids `<nav aria-label="Breadcrumb">` blocks in 56 files, 0 with
list structure, all 60 a `<p>` crumb container** — 168 crumbs total
(2-crumb ×16, 3-crumb ×40, 4-crumb ×4), `aria-current="page"` on
60/60. The audit also found a visible defect the Inc58 census could
not see: `app/profession/wellbeing/resources/page.tsx` carried its
two separators as literal `\u203a` escape text in JSX, rendering the
six characters instead of the › glyph. Kids Corner breadcrumbs
(26 blocks, 61 bare separators) remain under the Kids fence,
untouched.

## 2. Cure — ordered-list semantics, visible copy unchanged

Every non-Kids breadcrumb is now `nav > ol > li` per the ARIA
breadcrumb pattern: each crumb (link or current-page span) is an
`<li>`, the decorative separator stays inside the preceding item
(`<span aria-hidden="true">›</span>{" "}`, byte-identical to the
Inc58 pattern), `aria-current="page"` retained 60/60. The `<ol>`
carries the former `<p>` presentation inline (slate, .9rem, margin
preserved — `"1em 0"`, or 0 at the 5 sites that already set it) plus
list reset (`padding: 0, listStyle: "none"`) and a wrapping flex row
(`columnGap: "0.35em"`) reproducing the inline spacing. The two
literal `\u203a` texts became the decorative glyph. No crumb copy,
href, handler, or visible text changed. Journey J-breadcrumb-list
pins added (+5); the J-crumb-valuetext.1 hidden-separator count
updated 114 → 116 at same strength for the two cured glyphs.

Census after (`inc78-logs/census-after.txt`): **non-Kids breadcrumbs
without ol/li structure 60 → 0 (60/60 ordered lists, 168 li crumbs,
p-container 0, literal `\u203a` 2 → 0)**.

## 3. Verification (logs in `inc78-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **653/0** (+5 J-breadcrumb-list pins; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 |
| Delivery leak probe | **NO LEAKS FOUND** |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** |
| check-site-map | 48 problems, log identical to Inc77 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 — zero new**, problem keys identical to Inc77 |

- Build ran single-worker (`experimental.cpus: 1` applied
  temporarily and restored byte-exact, tracked config unchanged,
  SHA-256 verified both sides).
- Served/leak probes ran from untracked copies in `inc78-logs/`
  differing from tracked scripts only in port literals (3242/3243)
  and the webapp path segment; gate/prerender probes ran tracked
  scripts' copies with only the webapp path segment changed
  (default ports 3121–3123 / 3117–3118). Tracked scripts untouched.
- ESLint run in chunks with capped heap (app, lib, components
  A–M / N–Z / subdirectories; same files covered, keys compared
  whole).
- **No content bytes changed**: `git diff`/`status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–78.

Files changed (56 source files + journey harness + this report).
`inc78-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc78 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): non-Kids breadcrumbs are ordered lists (60/60
nav>ol>li, 168 crumbs, aria-current 60/60; resources literal
\u203a defect cured), filed structure 60→0, journey 653/0, lint 21
zero-new, build 558 pages, data unchanged; leak NO LEAKS + gate
ALL POSTURES. Browser/device/screen-reader NOT TESTED; Slappy2
acceptance owed Inc11–78."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
arrow glyphs, success legacy tab rows + WellbeingW4Draft row,
word-search click-only cells + grid semantics, right/wrong closer +
placed chips, resume free-text expiry/end + legacy month values,
resume combined City-State + residence/reference purpose tokens,
kids-consent email inputMode (1 site, Kids fence), heading-order
skips (13), site-map 48, lint remainder 21, red-token conflict
(#B3271E vs #C1272D), brand-image 404s, contrast: unchanged,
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
