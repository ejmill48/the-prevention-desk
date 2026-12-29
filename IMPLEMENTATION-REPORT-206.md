# Implementation Report 206 — game-face authored-choice permutation

Dec 26, 2026. Isolated tree only, local commit on base Inc205
`29bdd06`, no push/merge/deploy. Closure, $0, SME 0/152 isolated,
scoredSimulationEligible false, nothing seated, held, scored, or
rebalanced; authored data and bank bytes untouched.

Eric confirmed directly in the Slippy main chat Dec 26, 2026,
17:52:03 PST ("Confirm — verified and cited proceeds"): where
material is verified and cited, proceed on the recommendation;
only genuine open questions go to Eric, one at a time. Existing
gates and seating/release HOLDs remain. This increment is a
presentation cure in the Inc198/199/205 shape; no open question
arose.

## Why

Inc205 permuted five authored MCQ faces and left the game faces
rendering authored order. A first-hand census of the remaining
single-key authored choice faces found 45 prompts, authored keys
A9/B25/C6/D5 (B = 55.6%), identical order every run:

- Name That Knot checks: 18, keys A6/B7/C2/D3.
- Read the Imager choice items: 12, keys A2/B10 (B = 83.3%).
- Incident Commander stage checks + Stage 6 exam: 11, keys
  A1/B5/C3/D2 (exam alone B5/D1).
- ERG Walk closers (2) + worked exemplar (1): keys B2/C1.
- Read the Door job item: 1, key B.

Branching/action simulations (Mayday, SizeUp, AssessmentInterview,
ICC decision nodes, The Call), tap-member/entity reads, step-order
rounds, code-order citation pickers, and server-projection faces
(InspectionRunner, TgFixWork mastery) stay untouched — narrative,
spatial, lookup, or server-contract order, not a hidden authored
MCQ key in client data.

Claim-check before execution: Catalog `INC206` /
`GAME-PERMUTATION` / `AUTHORED-GAME` 0 hits; Slappy newest =
Inc204 landed + 30-minute check naming next website increment;
Samsonite newest = Inc204 custody confirmed first-hand. No
duplicate.

## What changed

Five faces render the Inc198 deterministic `displayPermutation`
with display letters; every pick stays in original option index
space, so scoring contracts are byte-identical:

- `KnotGame` (seed `knot:<check.id>`) — pick and right/wrong
  styling resolve against `check.answerIndex` as before.
- `ReadTheImager` (seed `imager:<item.id>`) — `choicePick` stays
  the authored index `ticReadScore` grades.
- `ReadTheDoor` (seed `door:<aItem.id>`) — `aPick` stays the
  authored index `doorAnatomyScore` grades.
- `ErgWalk` (seeds `ergwalk:<closer.id>` in both closer renders,
  `ergwalk:exemplar`) — picks stay authored indices; feedback
  names the keyed option text, unchanged.
- `IncidentCommanderChallenge` (seed `icc:<activeItem.id>`) —
  the pick sent to grading stays the authored letter; only the
  rendered letter is the display letter, and the feedback key
  letter is remapped through `displayIndexOf` so it names the
  slot the learner sees.

Display key positions across the 45 prompts: A15/B9/C11/D10
(max 33.3%, was B 55.6% authored). Longest-option cue is not
cured — editorial PLI/SME debt; permutation moves the longest
option, it does not shorten it. No distractor padded, no key
moved in any data file.

## Verification (builder grain)

- Journey 1302/0 (1296 + 6 J-game-permutation pins).
- tsc --noEmit 0; ESLint touched files 0.
- Build exit 0.
- Leak probe NO LEAKS (served 168). Gate probe ALL POSTURES.
  Probe servers stopped by the probes.
- Browser/device/screen-reader NOT TESTED. Key/content
  correctness NOT TESTED. Slappy2 acceptance now owed
  Inc11–206 + Brand 1A–4A.
