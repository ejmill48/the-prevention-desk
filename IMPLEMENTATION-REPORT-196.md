# Implementation Report 196 — FI-I bank seating (layered both)

Dec 26, 2026. Isolated tree only. CLOSURE_ACTIVE · DEV_ONLY_UNVERIFIED ·
SME 0/152 isolated · scoredSimulationEligible:false · practice unscored ·
$0 · no deploy/merge/push/pricing/public claim. Talk to Dispatch dark.

## Authority

Eric Dec 26 2026 14:53 PST: "All of them. Do whats recommended" on the
FI-I packet (`~/workspace/fi1-bank-of-record-dec26/`, Catalog report
`1wTf4JWcacy6YbGE9AJfsjfMtihD67xZu`) D1–D7 recommended executed:

- D1 layered both: recovered 169 (72Q/10 checks/65 flashcards/
  14 scenarios/8 exercises, unchanged) + legacy 180 labeled layer,
  never merged/summed.
- D2 dual-year purchase form kept: 2021 standing carriers seat;
  2024 variant (139) is edition copy in alsoIn, not a replacement.
  No caller passes a year; nothing serves differently by purchase.
- D3 dropped-41 (fi1-140…164 + 16 draft-named): 2021-form only;
  no 2024 counterparts built.
- D4 draft-named 16: held from seating pending rename+grade.
- D5 IBC companion 14 option divergences: embedded-in-fi1 wording
  governs (carrier); companion copies in alsoIn. IBC 44 counted
  inside the 180, never added.
- D6 rotating window after recovered (Inc14 form): 10/face × 16.
- D7 academy grain; legacy reviewStatus suppressed, never SME.

Row 3 did not rule FI-I; this seats under its own Dec 26 ruling and
wears the FI-I label, not the Row 3 label:
`Original bank — layered layer of record (FI-I ruling Dec 26 2026)
· academy-level binding`.

## What seated

- New `original-fi1.json` 335,838 B
  `d5749979cdc0479eec23233698e4dfc3f53aeab586d681c90c1c53f9cef43ace`:
  180 envelopes from 363 gross (180 standing + 139 variant + 44
  companion), 183 alsoIn copies, 4 stem-variant copies flagged.
  Payloads verbatim vs fi1.json carriers (180/180).
- **160 seated + 20 held**: 16 draft-named + fi1-009 / fi1-056 /
  fi1-057 / fi1-151 citation items PLI-held exactly as packet flags
  (cures UNVERIFIED / fenced / reconstructed-not-received).
  Envelopes retained in custody; held items never edited.
- Manifest 12,943 B
  `0e768a0ee3bb991f031a1910b671010349276f77d2fd9e3cb119de0da457ed0b`
  (ff2/fi2 pins unchanged from Inc195).
- Search stays recovered-only; remediation carries layer label.

## Changes

Builder gains the fi1 track (sources fi1 → fi1-2024 → ibc-fi1);
label gains per-track ruling attribution; journey J-orig.21–24 +
census 1,227 → 1,387; remediation prerender budget
1,400,000 → 1,600,000 B for ruled catalog growth (measured at build).

## Verification

Recorded in increment logs / landing addendum: journey, build,
tsc, ESLint, ingestion gate on seated 160, route census, leak/gate
probes. Browser/device/screen-reader NOT TESTED in this lane.

## NOT VERIFIED / holds

Key/citation correctness NOT VERIFIED. PLI cures for the four held
citation items owed; tutor corpus fi1-057 divergence stands until
cure lands/rejected. Nov 7 dual-year scope code-comment grain.
FI1-M2 cure-3 seating HOLD untouched. Slappy2 acceptance owed.
Rollback: revert this one commit (fi1 layer + manifest track go;
ff2/fi2 seating from Inc195 untouched).

## Landing verification (main isolated tree)

Journey 1,244/0 (worktree + main, build present), build exit 0
558 pages BOUNDARIES HOLD, tsc exit 0, ESLint whole-tree 0/0,
route ALL CHECKS PASSED census 152/152, ingestion gate ACCEPT on
seated 160. Remediation prerender 1,071,942 B, 160 unique fi1
origpool ids. Leak/gate served legs blocked ports 3120–3123
(other lanes); static scan clean at Inc195; retry owed.
