# Implementation Report 74 — Gate-face social chips announce new tab (1 template, 6 chips)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `6d061b3`
(Increment 73, journey 628/0) verified first-hand before any edit;
tree clean apart from preserved untracked items. Parallel-claim
check: no `IMPLEMENTATION-REPORT-74.md` in Drive/Catalog, no Inc74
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

Inc51 cured `target="_blank"` announcement estate-wide, but its
census walked only `app/` + `components/` `.tsx`. The gate face
template in `lib/gate-page.ts` renders the six SOCIAL_LINKS chips
with `target="_blank"` and an aria-label naming only the network —
silent on the new tab, unlike the identical SocialFollow chips.
Census (`inc74-logs/census-before.txt`, baseline HEAD bytes):
**15 target=_blank anchors estate-wide (app+components+lib),
14 announced, 1 silent template (6 rendered chips)**.

## 2. Cure — aria-label only, visible copy unchanged

Gate chip aria-label gains ` (opens in new tab)`, matching the
SocialFollow pattern of record verbatim. Href, rel
noopener/noreferrer, icon, visible name span unchanged. Journey
J-blank-links census extended to `lib/` `.ts` templates and pins
updated 14 → 15 at same strength, so the blind spot cannot recur.

Census after (`inc74-logs/census-after.txt`): **silent blank-link
templates 1 → 0; 15/15 announce**.

## 3. Verification (logs in `inc74-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **633/0** (+5 J-gate-blank census pins; none weakened) |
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
| check-site-map | 48 problems, log identical to Inc73 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 — zero new**, problem keys identical to Inc73 |

- Build ran single-worker (`experimental.cpus: 1` applied
  temporarily and restored byte-exact, tracked config unchanged).
- Served/leak/gate/prerender probes ran from untracked copies in
  `inc74-logs/` differing from tracked scripts only in port
  literals (3192–3198) and WEBAPP path; tracked scripts untouched.
- ESLint run in three chunks (app/components/lib) with capped heap.
- **No content bytes changed**: `git diff`/`status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–74.

Files changed (`lib/gate-page.ts` + journey harness + this
report). `inc74-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc74 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): gate-face social chips announce new tab, silent
blank-link templates 1→0 (15/15 estate-wide incl. lib), journey
633/0, lint 21 zero-new, build 558 pages, data unchanged; leak NO
LEAKS + gate ALL POSTURES on alternate ports 3192–3198.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–74."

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
