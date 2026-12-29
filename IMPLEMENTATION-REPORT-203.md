# Implementation Report 203 — companion citation dialects

Dec 26, 2026. Isolated tree only, local commit on base Inc202
`8d7fbbc`, no push/merge/deploy. Closure, $0, SME 0/152 isolated,
scoredSimulationEligible false, nothing scored, seated, held, or
rebalanced; bank bytes untouched.

Eric confirmed directly in the Slippy main chat Dec 26, 2026,
17:52:03 PST ("Confirm — verified and cited proceeds"): where
material is verified and cited, proceed on the recommendation;
only genuine open questions go to Eric, one at a time. Existing
gates and seating/release HOLDs remain.

## Why

Inc201/202 closed uncited seated questions and checks. The
companion kinds had never been censused for citation posture.
Census at HEAD `8d7fbbc` found three more ignored dialects —
items carrying a pin the readers never rendered:

- **Flashcards:** orig cards in six tracks (CFI, DO, EMT,
  HazMat Awareness/Operations/Technician) spell the pin `ref`
  (50/track, 300 cards, chapter/authority grain, no evidence
  label). Every one rendered uncited.
- **Scenarios:** FO1 orig scenarios spell the pin
  `standard_ref` (10, PRIMARY-READ chapter pins). All rendered
  uncited.
- **Exercises:** FI-II's 18 lesson-bound exercises had no
  citation field in the reader at all; the bank carries only
  `standards_family: "ICC"` — family grain, no pinpoint.

Claim-check before execution: Catalog `INC203` /
`COMPANION-CITATION` / `SCENARIO-CITATION` /
`FLASHCARD-CITATION` / `AUTHORED-CHOICE` 0 hits; Slappy newest
= FieldPad 1–169 boarded, Inc202 handoff landed; Samsonite
newest = Inc202 custody sent, confirmation pending. No
duplicate. (Inc202 itself landed in a parallel lane during
this refill; this increment is the next item after it.)

## What changed

- `webapp/lib/canonical.ts`: `citationDisplay` reads the `ref`
  dialect as written (no label invented — pin grain is the
  bank's own); `scenarioCitation` reads `standard_ref` as
  written; `LessonExercise` gains `citation`, rendered from
  `standards_family` fenced as "standards family only,
  pinpoint owed [UNVERIFIED]" — never presented as a section
  pin.
- `webapp/components/CanonicalExercises.tsx`: exercise face
  renders the fenced citation beside key status.
- Journey pins J-companion-citation.1–6.

Result: zero uncited seated flashcards estate-wide (714 seated,
300 `ref` cards now rendering their pin); FO1 scenarios render
their PRIMARY-READ pins; exercises render an honest family
fence. Measured remainder, named not cured: exactly **80
uncited seated orig scenarios** (10 each DO/EMT/FF1/FF2/FI2/
HazMat Awareness/Operations/Technician — FF1/FF2/FI2 carry an
evidence label only, the rest no pin anywhere). That is the
next PLI packet; no hold executed here — no packet has named
them yet, and holding 80 scenarios is a seating decision for
that packet's recommendation under Eric's ruling, not a
display cure. CFI/FI1 code-navigation exercises (16) stay
unseated as before, `target_ref` UNVERIFIED.

## Verification (builder grain)

- Journey 1284/0 (1278 + 6 J-companion-citation pins).
- tsc --noEmit 0; ESLint touched files 0.
- Build exit 0.
- Leak probe NO LEAKS (served 168; port remapped 3720).
  Gate probe ALL POSTURES (3721–3723). Probe copies removed,
  probe servers stopped, ports free.
- Browser/device/screen-reader NOT TESTED. Citation/key
  correctness NOT TESTED. Slappy2 acceptance now owed
  Inc11–203 + Brand 1A–4A.
