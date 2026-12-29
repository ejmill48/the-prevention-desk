# Implementation Report 62 — DataExport aria-disabled span cured (1 site)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `0ba72a5`
(Increment 61) verified first-hand before any edit; tree clean apart
from preserved untracked items. Authorization: Eric Row 21 yes
Dec 24, 2026 18:45 PST, verbatim "Row 21: Yes — Inc60 runs in the
isolated tree." (relayed Slappy), Inc61+ scope. Local commit only —
no push, no merge, no deploy, no spend, no deletions, no permission
changes. Distinct Row 2 acceptance packages excluded, not built.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, original-pool gate closed, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Inc61 filed: DataExport aria-disabled span. Census
(`inc62-logs/census-before.txt`, baseline HEAD bytes):
**aria-disabled estate 1 real site** — DataExport's requested-state
`<span className="gbtn alt" aria-disabled="true">`, a non-interactive
status text ("Export requested … — being prepared" / "Export sent …")
carrying a disabled-widget state it cannot have; the only other hit
is a Kids Corner comment (untouched). The real request control is a
separate `<button>` with native `disabled`.

## 2. Cure — semantics only, visible copy unchanged

- DataExport status span drops `aria-disabled="true"`; class, style
  (opacity 0.75), copy and branching unchanged.
- Request button and its native `disabled={busy || !loaded}` unchanged.

Census after (`inc62-logs/census-after.txt`): **aria-disabled estate
0** (Kids comment only).

## 3. Verification (logs in `inc62-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **573/0** (+5 J-aria-disabled-span census pins; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 |
| Delivery leak probe | **NO LEAKS FOUND** — static scan + served scan 168 responses, quarantined player URL 404 |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** — 16 checks, boots A/B/C |
| check-site-map | 48 problems, problem set identical to Inc61 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new**, problem keys identical to Inc61 |

- **Leak/gate rerun (Inc61 NOT TESTED legs):** canonical ports
  3120/3121 (and gate boots 3122/3123) were still held by
  parallel-lane servers at Inc62 run time, so the probes ran from
  untracked copies in `inc62-logs/` differing from the tracked
  scripts only in port literals (3120→3130; 3121/3122/3123→
  3131/3132/3133) and the WEBAPP relative path — diffs verified
  before running, tracked scripts untouched. Both served legs now
  pass on the Inc62 build; canonical-port rerun remains owed only
  as a formality when those ports free.
- **No content bytes changed**: 235 files under `webapp/data/`,
  manifest SHA `9943d190…a32426d` identical before/after.
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–62;
  Row 2 packages Inc28–59 Eric's distinct yes.

Files changed (1 component + journey harness + this report).
`inc62-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc62 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes Dec 24 18:45 PST): DataExport aria-disabled span
cured, aria-disabled estate 0, journey 573/0, lint 21 zero-new,
build 558 pages, data pin unchanged; leak NO LEAKS + gate ALL
POSTURES on alternate ports 3130–3133 (3120–3123 held). Browser/
device/screen-reader NOT TESTED; Slappy2 acceptance owed Inc11–62;
Row 2 packages still Eric's distinct yes."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + WordGames typeless letter input (1) + grid
required-children + Kids selected/correct state, breadcrumb ol/li,
arrow glyphs, auth id-without-name, form error association,
text-changing disclosure toggles, success legacy tab rows +
WellbeingW4Draft row, search-landmark structure, non-table scroll
wrappers, right/wrong closer + placed chips, SizeUp visited chip,
resume free-text expiry/end + legacy month values, Years-known,
credential inputMode, City-State/signature/prior-names/reviewer-name
purpose tokens, Phone-or-email fields, dynamic-route titles,
heading-order skips (13), site-map 48, lint remainder 21, red-token
conflict (#B3271E vs #C1272D), brand-image 404s, contrast: unchanged,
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
