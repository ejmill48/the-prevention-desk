# Implementation Report 69 — Phone inputMode tel (5 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `ac31908`
(Increment 68) verified first-hand before any edit; tree clean apart
from preserved untracked items. Authorization: Eric Row 21 yes
Dec 24, 2026 18:45 PST, verbatim "Row 21: Yes — Inc60 runs in the
isolated tree." (relayed Slappy), Inc61+ scope. Local commit only —
no push, no merge, no deploy, no spend, no deletions, no permission
changes. Row 2 acceptance packages lane separate, not collided with.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, original-pool gate closed, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Inc68 filed: Phone-or-email fields. Census
(`inc69-logs/census-before.txt`, baseline HEAD bytes): **5 phone
inputs estate-wide, all opts-based `type: "tel"`, 0 with
`inputMode: "tel"`** — background-packet identity phone,
background-packet reference phone, run-room phone,
practice-application phone, resume phone. The four field helpers'
`inputMode` unions admitted only `"numeric" | "decimal"`.

Adjacent finding, filed not cured: 5 opts-based email inputs
(background-packet identity + reference, run-room,
practice-application, resume) likewise carry no email inputMode —
outside the Inc67/68 literal `type="email"` censuses. Next class.

## 2. Cure — semantics only, visible copy unchanged

Each phone input gains `inputMode: "tel"` so mobile keyboards
present the telephone layout; each helper's `inputMode` union gains
`"tel"`. Existing `autoComplete` values unchanged — identity phones
keep `autoComplete: "tel"`, the reference phone keeps none (it is
another person's number, not the user's). No handler, validation,
copy, styling, or behavior changed. One journey pin
(J-input-purpose.3) updated to the cured exact strings at the same
assertion strength.

Census after (`inc69-logs/census-after.txt`): **phone inputs
without inputMode tel 5 → 0**.

## 3. Verification (logs in `inc69-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **608/0** (+5 J-tel-inputmode census pins; none weakened) |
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
| check-site-map | 48 problems, log identical to Inc68 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new**, problem keys identical to Inc68 |

- Build and harnesses ran with capped heap
  (`--max-old-space-size=1536`) under parallel-lane memory pressure.
- Leak/gate probes ran from untracked copies in `inc69-logs/`
  differing from the Inc68 alternate-port copies only in port
  literals (3166–3169), avoiding parallel-lane servers; tracked
  scripts untouched.
- ESLint run in three chunks (app/components/lib) with a capped
  heap — combined 21 (17E/4W), keys identical to Inc68.
- **No content bytes changed**: 235 files under `webapp/data/`,
  manifest SHA `9943d190…a32426d` identical before/after.
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–69.

Files changed (4 profile files + journey harness + this report).
`inc69-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc69 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes Dec 24 18:45 PST): phone inputs gain inputMode=tel
at 5 sites, phone without inputMode 5→0, journey 608/0, lint 21
zero-new, build 558 pages, data pin unchanged; leak NO LEAKS +
gate ALL POSTURES on alternate ports 3166–3169.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–69."

## 5. Filed, not cured

Opts-based email inputMode (5 sites: background-packet identity +
reference, run-room, practice-application, resume),
Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
breadcrumb ol/li, arrow glyphs, text-changing disclosure toggles,
success legacy tab rows + WellbeingW4Draft row, non-table scroll
wrappers, right/wrong closer + placed chips, SizeUp visited chip,
resume free-text expiry/end + legacy month values, Years-known,
kids-consent email inputMode (1 site, Kids fence),
City-State/signature/prior-names/reviewer-name purpose tokens,
dynamic-route titles,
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
