# Implementation Report 197 — EMT bank seating (layered, pilots draft-held)

Dec 26, 2026. Isolated tree only. CLOSURE_ACTIVE · DEV_ONLY_UNVERIFIED ·
SME 0/152 isolated · EMT-Basic only, no paramedic lane ·
scoredSimulationEligible:false · practice unscored · $0 · no
deploy/merge/push/pricing/public claim. Talk to Dispatch dark.

## Authority

Eric Dec 26 2026 14:53 PST: "All of them. Do whats recommended" on the
EMT packet (`~/workspace/emt-bank-of-record-dec26/`) D1–D6 recommended
executed. Claim-check: packet present, prep only, no duplicate seating
lane found (sent mail / Slappy / Samsonite chats checked).

- D1 layered: recovered 162 (70Q/10 checks/65 flashcards/17 scenarios,
  unchanged) + standing 150 labeled layer, never merged/summed.
- D2 pilots 134: draft expansion candidate pending Eric's accuracy
  pass — not seated, not in this layer.
- D3 TEI emt-131…150 (`answerIndex:-1`): held from seating;
  multi-select scoring shape unruled.
- D4 escalation: standing pool carries the BLS/ALS escalation core
  (11/150 mention; keyed emt-025/044/086/114); recovered questions
  0/70 — recovered-layer escalation cure owed, named in manifest,
  not authored here. No ALS skill taught as an EMT skill.
- D5 rotating window after recovered: 7/face × 20 faces.
- D6 academy grain; legacy `verified`/`draft` labels suppressed.

Label: `Original bank — layered layer of record (EMT ruling
Dec 26 2026) · academy-level binding`.

## What seated

- New `original-emt.json` 309,255 B
  `4f3c588eaa1ae77622cd5e2a9a96b249f3f749fdb903facecfbf9825cca7cc16`:
  150 envelopes, payloads verbatim vs emt.json (150/150).
- **130 seated + 20 TEI held.** Manifest 19,318 B
  `ac288538fbf29a5581f86de7e788c664c746053591a753cafc91fa351bc7c435`
  (ff2/fi2/fi1 pins unchanged).
- SAMPLE & OPQRST owns EMT-M2-L01 unchanged; search recovered-only;
  remediation labeled.

## Gate authority correction (named, not silent)

Ingestion gate initially REJECTED 129/130 seated EMT items
UNTRUSTED_CITATION: its authority vocabulary lacked the EMT bank's
actual authorities of record. Added `National EMS Education
Standards` and `AHA` to `AUTHORITIES` in
`scripts/ingestion-gate.mjs` with dated comment. Empty citations
(ff2-099) still reject; Inc195 seated package still ACCEPTs.
After correction: EMT seated 130 ACCEPT.

## Verification

Journey J-orig.25–28 + census 1,387 → 1,517; remediation budget
1,600,000 → 1,800,000 B ruled catalog growth. Full battery results
in landing addendum. Browser/device/screen-reader NOT TESTED.

## NOT VERIFIED / holds

Key/clinical/citation correctness NOT VERIFIED (Eric SME). Pilots
await Eric accuracy pass item-by-item. TEI shape unruled.
Escalation cure for recovered layer owed. Dec 24 escalation ruling
primary text Slappy-reported grain. Slappy2 acceptance owed.
Rollback: revert this one commit.

## Landing verification (main isolated tree)

Journey 1,248/0 (worktree + main, build present), build exit 0
558 pages BOUNDARIES HOLD, tsc exit 0, ESLint whole-tree 0/0,
route ALL CHECKS PASSED census 152/152, ingestion gate ACCEPT
seated 130 + gate battery 18/0. Remediation prerender
1,247,464 B, 130 unique emt origpool ids. Leak/gate served legs
blocked ports 3120–3123 (other lanes) across Inc195–197; static
leak scan clean; retry owed when ports free — named, not waived.
