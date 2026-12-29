# Implementation Report 201 — supp-10 held from seating + s11a citation display

Dec 26, 2026. Isolated tree only, local commit on base Inc200
`5ba0096`, no push/merge/deploy. Closure, $0, SME 0/152 isolated,
scoredSimulationEligible false, nothing seated, scored, or
rebalanced; bank bytes untouched.

## Why

Two citation-debt exposures measured first-hand at HEAD `5ba0096`:

- The supp-10 questions (citation-debt census R4 packet, Dec 26)
  carry neither `citation` nor `citation_id` and self-mark
  [UNVERIFIED] — and they were already seating through the
  recovered rotating window and the remediation catalog, because
  recovered-layer seating predates the packet. The packet's
  recommendation was hold-by-name, ff2-099 shape, until PLI pins
  each item. This increment executes the hold.
- Every s11a item (484 references) carries only `citation_id`;
  the practice/flashcard/scenario readers never read it, so seated
  s11a items rendered no citation at all even after Inc200 bound
  the registry. Display now resolves the registry pin with its
  UNVERIFIED fence attached.

## What changed

- `webapp/data/canonical/held-from-seating.json` (new fence
  record beside quarantine.json): the supp-10 named with track,
  reason, and candidate pin transcribed from each item's rationale
  prose, NOT VERIFIED. Status
  `HELD_DEV_ONLY_UNVERIFIED_NOT_SEATED`. Release condition stated
  in the record: PLI-verified pin bound into the item's citation
  field and [UNVERIFIED] markers stripped in the same increment.
  Distinct from the ERG-defect quarantine overlay — citation-debt
  hold, nothing confirmed defective, nothing approved.
- `webapp/lib/canonical.ts`: `isHeldFromSeating` fence applied in
  `servablePracticeItems` (both layers, registryId + sourceId);
  `citationDisplay` resolves own `citation` field first, then the
  CFI orig-check `nfpa_citation` dialect (measured this increment:
  5 checks carried a pin the reader never read), then s11a
  `citation_id` through the Inc200 registry. Wired into practice
  items, flashcards, and scenarios. A dangling ID renders null —
  never an invented pin.
- `webapp/lib/s11a-citation-registry.ts`: `formatS11aCitation` +
  `s11aCitationDisplay`; the UNVERIFIED fence travels with the pin
  on every face. PLI verification of the 44 records is what
  removes the label, not display.
- Journey pins J-held-seating.1–6; J-remediation-loop census pin
  conformed 1517 → 1507 (supp-10 held; 1398 questions + 109
  checks); harness alias-rewrite list gains the newly compiled
  s11a-citation-registry module.
- Measured remainder, named not cured: exactly 24 uncited seated
  checks (20 orig K-checks across FF1/FF2/FI1/FI2 + 4 FO1 checks;
  FO1-CHK-01 multi_select unseated by the key guard). Zero
  uncited seated questions. The 24 are PLI packet material, next
  citation-debt prep item; no hold executed on them here because
  no packet has named them yet.

## Verification (builder grain)

- Journey 1272/0 (1266 + 6 J-held-seating pins; supp-10 absent
  from whole-set and rotating windows across all academies, still
  present byte-exact in the recovered banks; seated s11a practice
  items, flashcards, and scenarios all render the fenced registry
  citation).
- tsc --noEmit 0; ESLint touched files 0.
- Build exit 0, 558/558 static pages, ingestion boundary clean.
- Leak probe NO LEAKS (static 8,566 files, served 168; port
  remapped 3520, 3120 held by another lane). Gate probe ALL
  POSTURES (3521–3523; first run's Boot B failure was the
  unremapped 3122 colliding with the other lane's server, rerun
  clean). Probe scripts restored byte-clean; probe servers
  stopped, ports free.
- Browser/device/screen-reader NOT TESTED. Citation/key
  correctness NOT TESTED. Slappy2 acceptance now owed
  Inc11–201 + Brand 1A–4A.
