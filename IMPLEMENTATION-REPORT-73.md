# Implementation Report 73 — Filed dynamic-route titles (4 routes)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `550c002`
(Increment 72, journey 623/0) verified first-hand before any edit;
tree clean apart from preserved untracked items. Parallel-claim
check: no `IMPLEMENTATION-REPORT-73.md` in Drive/Catalog, no Inc73
commit/branch in tree — no collision. Authorization: Eric Row 21 yes
Dec 24, 2026 18:45 PST, Inc61+ scope. Local commit only — no push,
no merge, no deploy, no spend, no deletions, no permission changes.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Inc46 filed, carried through Inc72: dynamic-route titles inherited
on `/field-mode/[state]`, `/inspection/[scenario]`,
`/practice/[cert]/cite`, `/practice/[cert]/sim` — robots-only
metadata, so every jurisdiction/scenario/cert face announced the
generic site title. Census (`inc73-logs/census-before.txt`, baseline
HEAD bytes): **4/4 filed routes robots-only, 0 generateMetadata**.
Estate check: the only other robots-only page is `__desk-404`,
correctly generic, not in class.

## 2. Cure — metadata only, visible copy unchanged

Each route gains `generateMetadata` returning a title derived from
names the page already renders (registry state + stateTitle;
scenario title; cert productName + Code-Lookup Timed Run / Timed
Run) with the existing noindex robots preserved verbatim. Invalid
params fall back to the generic section title — no unregistered
jurisdiction, unknown scenario, or invalid cert is named, matching
each page's notFound posture. No handler, copy, styling, gating, or
behavior changed.

Census after (`inc73-logs/census-after.txt`): **filed robots-only
dynamic routes 4 → 0**.

## 3. Verification (logs in `inc73-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **628/0** (+5 J-dynamic-titles census pins; none weakened) |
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
| check-site-map | 48 problems, log identical to Inc72 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 — zero new**, problem keys identical to Inc72 |

- Build ran single-worker (`experimental.cpus: 1` applied
  temporarily and restored byte-exact, tracked config unchanged)
  under parallel-lane memory pressure.
- Served/leak/gate probes ran from untracked copies in
  `inc73-logs/` differing from tracked scripts only in port
  literals (3182–3186) and WEBAPP path; tracked scripts untouched.
- ESLint run in three chunks (app/components/lib) with capped heap.
- **No content bytes changed**: `git diff`/`status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–73.

Files changed (4 dynamic-route pages + journey harness + this
report). `inc73-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc73 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): dynamic-route titles on field-mode/inspection/
cite/sim, filed robots-only routes 4→0, noindex preserved, journey
628/0, lint 21 zero-new, build 558 pages, data unchanged; leak NO
LEAKS + gate ALL POSTURES on alternate ports 3182–3186.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–73."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
breadcrumb ol/li, arrow glyphs, success legacy tab rows +
WellbeingW4Draft row, non-table scroll wrappers, right/wrong
closer + placed chips, SizeUp visited chip, resume free-text
expiry/end + legacy month values, resume combined City-State +
residence/reference purpose tokens, kids-consent email
inputMode (1 site, Kids fence), heading-order skips (13),
site-map 48, lint remainder 21, red-token conflict (#B3271E vs
#C1272D), brand-image 404s, contrast: unchanged, Eric/design/
product scope. Kids Corner move/root, F2/F3, seating/
bank-of-record, pricing, R-02, plate E1–E9: policy/Eric-gated,
not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
