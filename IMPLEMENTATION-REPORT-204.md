# Implementation Report 204 — uncited scenarios 80 held by name

Dec 26, 2026. Isolated tree only, local commit on base Inc203
`9bc6bb8`, no push/merge/deploy. Closure, $0, SME 0/152 isolated,
scoredSimulationEligible false, nothing scored or rebalanced;
bank bytes untouched.

Eric confirmed directly in the Slippy main chat Dec 26, 2026,
17:52:03 PST ("Confirm — verified and cited proceeds"): where
material is verified and cited, proceed on the recommendation;
only genuine open questions go to Eric, one at a time. Existing
gates and seating/release HOLDs remain. This increment executes
the uncited-scenarios-80 packet's R1 recommendation; the held
material itself is neither verified nor cited, so it does not
stay seated-and-silent.

## Why

Inc203 measured exactly 80 uncited seated orig scenarios (10
each DO/EMT/FF1/FF2/FI2/HazMat Awareness/Operations/Technician).
The scenarios-80 PLI packet (10,244 B, SHA-256 3c5fcdc0…,
Catalog `1-Moz_CiIiYa6eDTUZ0jZ1740B27sJcP6`) censused them
first-hand: no bindable prose pin exists — FI2 x10 generic
"applicable 2021 IFC/IBC section", FF1/FF2 title chapter grain
only, the rest no pin anywhere. R1 recommended holding all 80
by name next increment (Inc201/202 shape, PLI release
condition); R3 fence-and-seat was rejected as weaker than the
check rule. Slappy landed the packet Dec 26 18:08 PST naming
R1 next increment.

Claim-check before execution: Catalog `INC204` /
`SCENARIO80-HOLD` / `HELD-SCENARIOS` / `SCENARIO-HOLD` 0 hits;
Slappy newest = scenarios-80 packet landed, R1 named;
Samsonite newest = Inc203 custody confirmed first-hand. No
duplicate. The 80 were re-verified first-hand from bank bytes
against the packet census before holding: 178 scenarios, 98
cited, 80 uncited, exact match.

## What changed

- `webapp/data/canonical/held-from-seating.json`: fence grows
  19 → 99 (supp-10 questions + pinless 9 checks + 80
  scenarios, kind `scenario`, 10 per track). Each entry names
  its candidate-pin state honestly (none bound; FF1/FF2 title
  chapter grain; FI2 generic section prose) and the same PLI
  release condition: PLI authors/verifies a pin per item, the
  pin binds as a real citation field, the entry leaves the
  record. PLI pinpoint order stays packet R2: HazMat Awareness
  → FI2 → FF1/FF2 → EMT → DO → HazMat Operations/Technician.
- `webapp/lib/canonical.ts`: `servableScenarios` now applies
  the held-from-seating fence (it previously applied only
  quarantine), so held scenarios leave every scenario window
  and the learner search index while staying byte-exact in
  their banks.
- Journey: J-held-seating.1 and J-companion-citation.3
  conformed (fence 99; zero uncited seated scenarios); new
  J-scenarios80.1–6 pins.

Result: **zero uncited seated scenarios estate-wide.** Of the
98 cited scenarios in the banks, 96 seat — the other 2 cited
HazMat Awareness scenarios (`s11a:hazmat_awareness-sc-01`,
`supp:HMA-SCEN-01`) stay quarantined, a correction to the
packet's "98 cited remain seated" at servable grain. Holding
empties no scenario face: every academy still seats scenarios,
and the search index carries exactly the 96 seated cited
scenarios. With Inc201–203, every seated companion kind —
questions, checks, flashcards, scenarios, exercises — now
renders a citation or an honest fence; remaining citation
debt is posture (PLI verification), not absence.

## Verification (builder grain)

- Journey 1290/0 (1284 + 6 J-scenarios80 pins; two conformed
  pins counted in place).
- tsc --noEmit 0; ESLint touched files 0.
- Build exit 0.
- Leak probe NO LEAKS (served 168, port 3120). Gate probe ALL
  POSTURES (3121–3123). Probe servers stopped, ports free.
- Browser/device/screen-reader NOT TESTED. Citation/key/
  content correctness NOT TESTED. Slappy2 acceptance now owed
  Inc11–204 + Brand 1A–4A.
