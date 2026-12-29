# Implementation Report 68 — Capture email inputMode (4 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `93da833`
(Increment 67) verified first-hand before any edit; tree clean apart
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

Inc67 filed: non-credential email inputMode (5 capture sites).
Census (`inc68-logs/census-before.txt`, baseline HEAD bytes):
**5 non-credential email inputs without `inputMode="email"`** —
gift recipient, roster student, sprint waitlist, tab-map capture,
and kids-consent. Scoped cure: the 4 non-Kids capture sites; the
kids-consent site stays held under the Kids Corner fence (entangled,
filed not executed), so it is not touched in this increment.

## 2. Cure — semantics only, visible copy unchanged

Each of the 4 capture email inputs gains `inputMode="email"`,
`autoCapitalize="none"`, and `spellCheck={false}`, matching the
Inc67 credential treatment, so mobile keyboards present the email
layout and addresses are not autocapitalised or spell-checked.
Existing `autoComplete` values (off on gift/roster, email on
waitlist/tab-map) unchanged. No handler, validation, copy, styling,
or behavior changed.

Census after (`inc68-logs/census-after.txt`): **non-credential
capture email inputs without inputMode 4 → 0** (kids-consent held,
still without, filed).

## 3. Verification (logs in `inc68-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **603/0** (+5 J-capture-inputmode census pins; none weakened) |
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
| check-site-map | 48 problems, log identical to Inc67 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new**, problem keys identical to Inc67 |

- Build and harnesses ran with capped heap
  (`--max-old-space-size=1536`) under parallel-lane memory pressure.
- Leak/gate probes ran from untracked copies in `inc68-logs/`
  differing from the Inc67 alternate-port copies only in port
  literals (3162–3165), avoiding parallel-lane servers; tracked
  scripts untouched.
- ESLint run in three chunks (app/components/lib) with a capped
  heap — combined 21 (17E/4W), keys identical to Inc67.
- **No content bytes changed**: 235 files under `webapp/data/`,
  manifest SHA `9943d190…a32426d` identical before/after.
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–68.

Files changed (4 capture files + journey harness + this report).
`inc68-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc68 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes Dec 24 18:45 PST): non-credential capture email
inputs gain inputMode=email + autoCapitalize=none + spellCheck off
at 4 sites (kids-consent held under Kids fence), capture email
without inputMode 4→0, journey 603/0, lint 21 zero-new, build 558
pages, data pin unchanged; leak NO LEAKS + gate ALL POSTURES on
alternate ports 3162–3165. Browser/device/screen-reader NOT TESTED;
Slappy2 acceptance owed Inc11–68."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
breadcrumb ol/li, arrow glyphs, text-changing disclosure toggles,
success legacy tab rows + WellbeingW4Draft row, non-table scroll
wrappers, right/wrong closer + placed chips, SizeUp visited chip,
resume free-text expiry/end + legacy month values, Years-known,
kids-consent email inputMode (1 site, Kids fence),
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
