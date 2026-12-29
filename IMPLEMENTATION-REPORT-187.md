# Implementation Report 187 — Lint #15 burn-down delta cure (mechanical tranche)

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `27a723a`
(Increment 186, journey 1195/0). Charge: lint #15 burn-down delta
cure in isolation. Local-only; no push/merge/deploy. Posture
unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain,
pricing DEFERRED, scoredSimulationEligible:false, Talk to Dispatch
dark, ERG quarantine fenced, Kids/teen fenced unedited.

## 1. Delta: 112 → 111 (17 errors, 94 warnings)

Cured tonight, the one item with zero semantics attached: the unused
`eslint-disable-next-line no-throw-literal` directive in
`scripts/hardening-session-load.mjs` removed; that harness re-run
15/0. Journey harness +5 J-lint-cure checks pinning the cured state
and the filed remainder. ESLint whole-estate recounted first-hand:
**111 problems (17e/94w)**, down from 112 (17e/95w) at Inc185/186.

## 2. Examined and deliberately NOT cured here — filed with specs

- **3× no-location-assign (get-hired).** A router.push cure was
  built, then reverted: J-lint-debt-3.3/4.3/5.3/6.2 pin "get-hired
  reload semantics stay filed untouched (3 location.href, no router
  substitution)" — the full-reload-after-draw/abandon is a filed
  builder decision (fresh auth/state on landing). Overriding it for
  3 warnings without the semantics call would break the pin's
  purpose. **Cure spec ready** (useRouter + router.push at the 3
  sites, both surfaces load() on mount); **decision owed:** Eric/
  builder confirm client-side navigation preserves the reload's
  intent, then it lands in one tranche with the four pins updated.
- **1× exhaustive-deps (PhotoIdDeck clock).** Adding `finishRound`
  (unstable identity) re-runs the clock effect every render and
  resets drill seconds; proper cure is finishRound stabilization
  (useCallback/ref) first. Builder tranche.
- **17 react-hooks errors** (set-state-in-effect 9, refs 8;
  GuidedBreathingTool 7). Real pattern fixes with per-component
  behavior implications; builder tranches with browser proof, as
  Inc31–35 lint-debt increments did. Sites listed in the QA lint
  delta record (Dec 25).
- **90 script warnings** (66 unused-expressions — 62 are the
  ternary-as-statement check idiom in harnesses — + 24 unused-vars).
  Cure is a config decision (scripts scope and/or
  `allowTernary` for harness files), **not taken unilaterally**:
  weakening config to move the count is exactly what J-lint-debt
  checks guard. **Decision owed:** Eric/Slappy rule the scripts
  lint scope; QA recommendation stands (scope decision first, count
  reported separately so nothing hides).

## 3. Verification (logs in `inc187-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1200/0** (+5 J-lint-cure; filed pins intact) |
| Hardening session-load harness | **15/0** after directive removal |
| Canonical route check | ALL CHECKS PASSED, census 152/152 |
| Practice-state / Delivery Guard / Miss-journal | 65/0 · 33/0 · 46/0 |
| Engines / Ingestion / Unified | 48/48 · 18/0/0 · 15/0 |
| check-site-map | log identical to Inc186 (exit 1 by design) |
| tsc --noEmit | **exit 0** |
| ESLint changed files | **0 problems** |
| ESLint whole-estate | **111 (17e/94w)**, delta −1 |
| Production build | **exit 0, 558/558** (config restored byte-exact `e8b6ad3a…`) |
| Served smoke / Prerender probe | **19/0 · 17/0** |
| Delivery leak probe | **NO LEAKS FOUND** (static 8,725, served 168) |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** |

Browser/device/screen-reader NOT TESTED. Slappy2 acceptance owed
Inc11–187. Files changed (hardening harness, journey harness, this
report). `inc187-logs/` untracked.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc187 landed locally: lint #15 mechanical tranche, estate
112→111 (unused directive cured, harness 15/0); get-hired reload
cure built then reverted against filed reload-semantics pins —
semantics decision owed; 17 react-hooks errors + PhotoIdDeck deps
filed for builder tranches; 90 script warnings await Eric/Slappy
scripts-scope decision. Journey 1200/0, build 558/558, leak/gate
clear. Acceptance owed Inc11–187."
