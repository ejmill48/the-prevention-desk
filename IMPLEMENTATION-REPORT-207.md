# Implementation Report 207 — Kids Corner + Flow authored-choice permutation

Dec 26, 2026. Isolated tree only, local commit on base Inc206
`34e1555`, no push/merge/deploy. Closure, $0, SME 0/152 isolated,
scoredSimulationEligible false, nothing seated, held, scored, or
rebalanced; authored data, kids lesson data, and Flow package
records untouched.

Eric confirmed directly in the Slippy main chat Dec 26, 2026,
17:52:03 PST ("Confirm — verified and cited proceeds"): where
material is verified and cited, proceed on the recommendation;
only genuine open questions go to Eric, one at a time. Existing
gates and seating/release HOLDs remain. This increment is a
presentation cure in the Inc198/199/205/206 shape; no open
question arose.

## Why

Inc205/206 permuted the authored MCQ and game faces. A first-hand
census of the remaining single-key authored choice faces found
40 prompts rendering authored order with the key first in
37 of 40 (92.5%), identical every run:

- Kids lesson review questions: 20 (10 lessons × 2, binary),
  key first 20/20.
- Drive the Fire Truck sign stops: 2, key first 2/2.
- Escape Plan Challenge steps: 5, keys first/second/third
  2/2/1.
- Flow scene observation findings: 13 (4 scenes, 3 choices),
  `correctIndex` 0 in 13/13.

Gear Match already shuffles target order and rotates its choice
set; Spot-the-Hazard / Junior Inspector are hotspot/spatial
faces; the Knot draft staging surface is not imported by any
live route. All stay untouched.

Claim-check before execution: Catalog `INC207` /
`KIDS-PERMUTATION` / `FLOW-PERMUTATION` / `AUTHORED-KIDS` 0 hits;
Slappy newest = Inc206 landed; Samsonite newest = Inc205 custody
confirmed first-hand with Inc206 handoff sent; seat mail newest
Slappy Dec 26 13:51 PST `1a2b456668aeeb17`; GitLab open read live
#1, 2, 3, 4, 5, 6, 7, 8, 12, 13, 15, 16, 17. No duplicate.
FieldPad Inc175 running in its own lane, untouched.

## What changed

Four faces render the Inc198 deterministic `displayPermutation`;
every pick stays in original index / authored-object space, so
feedback, completion, and stored-observation contracts are
unchanged. No letters added on the kids faces; no wording changed
anywhere.

- `LessonReader` (seed `kids-lesson:<lesson.id>:<qi>`) — the
  recorded answer stays the original choice index; feedback
  resolves from the authored choices array as before.
- `DriveTruckGame` (seed `kids-drive:<question.id>`) and
  `EscapePlanGame` (seed `kids-escape:<step.id>`) — the authored
  choice object (label/correct/feedback) is what `answer` /
  `choose` receive, exactly as before.
- `FlowMediaPlayer` (seed `flow:<manifestId>:<finding.id>`) —
  the stored observation `choiceIndex` stays the package's
  original index, so saved observations and correctness records
  keep their contract; package records stay byte-exact.

Display key positions across the 40 prompts: first 18, second
16, third 6 (max 45.0%, was first 92.5% authored; the 20 binary
lesson questions split 10/10 by construction).

Longest-option cue is not cured — editorial SME/PLI debt: Flow
key strictly longest 13/13; kids correct labels average longer
than distractors (lessons ~45 vs ~28 chars, Drive ~43 vs ~31,
Escape ~35 vs ~27). Permutation moves the longest option, it
does not shorten it. No distractor padded, no kids safety line
or Flow package byte edited.

## Verification (builder grain)

- Journey 1308/0 (1302 + 6 J-kids-flow-permutation pins).
- tsc --noEmit 0; ESLint touched files 0.
- Build exit 0.
- Leak probe NO LEAKS, 168 served (port remapped 3820; 3120
  held by another lane). Gate probe ALL POSTURES (3821–3823).
  Probe copies removed, probe servers stopped, ports free.
- Browser/device/screen-reader NOT TESTED. Key/content
  correctness NOT TESTED. Slappy2 acceptance now owed
  Inc11–207 + Brand 1A–4A.
