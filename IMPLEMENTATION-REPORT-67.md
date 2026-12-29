# Implementation Report 67 — Credential email inputMode (5 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `78524a3`
(Increment 66) verified first-hand before any edit; tree clean apart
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

Inc66 filed: credential inputMode. Census
(`inc67-logs/census-before.txt`, baseline HEAD bytes): **10 email
inputs estate-wide, 0 with `inputMode="email"`**. Scoped to the
credential class: **5 credential email inputs** — login, forgot-
password, signup email, signup parentEmail, delete-account confirm —
none carried `inputMode`, `autoCapitalize`, or `spellCheck`. The 5
non-credential email-capture inputs (gift, roster, waitlist, tab-map,
kids-consent) are outside this class and untouched.

## 2. Cure — semantics only, visible copy unchanged

Each credential email input gains `inputMode="email"`,
`autoCapitalize="none"`, and `spellCheck={false}`, so mobile
keyboards present the email layout and addresses are not
autocapitalised or spell-checked. Existing `autoComplete` values
(email / off on delete-confirm) unchanged. No handler, validation,
copy, styling, or behavior changed.

Census after (`inc67-logs/census-after.txt`): **credential email
inputs without inputMode 5 → 0**.

## 3. Verification (logs in `inc67-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **598/0** (+5 J-credential-inputmode census pins; none weakened) |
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
| check-site-map | 48 problems, log identical to Inc66 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new**, problem keys identical to Inc66 |

- Build and harnesses ran with capped heap
  (`--max-old-space-size=1536`) under parallel-lane memory pressure.
- Leak/gate probes ran from untracked copies in `inc67-logs/`
  differing from the Inc66 alternate-port copies only in port
  literals (3158–3161), avoiding parallel-lane servers; tracked
  scripts untouched.
- ESLint run in three chunks (app/components/lib) with a capped
  heap — combined 21 (17E/4W), keys identical to Inc66.
- **No content bytes changed**: 235 files under `webapp/data/`,
  manifest SHA `9943d190…a32426d` identical before/after.
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–67.

Files changed (4 credential files + journey harness + this report).
`inc67-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc67 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes Dec 24 18:45 PST): credential email inputs gain
inputMode=email + autoCapitalize=none + spellCheck off at 5 sites,
credential email without inputMode 5→0, journey 598/0, lint 21
zero-new, build 558 pages, data pin unchanged; leak NO LEAKS +
gate ALL POSTURES on alternate ports 3158–3161.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–67."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
breadcrumb ol/li, arrow glyphs, text-changing disclosure toggles,
success legacy tab rows + WellbeingW4Draft row, non-table scroll
wrappers, right/wrong closer + placed chips, SizeUp visited chip,
resume free-text expiry/end + legacy month values, Years-known,
non-credential email inputMode (5 capture sites),
City-State/signature/prior-names/reviewer-name purpose tokens,
Phone-or-email fields, dynamic-route titles,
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
