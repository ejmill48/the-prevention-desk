# Implementation Report 205 — authored-choice option permutation

Dec 26, 2026. Isolated tree only, local commit on base Inc204
`f0c4d35`, no push/merge/deploy. Closure, $0, SME 0/152 isolated,
scoredSimulationEligible false, nothing seated, held, scored, or
rebalanced; authored data and bank bytes untouched.

Eric confirmed directly in the Slippy main chat Dec 26, 2026,
17:52:03 PST ("Confirm — verified and cited proceeds"): where
material is verified and cited, proceed on the recommendation;
only genuine open questions go to Eric, one at a time. Existing
gates and seating/release HOLDs remain. This increment is a
presentation cure in the Inc198/199 shape; no open question arose.

## Why

Inc198/199 permuted every bank-item face and explicitly left
authored game/drill choices untouched. A first-hand census of the
authored MCQ-like faces (single key, options rendered in authored
order) found 54 prompts across five faces, with authored key
position skewed per set:

- Field Mode WA lookup drills: 8, keys A2/B2/C4/D0.
- Mark the Stem pilot: 18, keys A2/B5/C5/D6.
- The Casebook: 12, keys A7/B4/C0/D1 (A = 58.3%).
- Identification Practice: 8, keys A1/B5/C1/D1 (B = 62.5%).
- Identification Practice 2024: 8, keys A1/B5/C2/D0 (B = 62.5%).

Aggregate authored keys A13/B21/C12/D8 (B 38.9%). Repeat runs
rendered the identical order, so key position itself was
memorizable. Branching/action simulations (Mayday, SizeUp,
AssessmentInterview, etc.), reveal-only worked exemplars, the
source page, and code-order citation pickers stay untouched —
their option order is narrative, shown-key, or lookup structure,
not a hidden MCQ key.

Claim-check before execution: Catalog `INC205` /
`AUTHORED-CHOICE` / `AUTHORED-PERMUTATION` /
`DRILL-PERMUTATION` / `MARKSTEM-PERMUTATION` /
`CASEBOOK-PERMUTATION` 0 hits; Slappy newest = Inc204 landed;
Samsonite newest = scenarios-80 custody confirmed, Inc204 handoff
sent; mail newest non-seat (seat newest Slappy Dec 26 13:51 PST,
`1a2b456668aeeb17`); GitLab open read live #1, 2, 3, 4, 5, 6, 7,
8, 12, 13, 15, 16, 17. No duplicate.

## What changed

Five faces render the Inc198 deterministic `displayPermutation`
with display letters; every pick stays in original option index
space, so grading contracts are byte-identical:

- `FieldModeDrills` (seed `fieldmode:<stateId>:<drill.id>`) —
  the choice sent to `/api/field-mode/grade` is the original
  index; the server key never reaches the client, as before.
- `TgMarkStem` (seed `markstem:<set.id>:<item.id>`) — pick and
  autopsy styling resolve in original index space.
- `TgCasebook` (seed `casebook:<case.id>`).
- `IdentificationPractice` / `IdentificationPractice2024`
  (seeds `identification:<i>` / `identification2024:<i>`) —
  feedback `why` text resolves by original index.

Display key positions across the 54 prompts: A11/B16/C15/D12
(max 29.6%, was B 38.9% authored; per-set authored tells above
no longer render). Longest-option cue is not cured: Field Mode
key strictly longest 6/8, Mark the Stem 9/18, Casebook 6/12 —
editorial PLI/SME debt, permutation moves the longest option,
it does not shorten it. No distractor padded, no key moved in
any data file.

## Verification (builder grain)

- Journey 1296/0 (1290 + 6 J-authored-permutation pins).
- tsc --noEmit 0; ESLint touched files 0.
- Build exit 0.
- Leak probe NO LEAKS (served 168, port 3120). Gate probe ALL
  POSTURES (3121–3123). Probe servers stopped, ports free.
- Browser/device/screen-reader NOT TESTED. Key/content
  correctness NOT TESTED. Slappy2 acceptance now owed
  Inc11–205 + Brand 1A–4A.
