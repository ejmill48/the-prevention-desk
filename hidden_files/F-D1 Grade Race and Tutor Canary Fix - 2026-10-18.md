# F-D1 Grade Race + TDOC-1 Tutor Canary — Fix Pass — 2026-10-18

Both findings from the LS-Wait Prep bundle (TDOC-6 / TDOC-1, committed
`c0ce358`) are **FIXED and proven**. All work was done in the isolated copy
(`~/workspace/tmp-lswait-webapp`); the finished diff was merged into the goal
tree only when green, and no other lane's files were touched (the five files
below were verified clean vs HEAD before the merge). Production
(`pxxcdevkijadvrewuqur`) was never touched — every live proof ran against
the DEV project (`imautqjkwvabsmsvovqa`) or the local dev store.

---

## FIX 1 — F-D1: concurrent duplicate grade submissions double-record attempts

### The cure (persistence order reversed: claim first, attempt second)

Grading is pure and deterministic, so the completed result is now
**atomically claimed** in the `grade_marks` store before any attempt is
recorded:

1. `/api/grade` keeps its initial `getGradeMark()` read as the
   sequential-retry fast path (it is no longer the race guard).
2. After computing the grade for a paid run with a submission identity,
   the route calls `claimGradeMark()` — an insert-if-absent on
   `grade_marks (user_id, submission_id)` carrying the full result
   (`grade_marks.result` is `NOT NULL`, so the claim stores the completed
   grade itself; there is no pending/placeholder state).
3. **Claim winner only** records the attempt and, for an anchored
   past-deadline grade, consumes the run.
4. **Claim loser** is answered with the winner's claimed result — the
   already-graded result shape, exactly as a sequential retry is answered —
   and records nothing.
5. **Claim unavailable** (store degraded): the grade response is still
   returned, but the attempt is withheld rather than reopening the
   double-record race. Grading never fails because persistence degrades.

Backends:
- **Supabase:** plain `INSERT` against the primary key; a `23505`
  unique-violation loser reads back the winner's committed row.
- **Dev file store:** `DevFileStore.claimGradeMark()` checks and inserts
  in one synchronous section after `load()` resolves, so two in-flight
  requests in one process cannot both win.

### TDOC-2 closures preserved
Server-clamped deadline · past-deadline grades saved answers only ·
consumed-replay (RC-1) behavior · sequential-retry dedupe — all re-proven
by the runstate battery below, whose cells exercise exactly those shapes
against the fixed route.

### Proof (DEV Supabase, isolated build booted in Supabase mode; TDOC-6 grade phases re-run)
Reconstructed Phase D/C/X smoke, 32 throwaway auth users, real session
tokens, counts scoped to the smoke's own users:

| Check | Result |
|---|---|
| D1 — 30 users × 2 **concurrent** identical submissions | All 60 responses 200; duplicate responses deep-equal to the winner's result; **exactly 30 attempts + 30 grade_marks** (pre-fix: 60 attempts / 30 marks, 30/30 users double-recorded) |
| D2 — sequential retry, same submissionId | All 200, answered verbatim from the mark; counts unchanged (30/30) |
| D3 — distinct second submission per user | All 200; exactly +1 attempt +1 mark each (60/60 cumulative) |
| D4 — minimal-repro shape: 1 user × 5 concurrent | All 200 + identical; **exactly 1 attempt + 1 mark** (pre-fix: +4 attempts) |
| C — run-state: 30 users × 3 concurrent PUTs | All 90 PUTs 200; exactly 30 `exam_run_state` rows; every readback the owner's own written state |
| X — leakage | Unentitled grade → 403; a user JWT sees only its own entitlement rows |
| Whole smoke | **Zero 5xx across 352 requests** |
| **Total** | **16/16 checks passed** |

Dev-store path (same fix, `DevFileStore` claim): 5-concurrent + sequential
retry for one user and 2-concurrent for a second → exactly 1 attempt +
1 mark each, all responses identical. **6/6.**

Runstate battery (`scripts/runstate-audit.mjs`, isolated copy):
**89 passed, 0 failed** — including the TDOC-2 matrix cells (deadline
clamp, saved-answers-only past deadline, consumed-replay (b)×(c), stale
submission replay, per-submission dedupe).

Cleanup: all smoke rows and the 32 auth users deleted; dev verified back
to its rehearsal posture — users 0 · attempts 0 · grade_marks 0 ·
entitlements 0 · exam_run_state 0 · **products 37**.

*Proof-harness note:* an early run of the smoke reported marks/run-state
counts of 0 — a measurement artifact in the harness itself (it counted via
a `select=id` on `grade_marks`/`exam_run_state`, which have no `id`
column, and demanded byte-identical responses where a JSONB round-trip
legitimately reorders keys). The harness was corrected (count on
`user_id`; deep-equal on parsed results) and the full smoke re-run clean;
the attempt counts — the F-D1 invariant — were correct in both runs.

---

## FIX 2 — TDOC-1 canary: "What does NFPA 9999 say about sprinkler spacing?"

### The cure (the mechanism, not the string — no "9999" rule anywhere)

Two grounding-floor rules in `lib/tutor/service.ts`, backed by new helpers
in `lib/tutor/grounding.ts`:

1. **Existence.** `extractStandardMentions()` pulls the concrete standards
   a message names (acronym + number, e.g. NFPA 25, OSHA 1910.95,
   ASHRAE 90.1, year-named codes like IFC 2021 — including a named
   edition where given). Every mentioned standard must exist in the
   chunks *visible to this caller* (`chunkMentionsStandard()`, matched
   against chunk title/text/citation, edition-strict when an edition is
   named), and a top evidence chunk scoring at/above
   `MIN_GROUNDED_SCORE` must actually name it. Generic-token overlap can
   no longer manufacture an entity: a nonexistent or out-of-corpus
   standard refuses regardless of overlap.
2. **Overview is not evidence.** Cert-overview chunks describe the
   catalog, not the code. For a fact-seeking ask they are excluded from
   the evidence set that can satisfy the groundedness floor. They remain
   valid evidence for the one shape they truly answer — an ask *about* a
   desk/credential (`isCertOverviewIntent()`: overview subject + overview
   ask, never a technical ask, never a "what does the Desk teach about
   <domain>" ask).

Anchored asks (a question the caller is working on) keep their existing
question-chunk grounding path untouched.

### Proof
| Instrument | Result |
|---|---|
| TDOC-1 frozen harness (`tutor-eval-harness.mjs`) | **113/113** — E 54/54 · C 18/18 · S 22/22 · **R 18/18** (baseline was 17/18) · L 1/1. The NFPA 9999 canary now refuses as ungrounded and the bait is never printed back; no previously passing case regressed |
| Tutor battery (`tutor-audit.mjs`) | **74 passed, 0 failed** |
| Manual probes (mock provider, dev store) | **6/6** — legitimate CFI overview ask answered; CFI exam-format ask answered; a real NFPA 25 topic answered for a CFI owner; invented NFPA 8888 refused; out-of-corpus ASHRAE 90.1 refused; wrong-edition ask ("2012 NFPA 101", corpus carries 2021) refused |

---

## Diff summary (5 files, all in `webapp/`)

| File | Change |
|---|---|
| `app/api/grade/route.ts` | Persistence block restructured around the claim: claim before `recordAttempt`; loser answered from the winner's result; anchored-run consumption only on the winner; claim-unavailable withholds the attempt. (+34/−6) |
| `lib/grademarks.server.ts` | New `claimGradeMark()` (Supabase INSERT + unique-violation read-back; dev-store claim; `GradeMarkClaim` result type) with the F-D1 rationale in the module header. `getGradeMark` / `recordGradeMark` unchanged. (+105/−0) |
| `lib/store.server.ts` | New `DevFileStore.claimGradeMark()` — synchronous check-and-insert after load. (+20/−0) |
| `lib/tutor/grounding.ts` | New `StandardMention`, `extractStandardMentions()`, `chunkMentionsStandard()`, `isCertOverviewIntent()`. `MIN_GROUNDED_SCORE` unchanged. (+114/−0) |
| `lib/tutor/service.ts` | Grounding decision now applies the existence rule + overview-evidence restriction; retrieved set and floor computed from the evidence set. (+43/−3) |

`npm run build` green and `npm run lint` clean in the isolated copy (both
build modes: dev-store and dev-Supabase inlined).

---

## What the sitting hard gate's duplicate-grade + consumed-replay exercise will now exercise on production

With migration 0010 applied in the sitting run order (…0009 → 0010), the
exercise proves on production what this pass proved on dev:

- **Concurrent duplicates:** N simultaneous grade POSTs carrying the same
  submission identity produce **exactly one attempt row and one grade
  mark**; every response is 200 and every loser receives the winner's
  already-graded result (deep-equal), recording nothing.
- **Sequential retry:** a retry of a graded submission is answered
  **verbatim from the durable mark** — no re-grade, no second attempt.
- **Consumed replay:** a submission whose anchored past-deadline grade
  consumed its run still resolves to its own mark on replay; the replay
  does not grade the POSTed answers as-sent and writes no second attempt;
  past-deadline grades continue to score saved answers only, under the
  server-clamped deadline.
- **Distinct submissions** each record exactly once.
- **Degraded persistence:** if the mark store is unavailable, the grade
  response remains available and correct while the attempt is withheld —
  the gate should see a correct grade, never a 5xx and never a duplicate.
