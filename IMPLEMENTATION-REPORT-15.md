# Implementation Report — Increment 15: non-integer key-index guard

Dec 22, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `219bbc4` (Increment 14).
Local commit only — no push, no merge, no deploy. Authority: Standing
Development Authorization (defect correction), on Eric's Dec 22, 2026
23:28:53 PST direction (Muse Mail 1451012221439095) relaying App QA's
finding on `canonical.ts` at `eeb7575f` — practiceSample replay where
keyIndex 0.5 passes the filter and the lookup yields `undefined`, while
integer 1 passes correctly (synthetic helper test only); App checks the
integer guard upstream and adds a negative fixture to existing seating
QA. This increment checks the same defect in this tree. Posture
unchanged: DEV_ONLY_UNVERIFIED, SME 0/152, scoredSimulationEligible:false,
Talk to Dispatch DARK, ERG quarantine untouched, no bank bytes changed,
FO1 recovered set untouched.

## 1. Verdict: defect present in this tree (latent, not live)

First-hand, pre-cure. `webapp/lib/canonical.ts` carried no integer guard
on any keyed-item reader. Three servable filters used a bare range
check that a non-integer index satisfies:

- `servablePracticeItems` — `correctIndex < 0 || correctIndex >= options.length`
  (questions and checks; `normalizeOptions` accepts any
  `typeof === "number"` `answer_index`/`correct_index`).
- `servableScenarios` decision branch — same range check on
  `raw.correct_index`.
- `exercisesFor` — same range check on `env.item.answer_index`.

Synthetic reproduction (shipped module compiled standalone exactly as
the journey harness compiles it; recovered bank shadowed through a
temp cwd; no bank data modified): a question with `correct_index: 0.5`,
a check with `answer_index: 0.5`, a decision scenario with
`correct_index: 0.5`, and an exercise with `answer_index: 0.5` all
served with `options[correctIndex] === undefined`; integer-keyed
siblings (1, 2, 1) served correctly. Same shape as App QA's finding.

Live-data exposure: none found. All 717 numeric `correct_index` /
`answer_index` values across the 11 bound recovered banks are
integers (recomputed first-hand). The defect was latent — a malformed
future bank item would have served with no correct answer.

## 2. Cure

One guard, applied at every keyed reader's servable filter (upstream
of serving, mirroring the App lane's placement):

```ts
function isServableKeyIndex(index: number, optionCount: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < optionCount;
}
```

A non-integer-keyed item is excluded, never rounded or repaired into
a key it does not carry — the same fail-closed posture as the
multi-select FO1-CHK-01 exclusion (Increment 14). No other behavior
changes; seating counts are unchanged because no bound item is
non-integer-keyed.

Negative fixture added to the existing seating/journey QA battery
(`webapp/scripts/journey-academies-harness.mjs`, section J-key, 3
checks, none weakened): shadow-bank items with key index 0.5 must
never serve in practice, scenarios, or exercises, while integer-keyed
siblings serve with the correct option lookup. Journey battery:
274 → 277 checks.

## 3. Regression (logs in `inc15-logs/`)

- Synthetic fixture re-run post-cure: only integer-keyed items served
  in all three readers.
- Build exit 0, 555 pages.
- Canonical route check: ALL CHECKS PASSED, census 152/152 bound.
- Journey battery 277/0 (274 + 3 new J-key checks).
- Practice-state 65/0 · Delivery Guard 33/0 · miss-journal 46/0 ·
  engines 48/48 · ingestion gate 18/0/0 · unified gate 15/0 ·
  leak probe NO LEAKS (out/ absent, same posture as Increment 14) ·
  gate posture AS SPECIFIED · served smoke 19/0 · tsc 0 errors ·
  ESLint on touched files 0/0.
- Browser-level behavior NOT TESTED. Independent acceptance
  (Slappy2) still owed for Increments 12–15.

## 4. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced in every reader ·
FO1 recovered set (70-item bank of record) untouched, 165-item
expansion candidate not integrated · Inc03 R2 rejected package
preserved untouched · no push/merge/deploy; this tree's HEAD is
local-only and returns GitHub 404 by design (never pushed).
