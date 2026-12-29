# Implementation Report 202 — uncited checks: prose-pin overlay + pinless hold

Dec 26, 2026. Isolated tree only, local commit on base Inc201
`a278a7f`, no push/merge/deploy. Closure, $0, SME 0/152 isolated,
scoredSimulationEligible false, nothing scored or rebalanced;
bank bytes untouched.

Eric confirmed directly in the Slippy main chat Dec 26, 2026,
17:52:03 PST ("Confirm — verified and cited proceeds"): where
material is verified and cited, proceed on the recommendation;
only genuine open questions go to Eric, one at a time. This
increment executes the uncited-checks packet's recommendation
under that ruling — no packet routed to Eric. Existing gates
and seating/release HOLDs remain; nothing here lifts spend,
deploy, merge, pricing, public-claim, permission, or
irreversible-operation gates.

## Why

The uncited seated checks (24) PLI packet (Dec 26, report
5,425 B, SHA-256 `849409c6…`, Catalog `1pmLx2lN…`) named
Inc201's measured remainder: 24 uncited seated checks, zero
uncited seated questions. Its recommendation: R1 bind the 15
prose pins (FF1/FF2/FI1) with evidence label attached; R2 hold
the pinless 9 (FI2-K01..K05, FO1-CHK-02..05) by name until PLI
authors a pin per item; R3 PLI order; R4 longest-cue editorial.

Claim-check before execution: Catalog `INC202` /
`CHECKS24-BIND` / `HELD-CHECKS` / `CITATION-BIND-CHECKS` 0
hits; Slappy newest = uncited-checks packet landed, R1/R2
execution named as the exposure-closing increment; Samsonite
newest = packet verified first-hand; mail newest non-seat;
GitLab open read live #1, 2, 3, 4, 5, 6, 7, 8, 12, 13, 15, 16,
17. No duplicate.

## What changed

- `webapp/data/canonical/check-citation-overlay.json` (new):
  the 15 prose pins transcribed verbatim from each item's own
  rationale (verified first-hand against the recovered banks
  this increment, evidence labels matching the items' own
  `evidence_label`), status `BOUND_DEV_ONLY_UNVERIFIED`.
  Deviation from the packet's R1 wording, stated plainly: R1
  said bind into a real `citation` field in the bank; executed
  as an overlay beside the recovered root instead (Inc200/201
  shape), so recovered bank bytes and provenance pins stay
  exact. The pin + label render on every face either way;
  transcription, not verification — PLI upgrades a label.
  FI1's five keep their UNVERIFIED fence.
- `webapp/data/canonical/held-from-seating.json`: pinless 9
  added by name (fence now 19: supp-10 + 9 checks), same
  release condition — PLI-authored/verified pin bound, markers
  stripped, entry removed. FI2-K05's convention-record pin
  form named in its entry. Catalog census 1507 → 1498
  (checks 109 → 100).
- `webapp/lib/canonical.ts`: `citationDisplay` consults the
  overlay by registryId after own-field / `nfpa_citation` /
  s11a registry resolution; practice items and flashcards pass
  registryId. A missing overlay entry renders null — never an
  invented pin.
- Journey pins J-checks24.1–6; J-held-seating.1/.6 and
  J-remediation-loop census conformed (1498).

Result: zero uncited seated practice items estate-wide —
questions and checks. Remaining citation debt is posture, not
absence: PLI verification of the 15 overlay labels (R3 order:
pinless-9 pins first, FI1 UNVERIFIED next, PACKAGE-ASSERTED
JPRs, PRIMARY-READ spot-check), the s11a 44, supp-10, FI-98,
CFI-312, HazMat-57 — all still PLI's, none upgraded here.
Longest-option cue 18/24 rides the editorial queue (R4).

## Verification (builder grain)

- Journey 1278/0 (1272 + 6 J-checks24 pins; 15 overlay checks
  seat rendering pin + label, pinless 9 absent from every
  practice sample and still present byte-exact in the banks,
  zero uncited seated items).
- tsc --noEmit 0; ESLint touched files 0.
- Build exit 0, ingestion boundary clean.
- Leak probe NO LEAKS (static 8,574 files, served 168; port
  remapped 3620, 3120 held by another lane). Gate probe ALL
  POSTURES (3621–3623). Probe copies removed, probe servers
  stopped, ports free.
- Browser/device/screen-reader NOT TESTED. Citation/key
  correctness NOT TESTED. Slappy2 acceptance now owed
  Inc11–202 + Brand 1A–4A.
