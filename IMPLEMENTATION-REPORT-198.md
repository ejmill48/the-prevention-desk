# Implementation Report 198 — serve-time option permutation (key-position cure)

Dec 26, 2026. Isolated tree only, local commit, no push/merge/deploy.
Base Inc197 `9037fcf`. Closure, $0, SME 0/152 isolated,
scoredSimulationEligible false, nothing seated or rebalanced.

## Why

The item-integrity + answer-key balance census (Dec 26, Catalog
`1QTRVVWiXD6-2e7aqvwzO-EFdHaoVyeiF`) found recovered-layer keys
severely skewed by position (B 60.4%, D 1.9%, chi² 583.8) while the
practice/remediation/scenario/exercise faces rendered options in
bank order. Seated practice: B 46.5% / D 10.9% — always picking B
scored ~46% without reading a stem. Paid sets already shuffle per
run (`lib/quizrun.ts`); these faces did not shuffle at all. This
increment executes the census recommendation 1.

## What changed

- New `webapp/lib/option-permutation.ts`: deterministic display
  permutation, pure function of (seedKey, option count), FNV-1a seed
  + the existing mulberry32 stream. `perm[displayIndex]` = original
  bank option index; `displayIndexOf` inverts it for the key letter.
  No seed prop, no per-render randomness — server render and client
  hydration produce the identical order.
- Four faces render permuted order with display letters:
  `CanonicalLessonReader` (seed `lessonId:registryId`),
  `CanonicalScenarios` (`scenario:registryId`),
  `CanonicalExercises` (`lessonId:registryId`),
  `RemediationPanel` draw + missed-list bound-key letter
  (`remediation:registryId`, same slot both places).
- Picks stay in ORIGINAL bank index space everywhere, so
  practice-state records, session summaries, per-item detail, and
  `remediationDrawSummary` keep their exact prior contract. Only
  rendered order and the displayed key letter move.
- Bank bytes and pins untouched. No bank file edited, no key
  rebalanced (census recommendation 2 stands).

## Not cured here

Longest-option cue (recovered key strictly longest 67.6%, s11a
73.6%) is editorial PLI/SME debt, s11a first. Permutation moves the
longest option; it does not shorten it. No distractor padded.

## Verification (builder grain)

- Journey battery: 1254 passed / 0 failed (1248 + 6 new
  J-option-permutation pins: true permutation + determinism,
  inverse mapping, seated display key position each letter
  15–35% over >1000 seated 4-option items vs bank-order B 46.5%,
  all four faces wired, original-index picks, no Math.random).
- Synthetic distribution probe: 10,000 items, display key shares
  25.1 / 25.5 / 24.8 / 24.6%.
- `tsc --noEmit` exit 0. ESLint touched files exit 0.
- Production build exit 0, 558/558 static pages.
- Delivery leak probe exit 0, NO LEAKS FOUND, 168 served responses.
- Gate posture probe exit 0, ALL POSTURES AS SPECIFIED.

## NOT TESTED

Browser/device/screen-reader behavior of the permuted faces;
Slappy2 independent acceptance (owed Inc11–198 + Brand 1A–4A);
key correctness (position only, never whether the key is right);
served face / production (closure stands, nothing deployed).
