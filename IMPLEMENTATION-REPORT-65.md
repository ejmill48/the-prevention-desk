# Implementation Report 65 — WordGames letter input explicit type (1 site)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `dda691b`
(Increment 64) verified first-hand before any edit; tree clean apart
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

Inc64 filed: WordGames typeless letter input (1). Census
(`inc65-logs/census-before.txt`, baseline HEAD bytes): **1 typeless
input estate-wide** — the crossword cell input in
`webapp/components/WordGames.tsx:77`, maxLength 1, aria-label
"Row r, column c", handler upper-cases and strips to A-Z. It was the
sole survivor of the Inc55 typeless-input cure, filed untouched then.

## 2. Cure — semantics only, visible copy unchanged

The cell input gains `type="text"`, `autoCapitalize="characters"`,
`autoComplete="off"`, `spellCheck={false}` — matching its existing
single-letter A-Z handler. No handler, validation, copy, styling, or
scoring behavior changed.

Census after (`inc65-logs/census-after.txt`): **typeless inputs
estate-wide 1 → 0**. The Inc55 journey pin
J-media-input-types.3, which asserted the WordGames input filed
untouched, is superseded in place to assert 0 typeless estate-wide
(strengthened, not weakened).

## 3. Verification (logs in `inc65-logs/`)

| Check | Result |
|---|---|
| Production build | exit 0, 558 pages, BOUNDARIES HOLD |
| Journey battery | **588/0** (+5 J-wordgames-input census pins; none weakened) |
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
| check-site-map | 48 problems, log identical to Inc64 (exit 1 by design) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new**, problem keys identical to Inc64 |

- Leak/gate probes ran from untracked copies in `inc65-logs/`
  differing from the Inc64 alternate-port copies only in port
  literals (3150–3153), avoiding parallel-lane servers; tracked
  scripts untouched.
- ESLint whole-tree run OOM-killed (exit 137, no output); re-run in
  three chunks (app/components/lib) with a capped heap — combined
  21 (17E/4W), keys identical to Inc64.
- **No content bytes changed**: 235 files under `webapp/data/`,
  manifest SHA `9943d190…a32426d` identical before/after.
- **Browser/real-device/screen-reader NOT TESTED** (source, build,
  HTTP evidence only). Slappy2 acceptance still owed Inc11–65.

Files changed (WordGames + journey harness + this report).
`inc65-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc65 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes Dec 24 18:45 PST): WordGames crossword letter input
explicit type=text, typeless inputs estate 1→0, journey 588/0,
lint 21 zero-new, build 558 pages, data pin unchanged; leak
NO LEAKS + gate ALL POSTURES on alternate ports 3150–3153.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–65."

## 5. Filed, not cured

Kids Corner generic-div aria-labels (5) + breadcrumb separators
(61 bare) + grid required-children + Kids selected/correct state,
breadcrumb ol/li, arrow glyphs, form error association,
text-changing disclosure toggles, success legacy tab rows +
WellbeingW4Draft row, non-table scroll wrappers, right/wrong closer
+ placed chips, SizeUp visited chip, resume free-text expiry/end +
legacy month values, Years-known, credential inputMode,
City-State/signature/prior-names/reviewer-name purpose tokens,
Phone-or-email fields, dynamic-route titles, heading-order skips
(13), site-map 48, lint remainder 21, red-token conflict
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
