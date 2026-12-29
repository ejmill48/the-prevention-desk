# Implementation Report 72 — Filed opts-field purpose/keyboard semantics (5 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `10e9085`
(Increment 71) verified first-hand before any edit; tree clean apart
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

Inc71 filed: City-State/signature/prior-names/reviewer-name purpose
tokens + Years-known. Census (`inc72-logs/census-before.txt`,
baseline HEAD bytes): **5 filed opts-field sites without their
semantics** — signature fields (run-room, practice-application)
carrying no purpose token (0/2), other/prior-names fields
(background-packet, run-room) carrying no autofill guard (0/2), and
reference Years known carrying no numeric keyboard mode (0/1).
Resume combined City, State and residence/reference rows left as
filed: a combined field takes no single token honestly, and
historical/other-person rows must not autofill the member's own
identity (the Inc70 reference-email posture).

## 2. Cure — semantics only, visible copy unchanged

Signature fields gain `autoComplete: "name"` (the member's own full
legal name is the field's stated purpose); other/prior-names fields
gain `autoComplete: "off"` so browsers never offer the current name
into a prior-names field; Years known gains
`inputMode: "numeric"`, joining the five year fields. No handler,
copy, styling, or behavior changed. Two journey census pins updated
to the cured counts at the same assertion strength
(J-input-purpose.2 name tokens 4 → 6 of 23; J-month-search-numeric.3
numeric fields 5 → 6).

Census after (`inc72-logs/census-after.txt`): **filed opts-field
semantics sites without cure 5 → 0**.

## 3. Verification (logs in `inc72-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **623/0** (+5 J-field-purpose census pins; none weakened) |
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
| check-site-map | 48 problems, log identical to Inc71 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new**, problem keys identical to Inc71 |

- Build ran single-worker (`experimental.cpus: 1` applied
  temporarily and restored byte-exact, tracked config unchanged)
  under parallel-lane memory pressure.
- Leak/gate probes ran from untracked copies in `inc72-logs/`
  differing from the tracked scripts only in port literals
  (3178–3181) and the WEBAPP path, avoiding parallel-lane servers;
  tracked scripts untouched. One leak attempt OOM-killed and one
  gate attempt hit an orphaned probe server under memory pressure;
  both reran clean to the results above.
- ESLint run in three chunks (app/components/lib) with a capped
  heap — combined 21 (17E/4W), keys identical to Inc71.
- **No content bytes changed**: 235 files under `webapp/data/`,
  manifest SHA `9943d190…a32426d` identical before/after.
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–72.

Files changed (3 profile pages + journey harness + this report).
`inc72-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc72 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes Dec 24 18:45 PST): signature purpose tokens,
prior-names autofill guard, Years-known numeric keyboard at 5
sites, filed opts-field sites without cure 5→0, journey 623/0,
lint 21 zero-new, build 558 pages, data pin unchanged; leak NO
LEAKS + gate ALL POSTURES on alternate ports 3178–3181.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–72."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
breadcrumb ol/li, arrow glyphs, success legacy tab rows +
WellbeingW4Draft row, non-table scroll wrappers, right/wrong
closer + placed chips, SizeUp visited chip, resume free-text
expiry/end + legacy month values, resume combined City-State +
residence/reference purpose tokens, kids-consent email
inputMode (1 site, Kids fence),
dynamic-route titles, heading-order skips (13), site-map 48, lint
remainder 21, red-token conflict (#B3271E vs #C1272D), brand-image
404s, contrast: unchanged, Eric/design/product scope. Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02, plate
E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
