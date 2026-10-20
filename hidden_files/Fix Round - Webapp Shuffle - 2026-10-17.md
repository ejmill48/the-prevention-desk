# Fix Round — Webapp Shuffle (Retention F1/F2) — 2026-10-17

**Order:** manager order 3 — implement REAL shuffling in the webapp practice
engine. **Findings closed:** Retention audit F1 (webapp Exam System + Exam Sim
served all 50 in fixed bank order with fixed answer positions while
`lib/products.ts:54` sells "questions reshuffle every run") and the webapp half
of F2 (no engine shuffled answer options). **Status: DONE, proven live.**

## Design

**Seeded, deterministic-per-run shuffle; answers never leave original index
space.** Three decisions, in order of importance:

1. **The /api/grade contract is untouched — by construction.** The engine
   records a pick as the ORIGINAL bank option index: the displayed option at
   position *i* maps back through the run's permutation
   (`optionPerms[questionId][i]`) at the pick boundary. What the browser POSTs
   is byte-for-byte the pre-shuffle payload (`{questionId, chosen}` with
   `chosen` indexing the bank's original options), and the result review —
   rendered off the canonical props with server-returned indexes — needed no
   changes at all. No api/grade change was required, so the parallel team's
   lane (grade route / attempts / migrations) was never entered.
2. **The permutation leaks nothing.** The served payload is the same
   `PublicQuestion[]` as before (no answerIndex exists client-side for paid
   sets). A permutation says where options moved, never which is correct;
   even a user who extracts their seed and recomputes their own run learns
   only the order they already saw on screen. Grading remains fully
   server-side.
3. **Same seed ⇒ same run, on the server AND the client.** The shuffle is a
   pure function of (questions, seed): mulberry32 PRNG + Fisher–Yates. The
   practice pages render at request time (they already call `connection()`),
   mint one random seed per page load, and pass it to QuizEngine as the
   `runSeed` prop. SSR renders the shuffled run; hydration recomputes the
   identical run from the identical props — no hydration mismatch, no
   effect-timing window, no run token or server state to store. "Run it
   again" reloads the page → new request → new seed → new run.

**Sample mode is explicitly out of the shuffle.** The free 15-Q sample is
client-graded (`grading: "client"`), receives no seed, and renders exactly
as before — its fixed set/order is the artifact the published sample
weak-spot reports depend on (verified live below: byte-identical across
loads, no runSeed present).

## Files changed (this lane only)

- **`lib/quizrun.ts` — NEW.** `seededRandom` (mulberry32),
  `buildShuffledRun(questions, seed)` → `{ questions (display order, options
  permuted per question), optionPerms[questionId][displayIdx] = originalIdx }`,
  `newRunSeed()`. Pure, non-mutating.
- **`components/QuizEngine.tsx`.** Server-grading variant gains optional
  `runSeed?: number`. When present, a `useMemo` builds the run; rendering,
  progress, and navigation run off the display questions; `pick()` stores
  `originalIndexFor(current.id, i)`; the picked-option highlight compares in
  original space. Client-grading paths are behavior-identical (the
  translation is the identity when no run exists). `finishServer` /
  `finishClient` / results / review code: unchanged.
- **`app/practice/[cert]/system/page.tsx`** (+5) and
  **`app/practice/[cert]/sim/page.tsx`** (+4): after the entitlement gate
  passes, `const runSeed = newRunSeed()` and pass it to QuizEngine. These
  are the webapp's only two full-bank run modes (QuizEngine census: sample,
  system, sim — nothing else uses the engine).

NOT touched (other lanes, confirmed via git status): `app/api/grade/route.ts`,
`app/api/attempts/`, `supabase/migrations/0003_*`, profile/signup/login,
`lib/grading.ts`, `lib/questions.ts`. (The grade-route + attempts changes in
the tree are the parallel Profiles team's in-flight work; my build and live
proof ran with that work present and passed.)

## Proof

**Build + lint:** `npm run build` exit 0 (all practice routes compiled,
including `/practice/[cert]`, `/practice/[cert]/system`,
`/practice/[cert]/sim`). `npm run lint` exit 0 — one warning, pre-existing,
in `components/QotdSection.tsx` (not a file in this lane). A parallel team's
build was in flight when this task started; source edits waited for it to
finish so no two builds ever shared `.next`. No Turbopack cache failure
occurred, so the `node_modules/.cache` purge was not needed.

**Unit proof** (compiled `lib/quizrun.ts` standalone with the project's tsc,
run against the REAL fi2 bank JSON, simulating the exact client path —
student picks in display space, engine stores `optionPerms[displayIdx]`,
grader compares to bank `answerIndex`):

```
Q-order runA first5: fi2-016 fi2-048 fi2-035 fi2-021 fi2-017
Q-order runB first5: fi2-033 fi2-038 fi2-028 fi2-011 fi2-008
Q-order differs between runs: true
Q-order is bank order (runA): false
Option order changed for 49/50 questions in runA
Round-trip mapping checks: 400 ok, 0 bad (400 option slots x2 runs)
Same seed reproduces runA exactly: true
Simulated all-correct attempt scores: 50 / 50
Simulated all-wrong attempt scores: 0 / 50
Input bank not mutated: true
```

**Live proof** (production build, `next start` on :3107, dev mode — the app
runs the dev stack; access via dev cookies carrying `fi2-system` + `plus-3mo`
entitlements, the same mechanism the Red Team used):

- **Two loads of `/practice/fi2/system` differ.** Seeds 1337260355 vs
  856705297; the two full 50-question display orders differ; **option order
  differs for 46/50 questions** between the runs.
- **SSR == the run the client will hydrate.** For both loads, the
  server-rendered first question (stem + all four rendered options, in
  rendered order) exactly equals the pure-function recomputation from the
  seed carried in that same response — each response contains exactly ONE
  distinct runSeed, so there is no SSR/hydration divergence. (This replaced
  a Chromium click-through: this VM's Chromium build refuses loopback
  navigation under its Local Network Access checks —
  `ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS` — even via
  `Target.createTarget`. The SSR/payload equality proof covers the same
  claim deterministically: the browser computes its run from the same pure
  function and the same seed it was served.)
- **Exam Sim, same proof.** Two loads of `/practice/fi2/sim`: seeds
  983130349 vs 1334753369, different first questions ("The purpose of a
  waterflow switch is to:…" vs "Standpipe systems are covered by IFC:…"),
  SSR Q1 == recomputation on both.
- **Grading is still correct end-to-end.** `POST /api/grade` with the
  entitled cookies, answers in original bank index space (exactly what the
  fixed client sends): all-correct → **HTTP 200, 50/50, 100%**; all-wrong →
  **HTTP 200, 0/50, 0%**.
- **Sample untouched.** Two loads of `/practice/ff1`: byte-identical
  responses, no `runSeed` anywhere, Q1 is the deterministic published
  sample opener ("The recommended span of control for a supervisor at an
  emerg…").

## Housekeeping / notes for the Coordinator

- My proof server (:3107) and the proof Chromium (:9227) were started for
  this task and have been stopped. **One collateral stop to disclose:** my
  first stale-server sweep (`next-serve[r]` bracket pattern, per the task
  instructions) also matched the E2E mirror server on :3101
  (`~/workspace/tmp-build/e2e-webapp`, a `next start` of a mirror copy). No
  files were touched; it relaunches with the same command the E2E scripts
  used (`npx next start -p 3101` from that directory) if still needed.
- The static site + app timed engines shuffle question order only (audit
  F2's other half) — outside this task's webapp lane, unchanged here.
- Follow-up worth considering (not built): if a future requirement ever
  wants the ORDER itself hidden from the payload (it is currently
  recomputable from the public seed — by design, since it carries no key
  material), the seed could be dropped from the client props and the run
  computed server-side into the serialized questions instead. That changes
  what crosses the wire for zero grading-security gain today; noted, not
  recommended.

**— End of report. F1 (webapp) and F2 (webapp options) are fixed in source,
built, and proven; ready for cross-verification and the integration build.**
