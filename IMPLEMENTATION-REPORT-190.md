# Implementation Report 190 — Lint #15 PhotoIdDeck clock + FlashcardsMarks tranche

Date: Dec 26, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `4484302`
(Increment 189, journey 1213/0, estate 74). Charge: GitLab #15 —
cure the PhotoIdDeck finishRound/clock tranche and any other of
the 4 remaining react-hooks errors safely, semantics-preserving.
Local-only; no push/merge/deploy. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED; tree integration 152/152
lesson bodies bound in isolation; owner SME status separate (416
objectives of record, 12/152 lessons verified-complete
Slappy-reported); pricing DEFERRED, scoredSimulationEligible:false,
Talk to Dispatch dark, ERG quarantine fenced, Kids/teen fenced
unedited. ESLint config untouched, not weakened; no new
eslint-disable directives (pre-existing documented exemptions
unchanged: PhotoIdDeck 1, FlashcardsPlayer 2).

## 1. Delta: 74 → 71 (2 errors, 69 warnings)

Two of the four react-hooks errors cured, plus the PhotoIdDeck
exhaustive-deps warning:

- PhotoIdDeck clock (1 set-state-in-effect + 1 exhaustive-deps):
  the Drill per-card reset `setSecondsLeft(round.targetSec)` moved
  out of the clock effect into the two handlers that deal a card —
  `startRound` and `next()`'s advance branch — batched with the
  deal (the old effect ran post-paint, so the previous card's
  seconds could flash; the reset now lands with the card).
  `finishRound` stabilized with `useCallback` over a memoized
  `stat` and memoized `persist`; its identity changes only when
  mode, round, or the persisted store/stat change — none move
  during a deal except the mount hydration read, which lands in
  intro phase. The clock effect now lists the complete deps
  `[phase, mode, pos, round.id, round.targetSec,
  round.cards.length, cardIdx, finishRound]` and only runs the
  interval. Named edges: a deck-prop swap mid-deal no longer
  resets the Drill clock (both pages pass module-constant decks;
  round/mode switches already route through intro + startRound);
  a finishRound identity change mid-deal would restart the
  interval without resetting the displayed seconds (countdown
  value preserved, tick phase shifts) — unreachable in the
  current wiring for the reason above.
- FlashcardsMarks merge (1 set-state-in-effect): the merged marks
  record is now derived in a `useMemo` gated on `hydrated`, so
  the server/first client render still shows the empty strip and
  localStorage is read only after hydration — no hydration
  mismatch. The effect keeps only the true side effects: the
  `pd_marks_v1` write-back and the `pd-marks` event, fired when
  the merge changed something. Named edges: the strip now shows
  earned marks in the same render `hydrated` flips instead of one
  effect later (same content, earlier); in dev StrictMode the
  write-back effect double-invokes and may dispatch `pd-marks`
  twice (listeners re-read the record; idempotent; production
  fires once, as before); a discarded memo recomputes from the
  written record and reports no change.

Remaining estate 71, named exactly: 2 react-hooks errors —
FlashcardsPlayer hydrate effect (`setStore(st)` at line 197;
side-effecting mount: RD-2 schedule migration write + `?deck=`
deep-link `startDeck` with scroll/focus; a derivation cure would
have to split the store/hydrated state from the migration write
and deep-link start, and `useSearchParams` would change
suspense/prerender behavior — not semantics-preserving without
browser verification) and MaydayScenario resume effect
(`setAct1(saved.act1)…` at line 53; lazy-initializer cure reads
localStorage during first client render and hydration-mismatches
the server intro face; a `useSyncExternalStore` cure refactors
all six resumed state setters — not safe untested in a browser) —
plus 66 no-unused-expressions (scripts ternary decision owed)
and 3 get-hired location-assign (semantics decision owed), both
untouched per charge. Journey pins that asserted the old
PhotoIdDeck deps string (J-lint-debt-2.4/3.4/4.3/5.3/6.2,
J-lint-cure.3, J-lint-cure-3.8) updated to the cured state with
their other assertions preserved; J-lint-cure-4.1–4.6 added.

## 2. Verification (logs in `inc190-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1219/0** (+6 J-lint-cure-4) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 |
| Practice-state / Delivery Guard / Miss-journal | 65/0 · 33/0 · 46/0 ALL CHECKS PASSED |
| Engines / Ingestion / Unified | PASS · 18/0/0 · 15/0 |
| check-site-map | log identical to Inc189 (exit 1 by design) |
| tsc --noEmit | **exit 0** |
| ESLint PhotoIdDeck.tsx | **0 problems** |
| ESLint whole-estate | **71 (2e/69w)**, delta −3, react-hooks errors 4→2 |
| Production build | **exit 0, 558/558** |
| Served smoke / Prerender probe | **19/0 · 17/0** |
| Delivery leak probe | **NO LEAKS FOUND** |
| Gate posture probe | **ALL POSTURES AS SPECIFIED** |

Leak/gate probes first failed to boot: ports 3120–3123 held by
pre-existing next-server processes (started 09:21 PST, not this
lane; left running). Re-ran identical probe copies shifted to
ports 3320–3323 (copies deleted after; tree diff shows no probe
changes) — both pass as tabled.

Browser/device/screen-reader NOT TESTED. Slappy2 acceptance owed
Inc11–190.

## 3. Desk Status Board — prepared edit text (not applied)

Card 6: website isolated tree through Inc190 (journey 1219/0,
ESLint 71, build 558/558, leak/gate clear at HEAD); acceptance owed
Inc11–190; browser/device/screen-reader NOT TESTED.
