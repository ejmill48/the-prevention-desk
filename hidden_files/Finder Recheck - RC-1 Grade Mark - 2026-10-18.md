# Finder Recheck — RC-1 Durable Grade Mark — 2026-10-18

**Scope:** spot-recheck of the RC-1 fix (TDOC-2 addendum §8) at HEAD `fb1e201`.
Read-only QA: no tree code touched; HEAD and tree verified unchanged after the
probes (dev DB backed up and restored by the probe script). Evidence class:
my own independent HTTP probes (fresh users, fresh seeds, own server boot on
port 3127 against the dev store — `/tmp/rc1-probe.mjs`, 19 assertions), source
reading, a Supabase connector read of production, and my own run of the
standing audit.

---

## 1. The composed (b)×(c) sequence — REPROBED, HOLDS

The exact sequence that broke F2, rebuilt with fresh values (user
`rc-a-*@recheck.local`, seed **424201**, autosave holding 2 answers — timed-001
keyed right, timed-002 deliberately wrong; deadline 600s past; startedAt 3h ago):

- Late grade POST with the **full 50-question keyed set** + submissionId
  `424201|<startedAt>`: anchored grade — **correct = 1** (the saved partial set
  governed; an as-sent grade would be 50). The run row was consumed
  (subsequent GET state = null).
- **Replay of the same submissionId** (the lost-response retry): HTTP 200 with a
  body **byte-identical to the recorded first result** (full-body JSON equality,
  including review and domains), correct still **1**, attempts still **1**.
- A second replay carrying *different* answers: still the recorded result,
  still 1 attempt.
- On disk afterward: the mark sits in the store's own `gradeMarks` collection
  (user + submissionId + recorded result with correct = 1) while the user's
  consumed sim run row is gone — the mark's lifetime is independent of the run
  row, as claimed.

*Probe note (my assertion, not a defect):* my probe initially asserted
`total === 2` for the anchored result and flagged one FAIL — `total` is **50**
because `lib/grading.ts` sets `GradeResult.total = bank.length` for every Sim
grade, by design; `correct` is the discriminating field and it is 1. The
audit's own RC-1 cells key on `correct` for the same reason. No behavior issue.

## 2. Neighboring cells — ALL HOLD

- **System mode, on-time grade → client DELETEs the run → retry** (fresh user,
  seed 515001): retry returns the recorded result verbatim; exactly **+1**
  attempt across the whole sequence.
- **Genuinely new run, same user** (seed 424202, in-limit): grades its own
  answers (correct = 2), records its **own** attempt (user total 2), and its
  own retry dedupes.
- **Stale identity after the newer run graded:** replaying the cell-1
  submissionId after cell 3 graded returns **cell 1's recorded result**
  (correct = 1, full-body equal), records nothing (attempts stay 2) — the
  per-submission keying retired the old single-slot limit, as claimed.
- **Never-saved run** (fresh user, no run ever PUT): grade + retry → one
  attempt, recorded result on retry. Residual §5.3's retirement is real for
  submissions carrying an identity.
- **Per-user keying (extra probe):** a fourth user POSTing user A's
  submissionId with its own (both-right) answers was **not** answered with
  A's mark — it graded its own answers (correct = 2) and recorded its own
  attempt. Marks do not leak across users.

## 3. Storage claims — VERIFIED IN SOURCE

- `lib/grademarks.server.ts`: keyed **(user, submissionId)** in both branches
  (dev collection lookup; production `grade_marks` select/upsert with
  `onConflict: "user_id,submission_id"`); reads degrade to null, writes log
  and never throw — as documented.
- `app/api/grade/route.ts`: the durable mark is checked **before** any grading
  (`getGradeMark` precedes the anchored-save read; a duplicate skips the
  anchored re-grade entirely and the recorded result is returned), and on a
  fresh grade the mark is written (`recordGradeMark`) **after** `recordAttempt`
  and **before** the anchored `clearRunState` consumption — the ordering the
  fix depends on.
- Old machinery is **removed, not bypassed**: `getRunGradeMark` /
  `markRunGraded` — **0 occurrences** in lib/app/components/scripts;
  `__gradeMark` survives only as a historical mention inside the new file's
  header comment; `lib/runstate.server.ts` carries no grade-mark code;
  `ExamRunStateRecord.gradeMark` is gone from `lib/types.ts` (the new
  `GradeMarkRecord` type stands at types.ts:299).
- **Migration 0010** (`webapp/supabase/migrations/0010_grade_marks.sql`):
  `primary key (user_id, submission_id)` · `user_id … references auth.users
  (id) on delete cascade` · mode CHECK · **RLS enabled with no policies** —
  the posture claimed, identical to 0008's.
- **Account deletion covers grade_marks on both branches:** production via
  the 0010 FK cascade off the `auth.admin.deleteUser` in
  `lib/account.server.ts`; dev via `applyDevDeletion` in
  `lib/store.server.ts`, which filters the `gradeMarks` collection and
  reports `gradeMarksRemoved`.

## 4. Production — migration 0010 has NOT been applied

Read-only check through the Supabase connector (Management API GET):
project list confirms production `pxxcdevkijadvrewuqur` ("The Prevention
Desk", us-east-1, ACTIVE_HEALTHY); `GET /v1/projects/pxxcdevkijadvrewuqur/
database/migrations` returns an **empty list** — no migration 0010 (and no
0010-era entry of any kind) is recorded against production.

Scope stated plainly: that endpoint reports the Management API's migrations
tracker; the sitting record shows 0001–0009 were applied as raw SQL, which
this tracker does not list either (hence the empty list), so this read proves
"0010 was not applied through the migration system and nothing in the tracker
contradicts the record" rather than a direct table census — a direct census
is not available through the connector's GET-only read surface, and no
production keys exist on this machine to probe PostgREST with (by design).
Nothing found suggests the table exists in production. The addendum's own
posture stands as the operative fact: 0010 joins the sitting run order after
0009, and until it lands, production dedupe degrades (grading unaffected).

## 5. Regression spot

My own run of the standing audit at this HEAD: **runstate-audit 89 passed,
0 failed** (62 standing + 4 Phase 1 + 13 Phase 3 + 10 RC-1) — the claimed
count reproduces exactly.

---

## Verdict

**RC-1 CONFIRMED FIXED.** The composed (b)×(c) sequence that re-graded a
consumed submission now returns the recorded result verbatim with attempts
pinned at 1, on fresh users/seeds in my own probes; the neighboring cells
hold; the durable mark's storage, ordering, removal of the old machinery,
RLS posture, and deletion coverage all verify in source; migration 0010 is
not in production.

**The TDOC-2 interruption matrix is CLOSED.**
