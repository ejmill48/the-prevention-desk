# Website Construction — Implementation Report 04 (2026-12-19)

**Order:** Increment 04 — practice-store hardening. Slappy2's runtime QA of
Gemini's Session 28A hub found three integration negatives (owner mail
1444347858772198); the same three protections are required in OUR practice
store whether or not our code exhibited the defects — each protection is
implemented AND covered by a regression test that would catch the defect.
A fourth protection (attempt interruption, from owner mail
1444347095438941's pending direct checks) is implemented and tested the
same way. Build/test/git authority: Eric's in-chat approval 19:20 PST,
which covers this increment.
**Posture:** isolated development build only. CLOSURE_ACTIVE · RC1 HOLD ·
Main frozen · $0 spent · nothing deployed, merged, or published. Repository
of record (ejmill48/the-prevention-desk, f8da0384…) and the mirror
untouched. serverVerified: false / credentialAward: false everywhere.

## 1. Isolated branch / build location

- Tree: `~/workspace/website-construction-2026-12-19/` (webapp inside).
- Branch: `isolated/integration-2026-12-19` · parent commit
  `a0f96e8bb16a12a928366950dacd3c1b4ebc4094` (Increment 03) · this
  increment's commit: **see §7** (stated in the return message and the zip
  manifest; the report cannot carry its own commit's SHA).
- Local only — no push exists or was made.

## 2. Source files changed

| File | Change |
|---|---|
| `webapp/lib/practice-state.ts` | Hardened rewrite of the practice store: legacy-scalar preservation + migration, cross-format normalization with per-lesson credit capped at 1, `FinalizeResult` save contract (no throw escapes), single-atomic-write finalize. The registry JSON is now imported by relative path (was the `@/` alias) so the module compiles standalone for the test harness — no behavior change from the import itself. |
| `webapp/components/CanonicalLessonReader.tsx` | The finalize act consumes the `FinalizeResult` contract: a failed save renders a visible `role="alert"` ("This attempt could not be saved on this device — … Nothing was recorded and no credit was granted") and keeps a "Retry saving this attempt" act; the success status renders only on `saved: true`. |
| `webapp/components/PassportPractice.tsx` | The preserved legacy balance is displayed as its own labeled line inside the total ("of which N XP is a legacy balance — preserved from an earlier version's record, unverified, not new credit") with an explanatory paragraph. Snapshot cache now keys on BOTH storage keys and always loads once — a device holding only the legacy scalar previously never triggered a load, so its balance would not have been picked up by this panel at all. |
| `webapp/scripts/practice-state-harness.mjs` | NEW — the store's test suite (see §4). Fixtures only; no shipped default data is touched by any test. |

No other files changed. The candidate registry copy, the supplemental
bindings, and every bank/body byte are untouched (census unchanged, §5).

## 3. The protections, and how each is implemented

**1 — Legacy scalar preservation.** An earlier Passport version kept XP
as a bare number under `tpd_career_passport_xp_v1`. The store now
resolves that scalar on every load: it becomes a `legacy` record in the
store envelope (value preserved exactly, `label: "legacy"`,
serverVerified: false, credentialAward: false — history, not new
credit). The scalar key is removed ONLY after the preserved record is
durably written; if the write fails, the scalar stands and the balance
is still accounted in memory at read time, so the displayed total never
reads less than the legacy value because of this store. If a stored
record and a still-standing scalar disagree, the total reads the higher
(the raise is persisted before the scalar is retired). The Passport
panel shows the legacy portion as a labeled line inside the total.
Before this increment the store never read the scalar at all — a legacy
learner's total would have read 0. That defect is now impossible and
regression-tested (B1–B5).

**2 — Cross-version / replay integrity.** Credit recognition is by
stable lesson identity over every recognized record format, not just
the current one. The normalizer recognizes prior-format finalized
records (identity fields `lessonId`/`lesson`/`lessonCode`/`id`; claim
fields `credit`/`xp`/`points`; finality via `type`, `finalized`, or
`status`), recomputes credit under the policy at read time, and caps
each lesson's total at exactly 1. A finalized attempt credited under a
prior format therefore finalizes at 0 when replayed after the format
change, and stacked prior claims (e.g. hub-style 25 + 30 for one
lesson) normalize to 1 — the 120→150→180 re-credit pattern cannot
occur. An explicit 0-claim record alone is a replay marker and
fabricates no credit. Prior records in storage are never rewritten;
normalization is in-memory and new events append in the current format
(C1–C6).

**3 — Failed-save handling.** `finalizePracticeAttempt` returns
`{ credit, saved, saveError }` and never throws: storage reads/writes
are guarded, and the write is a single `setItem` of the whole envelope,
so a throwing write is atomic — durable state stays byte-identical, no
event is recorded, no credit is granted. The reader shows the failure
as a visible alert with the reason and a retry act; because the failed
attempt wrote nothing, a healthy retry writes exactly one event
carrying exactly the policy's credit (D1–D4, plus the static UI
contract checks F1–F2). Before this increment `savePracticeState`
swallowed write errors silently and the reader announced "Attempt
finalized" on a save that may never have landed — that defect class is
closed.

**4 — Attempt interruption.** Nothing is written before finalize:
answers live only in the reader's component state, so a reload
mid-attempt leaves no record at all. Non-finalized trace records, if
any ever appear in storage, are ignored by the normalizer — no phantom
finalized event, zero credit — and they do not consume the lesson's
once-only credit: a later real finalize still credits 1 (E1–E2).

**Direct checks evidenced** (owner mail 1444347095438941): seeded legacy
credit unchanged (B1/B5), replay/reload (A3, C2, E2), failed write +
same-instance retry (D1–D3). Click/read/back/focus behavior and
real-browser proof are Slappy2's environment — **NOT TESTED** here, not
simulated, no claim made.

## 4. Test suite — counts before / after

- Before: **0** store tests. No suite exercised this store; the
  candidate package's 24/24 suite tests the policy in the candidate,
  not this code.
- After: **`node scripts/practice-state-harness.mjs` → 53 passed,
  0 failed, exit 0.** The battery compiles `lib/practice-state.ts`
  standalone (the repo's bundle-refunds-unit pattern) and drives it
  against a fault-injecting fake localStorage: §A standing policy
  (10 checks) · §B legacy preservation (13) · §C cross-version
  integrity (9) · §D failed-save (9) · §E interruption (3) · §F UI
  contract, static source checks (3) · harness/key setup (3).
  Section F is labeled static in the harness itself: it proves the
  feedback UI is wired to the result contract in source; the
  interactive proof belongs to Slappy2's browser pass.

## 5. Functional evidence (all first-hand, this increment)

- Practice-state harness: **53/53 PASS, exit 0** (§4).
- `node scripts/canonical-route-check.mjs` → **exit 0, ALL CHECKS
  PASSED**; census unchanged: `slots=152 bound=6 (registry 5 +
  supplemental 1) fail-closed=0 not-integrated=146`.
- `npm run build` → **exit 0** (443-route prerender as in Increment 03;
  no route added or removed by this increment).
- `tsc --noEmit` → **exit 0**. ESLint on all changed files → **clean**.
- Served smoke (production build, GATE_ENABLED=0, `next start`):
  `/academies/passport` → **200**, served HTML carries the practice
  panel ("Practice record — this device", "practice XP (local,
  unverified)", "credentialAward: false"); `/academies/EMT-M2-L01`
  (a bound lesson) → **200**, carries the finalize act.
  Save-failure path reachability, stated exactly: the failure UI is
  client-state rendered after a failed write, so it does not appear
  in served HTML; its reachability is evidenced by (a) the harness's
  D-section contract tests against the real store code, (b) the
  F-section source checks, and (c) the shipped client bundle — the
  built chunks under `.next/static/chunks/` contain the exact
  failure copy ("could not be saved on this device"), the retry
  label ("Retry saving this attempt"), and the legacy-balance label
  ("legacy balance"). Interactive exercise of the path in a real
  browser: **NOT TESTED** (standing instrument limit; Slappy2's pass).
- **Screenshots: NOT TESTED** — standing instrument limit (headless
  rendering blocked by the Hatch WebGL domain policy).

## 6. Remaining defects and next executable work

1. **Real-browser behavior of the whole practice loop** (finalize →
   Passport panel, failure alert under a genuinely full/blocked
   storage, legacy migration on a real legacy device) — NOT TESTED in
   this lane; it is Slappy2's runtime-QA pass, now with a hardened
   store and a 53-check battery behind it.
2. **146 slots await bodies** — unchanged by this increment; the
   binding pipeline stands (Increment 03 §9 carries the list).
3. **Prior-format recognition is necessarily finite**: the normalizer
   covers the field shapes named in §3.2. A future format change must
   extend the normalizer AND this battery in the same act, or the
   cross-version guarantee lapses for the unrecognized shape — the
   harness is the tripwire.
4. Carried, untouched: SAMPLE original recovery OPEN; site-map
   residuals (48, mirror gaps / launch-hidden); miss-journal storage
   seam + card route; per-engine verification; real (Supabase) auth
   NOT TESTED; FI1-M3-L04 media collision; HazOps label reconciliation
   (Eric); SME review 0/152.

**Next executable task (this lane):** unchanged from Increment 03 —
bind the next delivered bodies by hash-verified data copy as lanes
deliver them, then build the miss-journal card route from the lib
constants. The store needs no further work unless Slappy2's browser
pass finds a defect this battery cannot see.

**Crosswalk rows:** no row's state changes in this increment (the
Career Passport row stands BUILT from Increment 03; this increment
hardens its practice layer without changing its graded state), so no
CROSSWALK-ROWS-UPDATE-04 addendum is filed.

## 7. Commit + package

- Commit: on `isolated/integration-2026-12-19`, immediately after this
  report — SHA stated in the return message and in the package
  manifest (the report cannot carry its own commit's SHA).
- Package: `website-construction-increment-04-2026-12-19.zip` — the
  increment's changed source files only (no node_modules, no .next),
  with MANIFEST.sha256 inside; report + zip to Drive Gemini
  Deliveries, zip also to the Slappy2 evidence route
  (SLAPPY2-EVIDENCE- prefix).
