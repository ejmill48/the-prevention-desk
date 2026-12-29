# Implementation Report 199 — option permutation, remaining bank faces

Dec 26, 2026. Isolated tree only, local commit, no push/merge/deploy.
Base Inc198 `0cf6161`. Closure, $0, SME 0/152 isolated,
scoredSimulationEligible false, nothing seated or rebalanced.

## Why

Inc198 permuted the four canonical practice faces. An audit of every
`options.map` render in the tree found the remaining bank-item faces
still rendering bank order: QotdWidget, DailyBoardQuestion, home
Qotd box, Qotd archive, DiagnosticRunner, DiagnosticReps,
MiniDiagnostic, MiniSim, MissDeck, WorkedSample — and QuizEngine's
client-graded faces (free sample, Why Round), which had no shuffle
at all (paid/server sets shuffle per run). Same key-position
exposure the census measured, on the free faces a visitor meets
first.

## What changed

- Ten faces render `displayPermutation` order with display letters;
  picks stay in original bank index space (grading payloads, streak
  state, miss-deck store, diagnostic submissions unchanged).
- Qotd widget / Daily Board / home box / archive share seed
  `qotd:<id>` so the same day's letters agree on every face and in
  the archive reveal. Qotd feedback and reps break-down key letters
  are display slots via `displayIndexOf`.
- QuizEngine client grading: per-item deterministic permutation
  (`quiz:<cert>:<mode>:<id>`), question order untouched, routed
  through the existing originalIndexFor boundary; single/multi
  reveal classes and letters and review multi letters now resolve
  through display slots (they assumed bank order).
- Authored game/drill choices (Mayday, SizeUp, kids, etc.) and
  reveal-only source page untouched — not bank items / key shown.
- Bank bytes/pins untouched. Longest-option cue remains PLI/SME
  editorial debt, s11a first.

## Verification (builder grain)

- Journey 1260/0 (1254 + 6 J-option-permutation-faces pins).
- tsc --noEmit 0; ESLint touched files 0.
- Build exit 0.
- Leak probe NO LEAKS, 168 served (ports remapped 3320; 3120 held
  by another lane). Gate probe ALL POSTURES (3321–3323).
- Browser/device/screen-reader NOT TESTED. Key correctness NOT
  TESTED. Slappy2 acceptance now owed Inc11–199 + Brand 1A–4A.
