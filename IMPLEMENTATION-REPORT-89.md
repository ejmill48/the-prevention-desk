# Implementation Report 89 — Residence/reference/combined-city purpose tokens (11 sites)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `8b52ea4`
(Increment 88, journey 702/0) verified first-hand before any edit.
Parallel-claim check: no `IMPLEMENTATION-REPORT-89.md` in Drive/Catalog
(exact-name search, 0 results), no Inc89 commit in tree — no collision.
Authorization: Eric Row 21 yes, Inc60+ scope.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons /
0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, FO1 70 governs / 165 candidate only, Kids Corner entangled
filed not executed, F2/F3 untouched, seating/bank-of-record untouched.

## 1. Audit — reproduced first

Filed class since Inc72: resume combined City-State + residence/
reference purpose tokens. Re-census at baseline
(`inc89-logs/census-before.txt`): **11 fields** whose correct value is
not the member's own current identity/contact data carried no
`autoComplete` token, so a browser could offer/fill the member's own
saved name, phone, email, or current address into them: resume
combined "City, State" (1 — no single standard token fits a combined
field), background-packet residence Address/City/State (3, historical
addresses), background-packet reference Name/Phone/Email (3, another
person), practice-application reference Name/Phone-or-email (2), and
run-room reference Name/Phone-or-email (2).

## 2. Cure — autoComplete="off" on the 11 filed sites

Each filed site gains `autoComplete: "off"` through the existing
helper opts (the Inc72 other/prior-names pattern). The member's own
identity/contact tokens (name/email/tel/address-level2/address-level1/
bday, signatures) are unchanged. No copy, label, handler, stored
value, or behavior changed. Journey J-purpose-tokens pins added (+5);
the Inc72-era J-input-purpose.2/.3 pins updated at the same strength
to the new off-token state (none weakened).

Census after (`inc89-logs/census-after.txt`): **filed purpose-token
sites without autoComplete="off" 11 → 0**.

## 3. Verification (logs in `inc89-logs/`)

| Check | Result |
|---|---|
| Journey battery | **707/0** (+5 J-purpose-tokens; J-input-purpose.2/.3 updated same strength) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc88 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped; first 384 MB attempt OOM-aborted, retry at 1024 MB passed) |
| ESLint changed files | exit 0; 2 pre-existing warnings in run-room-client (lines 161/173, untouched), 0 new |
| ESLint whole-estate | **completed**: 112 problems (17E/95W), identical count to Inc88 |
| Production build | **exit 0**, BOUNDARIES HOLD, 558/558 pages |
| Served smoke | **19/0** |
| Delivery leak probe | **NO LEAKS FOUND** (alt port 3288; default port held by parallel lane) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** (alt ports 3289–3291) |
| Prerender-warning probe | **17/0** |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, harness,
  build, and HTTP-level served evidence only; actual browser autofill
  behavior NOT TESTED). Slappy2 acceptance still owed Inc11–89.

Files changed (4 profile helpers + journey harness + this report).
`inc89-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc89 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): residence/reference/combined-city purpose tokens —
11 fields now autoComplete=off so browsers don't fill the member's
own data into historical/other-person fields, filed sites 11→0,
journey 707/0, data unchanged; build exit 0 (558 pages),
whole-ESLint 112 identical, served 19/0, leak NO LEAKS, gate ALL
POSTURES, prerender 17/0. Browser/device/screen-reader NOT TESTED;
Slappy2 acceptance owed Inc11–89."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
arrow glyphs (648, design call), success legacy tab rows +
WellbeingW4Draft row, ErgWalk right/wrong closer (ERG fence),
kids-consent email inputMode (1 site, Kids fence), site-map 48,
lint remainder 21 (app+components; 112 at `eslint .` grain),
red-token conflict (#B3271E vs #C1272D), brand-image 404s,
contrast: unchanged, Eric/design/product scope.
Kids Corner move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
