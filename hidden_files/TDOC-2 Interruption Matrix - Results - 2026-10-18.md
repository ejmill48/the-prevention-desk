# TDOC-2 — Exam Interruption Matrix — Results

**Run:** October 18, 2026 (evening) · **Tree:** HEAD `83a8094` + this pass's fix commit
**Charter:** TDOC-2 (Technical Digestion addendum) — a tested interruption matrix for
graded runs. Precondition RR-L15-02 (webapp server-side run persistence, migration
0008) landed earlier today; the Exam Sim runs the HARD-DEADLINE model (Eric's ruling:
`deadlineAt` rides the run state; time away is spent).
**Pass bar (from the charter):** no cell may lose answered work silently, double-grade,
resurrect an expired Sim as resumable, or show the student a state that contradicts
the copy.

---

## 1. Method and proof classes — read this first

Three proof classes, stated plainly because they are not equal:

1. **HTTP contract proofs (strongest for the server claims).** The standing
   `webapp/scripts/runstate-audit.mjs` was EXTENDED, not paralleled: a new **Phase 3**
   boots a second dev-server cycle on the dev store and plays the failure cells
   against the real API. Phase 1 gained unit checks for the new anchor helpers;
   Phases 1–2 stand unchanged at their prior counts.
2. **Client-surface characterization rig (jsdom, played).**
   `interruption_proofs.mjs` (working copy `~/workspace/tmp-build/rig/`, provenance
   copy in `hidden_files/build-tooling/`) loads the REAL static-site and app pages
   and plays interruptions against them: storage seeded mid-run, reloads, second
   instances, fake wall clocks, throttled timers.
3. **Source + contract reading for webapp ENGINE behavior.** Next 16 cannot hydrate
   under jsdom and Chromium on this VM refuses loopback — the codebase's standing
   substitute, used by every prior webapp audit. Engine-side behaviors introduced by
   this pass's fixes (divergence hold, anchored tick) are proven by their server
   halves (Phase 3) plus source construction; they were **not** browser-played. That
   limit is named wherever it applies.

**The pre-fix run matters.** Phase 3 was run BEFORE the fixes: **70 passed, 5 failed**
— the five failures are defects F1–F3 below, each with its measured proof. Post-fix:
**79 passed, 0 failed** (62 standing + 4 new Phase 1 units + 13 Phase 3 checks).

**Bank fact the matrix depends on:** the webapp Sim grades the TIMED bank
(`fi2-timed-001`…`fi2-timed-050`), not the system bank. Phase 3 grades against the
bank's own keys, read from `webapp/data/questions/fi2-timed.json`.

---

## 2. The matrix

Verdicts: **PASS** = expected behavior observed · **PASS\*** = passes with a named
residual (§5) · **N/A** = the cell's mechanism does not exist on that surface ·
**FIXED** = failed pre-fix, defect fixed in-pass, re-proven.

### Webapp — Exam Sim (PLUS, server-graded, hard deadline)

| Cell | Expected (design record) | Observed | Verdict |
|---|---|---|---|
| (a) Close mid-run, resume within limit | Run waits server-side; resume reads time from the deadline, not the frozen save | Standing audit: fresh-session resume returns the run byte-for-byte. Phase 3: a Sim 30 min from its deadline reads **~1800s remaining, not the 7000s its save froze at** | **PASS** |
| (b) Close, resume AFTER deadline | Never resumable as a live run; submits as it stands at the deadline | Resume gate offers only "Submit the run as it stands" (standing). Grading side **failed pre-fix** (F1) → **FIXED**: a grade POSTed 10 min past the deadline now grades the SAVED answers and consumes the run | **FIXED → PASS\*** |
| (c) Network drop mid-submit | The run is never spent by a grade whose response was lost; a retry records one attempt | Pre-fix: grading alone never cleared the run (held), but a **retry double-recorded (attempts = 2)** — F2. **FIXED**: same submission POSTed twice → **attempts = 1**, identical result | **FIXED → PASS\*** |
| (d) Second tab / device opens the same run | No silent loss of answered work | Store is **last-write-wins wholesale** (Phase 3, named semantics) — pre-fix the engine had no guard, so a stale tab's autosave silently erased the other writer's answers while claiming "saved to your account" — F3. **FIXED** in the engine: writer stamps + divergence **hold** (stops saving, locks the run, honest panel) | **FIXED → PASS\*** |
| (e) Server restart between save and resume | Nothing lost | Phase 3: save → kill `next start` → reboot → run read back byte-for-byte (dev store on disk) | **PASS** |
| (f) Client clock manipulation | The deadline is server-anchored; a moved device clock cannot move it | Pre-fix **FAILED**: no deadline in the PUT response; a client-minted **10-hour deadline was stored as-is**; a late grade with the full keyed set scored **50 correct vs the control's 1** — F1. **FIXED**: deadline clamped at save to earliest(existing, claim, now + 2h + 120s slack), returned and adopted by the engine; engine clock runs on server-anchored time (`serverNow` offset) | **FIXED → PASS\*** |

### Webapp — Exam System (owner, server-graded, untimed practice run)

| Cell | Expected | Observed | Verdict |
|---|---|---|---|
| (a) Close / resume | Saved run resumes intact in a fresh session | Standing audit, byte-for-byte (seed, answers, position, dwell, seconds) | **PASS** |
| (b) After deadline | No deadline exists in this mode | — | **N/A** |
| (c) Drop mid-submit | Retry cannot double-record | Same submissionId + grade-mark machinery as the Sim (mode-shared code path; Phase 3 proves the Sim instance) | **PASS\*** |
| (d) Second tab / device | No silent overwrite | Same writer-divergence hold as the Sim (mode-shared) | **PASS\*** |
| (e) Restart | Nothing lost | Same store proof as the Sim (P3(e) exercises the shared store) | **PASS** |
| (f) Clock manipulation | Untimed — the client clock carries no consequence | — | **N/A** |

### Static site + app — timed test ("Exam Sim conditions", client-only)

**Eric's open decision — NOT changed by this pass:** whether the hard deadline
extends to these modes. Measured and reported only.

| Cell | Observed (played, rig 15/15) | Verdict |
|---|---|---|
| (a) Close / reload mid-run | The timed run exists **only in page memory**: 3 answers in, localStorage holds NO timed-run state; reload restores nothing and offers no resume. The copy promises none — consistent. (Practice-mode runs on the same pages DO autosave; see Lab row.) | **PASS** (no promise made or broken) — S4 named: total forfeiture on refresh |
| (b) After "deadline" | No deadline mechanism exists; the mode's model is the disclosed PAUSE (copy: "A paused Exam Sim counts as practice, not measurement" · "⏸ Paused — the clock is stopped" · pause noted on the result) | **N/A** — Eric's decision |
| (c) Network drop | The timed page issues **no fetch/XHR at all** (rig-proven); grading is local. Immune by construction | **PASS** |
| (d) Second tab | Two tabs run **independently**; no answered work is lost. Shared piles merge: the miss pile unions both tabs' misses; the per-cert autopsy snapshot is **last-finisher-wins** (named semantics) | **PASS** |
| (e) Server restart | No server in the run path | **N/A** |
| (f) Clock manipulation | The Sim clock is a **pure tick counter**: a +1h device-clock shift moves it **0s** (device clock is simply never read). Under 10× timer throttling, **600s of wall time counts 540s** — and the stretch is **never recorded as a pause** (`tpauses` stays 0), so a throttled/backgrounded run's result carries no mark of the lost minute | **PASS** on clock immunity; **S3 measurement for Eric's open decision** (unmarked tick-stretch) |

### Practice runs — the Lab drill layer (static surface played)

| Cell | Observed | Verdict |
|---|---|---|
| (a) Close / refresh mid-drill | The drill autosaves `pd_lab_run_v1:ladder` on **every answer**; refresh resumes with the honest line "Resumed where you left off"; the queue head matches the saved run | **PASS** |
| (b)/(f) Timed Lab resume | A resumed Timed Lab run restarts its clock at the **full 90s** — the queue resumes, the clock does not. The drill's own copy frames pace as "a habit, not a verdict" | **PASS\*** — S4 named |
| (d) Second tab, same drill | Not separately exercised; by construction both tabs share one autosave key and each answer overwrites the whole state (last writer wins per write). No server copy exists to diverge from | **S4 observation** (§5) |

---

## 3. Defects found and fixed in-pass (all S2)

### F1 — The Sim's "hard deadline" was client-asserted only (S2)
**Pre-fix proof (Phase 3, first run):** the PUT response carried no deadline; a
client-minted deadline 10 hours out was stored verbatim; a grade POSTed 10 minutes
after the deadline with the full keyed answer set scored **late.correct = 50** against
the control run's **1**. The copy ("a hard deadline that keeps running while you're
away… the run submits itself, with whatever you've answered") was true of the honest
client and false against the API.
**Fix:** the deadline is now anchored where the claim is made —
- `PUT /api/runs` clamps a Sim save server-side: stored deadline = earliest of the
  run's existing anchor, the incoming claim (or `startedAt + limit` derived), and
  **now + 2h + 120s slack** (`clampSimDeadline`, `lib/runstate.ts`); the clamped value
  returns in the response and the engine adopts it.
- `POST /api/grade`: for a Sim whose saved, server-clamped deadline passed beyond a
  **120s grace window** (the auto-submit's legitimate round trip), the grade runs on
  the **saved answers** (`answerInputsFromState`, mirroring the engine's own input
  construction, including its untouched-order semantics), records once, and consumes
  the saved run.
- The engine's Sim clock now runs on **server-anchored time**: `/api/runs` responses
  carry `serverNow`; the engine keeps the offset and the tick, the resume math, and
  the saved `secondsLeft` snapshot all consume the anchored now.
**Post-fix proof:** clamp pulls the 10-hour claim back to the bound; the stored
deadline is the clamped one; the late grade scores the saved answers (**1**, = the
control), records **exactly one** attempt, and the run is gone afterward.

### F2 — A retried submission double-graded (S2)
**Pre-fix proof:** the same submission POSTed twice recorded **attempts = 2** — a
double-click, or the natural retry after a grade response dies with a dropped
connection, wrote two graded attempts for one run.
**Fix:** the engine sends one **submission identity per run** (`seed | startedAt`,
reused across every retry of that finish). The server keeps a **grade mark** per run —
stored OUTSIDE the client-owned state shape (dev store field; a `__gradeMark` key
inside the Supabase state JSONB) so no client save can forge or erase it, and both
save paths preserve it across replacement. A grade whose identity matches the mark is
recomputed and returned but **never recorded twice**.
**Post-fix proof:** two POSTs, one submissionId → **attempts = 1**, identical results.

### F3 — Two writers silently overwrote each other (S2)
**Pre-fix proof:** the store replaces a run wholesale (Phase 3 (d), last-write-wins —
the named semantics). The engine autosaved blindly: tab B, opened before tab A's
newer work, would overwrite A's answers on its next autosave while its sync line
claimed "saved to your account." Answered work lost, silently — a pass-bar violation.
**Fix (engine):** every save carries a **writer id** (per engine instance). Each tab
remembers the `updatedAt` stamp its work is based on (mirror + server). Before
overwriting, persist checks: a stored copy whose stamp moved **and** whose writer is
a different tab → the tab **holds**: pending saves cancel, the run locks, and an
honest panel renders — "This run was picked up somewhere else… this tab has stopped
saving… the answers in this tab are not part of it" — with a reload that continues
the saved run through the normal resume gate. The debounced server send re-checks
against the account copy before writing; a writer-match with a newer stamp (this
tab's own save whose response was lost) simply re-bases. The pagehide flush skips
the server re-check (chained fetches don't survive unload) — the mirror check still
guards the same browser; named as a residual.
**Proof class:** server half by Phase 3 (store semantics + stamps in the contract);
engine half by source construction (proof class 3, §1).

---

## 4. What did NOT need fixing

- **Grading never cleared a saved run** (pre-fix and post-fix): a grade POST leaves
  the save intact, so a run survives a submission whose response was lost — the (c)
  cell's base property held from the start; only its retry half (F2) failed.
- **Server restart** loses nothing on the dev store (P3(e)); the production store is
  Supabase Postgres — the sitting's hard gate re-proves persistence there.
- **Static/app timed modes are clock-immune by construction** (tick counters; the
  device clock is never read) — manipulation gains nothing there; their honest limit
  is throttle-stretch, not clock fraud.
- **The static timed copy tells the truth** about its own model: no resume promise,
  the pause disclosed in-line and noted on the result.

---

## 5. Residuals — named, with severities

1. **Pagehide flush skips the server divergence check** (F3 scope). A dying tab's
   final flush is its own newest work; the simultaneous-close-two-tabs edge is
   accepted. Same-browser closes are still mirror-guarded.
2. **Mirror-only runs keep a client clock until first server contact** (signed-out
   or unreachable). The sync line already discloses local-only state; the first
   successful save clamps and anchors.
3. **A grade for a run that never reached the server cannot be deduped** — there is
   no saved run to carry the mark. The engine's own in-flight guard still prevents
   the double-click case client-side.
4. **Legacy (pre-fix) saves carry no writer id** and can false-hold once after a
   lost PUT response; one reload resolves it. All post-deploy saves carry a writer.
5. **Static/app timed: throttle-stretch is unmarked (S3)** — 600s wall → 540s
   counted under 10× throttling, `tpauses` stays 0, the result shows no sign.
   Feeds Eric's open hard-deadline decision for these modes; **not changed**.
6. **Static/app timed: refresh = total forfeiture (S4)** — no promise made or
   broken; the webapp pattern exists if Eric wants parity.
7. **Lab Timed resume resets its 90s clock (S4)** — queue honest, clock generous;
   the drill's copy frames pace as habit, not verdict.
8. **Lab two-tab same-key race (S4, construction reading, not exercised)** — one
   shared autosave key, whole-state writes; two simultaneous tabs on one drill
   interleave last-writer-wins.

---

## 6. Verification

- `npm run build` — green · `npm run lint` — clean (HEAD was clean; this pass keeps
  it clean).
- **runstate-audit: 79 passed, 0 failed** (62 standing + 4 new Phase 1 units +
  13 Phase 3 checks). Pre-fix Phase 3 run: 70 passed / 5 failed (F1 ×3 checks,
  F2 ×1, anchored-consume ×1) — the failure set is exactly F1–F3's blast radius.
- **Client rig: 15 passed, 0 failed.**
- **Standing battery at counts:** tei **106** · tutor **74** · voucher **22** ·
  deletion **39** · tierfix **38** · profile-library **76** · rank10 **60** ·
  missdeck **ALL GREEN** · trustfix **ALL GREEN**.
- **Retention audit:** its substantive checks pass; its final widget-tsc step fails
  with TS2591 (`process` name) over `lib/auth*` — **identical at HEAD `83a8094`**
  (verified by stash comparison), a pre-existing VM environment quirk in files this
  pass never touched. Not a regression; flagged for the tooling lane.
- **Static pipeline:** `build_all.py` **BUILD OK**; app tests **129/129**.

## 7. Files changed

- `webapp/lib/types.ts` — `writer` on run state; `gradeMark` on the stored record.
- `webapp/lib/runstate.ts` — Sim limit/slack/grace constants, `clampSimDeadline`,
  `answerInputsFromState`, `writer` through sanitize.
- `webapp/lib/runstate.server.ts` + `webapp/lib/store.server.ts` — server-owned
  grade mark (get/mark, preserved across saves on both store branches).
- `webapp/app/api/runs/route.ts` — Sim deadline clamp at save; `serverNow` +
  `deadlineAt` in responses.
- `webapp/app/api/grade/route.ts` — submission dedupe; post-deadline anchored
  grading on saved answers; run consumption.
- `webapp/components/QuizEngine.tsx` — writer stamps, base-stamp tracking, clock
  offset + anchored tick/resume/snapshot, divergence hold + panel, submissionId.
- `webapp/app/practice/[cert]/sim/page.tsx` — Sim limit single-sourced from
  `SIM_TIME_LIMIT_SEC`.
- `webapp/scripts/runstate-audit.mjs` — Phase 1 anchor units + Phase 3 (the matrix's
  server half).

**Governance note:** per the standing cycle, this fix pass goes to a finder recheck
before the matrix is called closed.

---

## 8. RC-1 addendum — the grade mark outlives run consumption (Oct 18, 2026)

**Defect (finder recheck, S2):** F2's dedupe mark lived inside the run
record (dev `gradeMark` field; production `__gradeMark` in the
`exam_run_state` state JSONB). The anchored past-deadline grade records
the attempt, writes the mark, then `clearRunState` deletes the record —
the mark died in the same request that created it. Replaying the same
submissionId afterwards (the ordinary path: late submit past deadline
+ grace → grade response lost → the engine's designed retry) recorded
a SECOND attempt and graded the POSTed set as-sent (recheck replay:
correct = 50). Cells (b) and (c) passed alone and failed composed; the
charter's pass bar forbids any double-grade.

**Fix — the mark moved to a store whose lifetime is independent of
the run row** (`lib/grademarks.server.ts`, new):
- Keyed by submission identity — (user, submissionId), the F2
  identity (`seed | startedAt`) — and holding the **recorded
  GradeResult**. A replay is answered with the recorded result
  verbatim (a truthful already-graded response carrying the recorded
  outcome) and records NO new attempt, in both modes (Sim + System
  share the machinery, as before).
- Production: `public.grade_marks` — **migration 0010** (this pass's
  only schema change; see the migration note below). Dev: a
  `gradeMarks` collection in the JSON file store. Account deletion:
  production cascades from `auth.users` (0010's FK, the 0008 posture);
  the dev deletion purge removes the marks and reports them
  (`gradeMarksRemoved`).
- Keying is **per submission, not one-per-user**: the recheck's S4
  observation (the old mark held only the LATEST identity; a stale
  replay after a newer run graded re-recorded) is retired — per-
  submission storage made it free, and the audit now proves a stale
  identity still resolves to its own recorded result.
- Side effect, stated plainly: **residual §5.3 is retired for
  submissions that carry an identity.** The old mark needed a saved
  run to ride on ("no saved run — nothing to mark"); the durable
  store does not, so a grade for a never-saved run now dedupes too
  (audit-proven). What remains of §5.3: a grade with NO submissionId
  still has nothing to key on — the engine always sends one for paid
  runs, and its in-flight guard still covers the double-click case.
- The old machinery is removed, not bypassed: `getRunGradeMark` /
  `markRunGraded` and the `__gradeMark` JSONB merge in
  `saveRunState` are gone from both store branches; the grade route
  now checks the durable mark first (a duplicate short-circuits the
  anchored re-grade entirely and returns the recorded result) and
  writes it after recording, before any consumption.

**Sequence matrix — all covered, audit-gated** (`runstate-audit.mjs`
Phase 3 gained 10 RC-1 units; the cells stay in the standing audit):
- (late grade → response lost → retry) — the recheck's exact (b)×(c)
  replay rebuilt: expired Sim, autosave holding 2 answers (1 right,
  1 wrong), late POST of the full keyed set + submissionId → anchored
  grade scores the saved set (**correct = 1**), run consumed; replay
  of the same submissionId + same full set → **the recorded result
  verbatim (correct = 1, not 50), attempts stays 1**. A disk check
  proves the mark sits in its own `gradeMarks` collection while the
  consumed run row is gone.
- (on-time grade → consume → retry) — System mode: grade with a
  submissionId, the client's success path DELETEs the run, retry →
  recorded result verbatim, attempts delta exactly +1 across the
  whole sequence.
- (grade → new run same user → its retry still dedupes) — the new
  run records its own attempt (2 total) and its retry resolves to its
  own mark.
- (stale-id replay after a newer run) — the (dbl) cell's identity
  replayed after the newer run graded → its own recorded result
  (correct = 2), no new attempt.
- (never-saved run) — grade + retry with no run ever saved → one
  attempt, recorded result on retry.

**Discrimination proof (the new cells fail on the pre-fix code):**
with the fix stashed (audit cells kept), the same Phase 3 run scored
**83 passed / 6 failed**, and the failures are exactly RC-1's blast
radius at the recheck's own numbers — replay correct = **50**
(as-sent), composition attempts = **2**, System grade+clear+retry
attempts 1 → **3**, stale replay attempts = **3**, never-saved
attempts = **2**, and no `gradeMarks` collection on disk. Restored:
**89 passed, 0 failed** (62 standing + 4 Phase 1 + 13 Phase 3 + 10
RC-1). The cells that pass on both versions are the ones the recheck
already adjudicated sound (the anchored grade itself; F2's plain
retry while the run lives).

**Migration note:** `webapp/supabase/migrations/0010_grade_marks.sql`
is the next migration number. It **joins the sitting run order after
0009** (…0007 → 0008 → 0009 → 0010) and was **dev-verified only —
NOT run against production**. Until 0010 is applied, production
grade-mark reads degrade to null and writes log-and-skip: grading
never fails, but submission dedupe is unavailable — the sitting
order is therefore part of this fix, and the hard gate should
exercise a duplicate grade (and a consumed-submission replay) on
production after 0010 lands.

**Record correction (owed from the recheck §5.4):** residual §5.4's
mechanism was imprecise. The resume gate adopts a legacy copy's stamp
as this tab's base at load, so a static legacy save never diverges
from its own base, and a lost PUT whose save landed re-bases via the
writer-match branch rather than holding. The constructible
false-holds need a nulled base stamp or cross-copy stamp skew, and
every case resolves on reload. The residual's practical content
(legacy population, one-shot, reload resolves) stands.

**Files changed:** `webapp/lib/grademarks.server.ts` (new) ·
`webapp/supabase/migrations/0010_grade_marks.sql` (new) ·
`webapp/app/api/grade/route.ts` (durable-mark flow) ·
`webapp/lib/runstate.server.ts` (in-run mark + JSONB merge removed) ·
`webapp/lib/store.server.ts` (gradeMarks collection; in-run mark
removed; deletion purge) · `webapp/lib/types.ts` (`GradeMarkRecord`;
`ExamRunStateRecord.gradeMark` removed) ·
`webapp/scripts/runstate-audit.mjs` (Phase 3 RC-1 cells).

**Verification:** `npm run build` green · `npm run lint` clean ·
**runstate-audit 89/89** · battery at standing counts — tei **106** ·
tutor **74** · voucher **22** · deletion **39** · tierfix **38** ·
profile-library **76** · rank10 **60** · missdeck **ALL GREEN** ·
trustfix **ALL GREEN** · static pipeline **BUILD OK**, app tests
**129/129**. Retention audit: substantive behavior unchanged; its
final widget-tsc step fails with the same 6 × TS2591 over `lib/auth*`
the recheck confirmed identical at `83a8094` and `f8c94fd` —
pre-existing VM environment quirk in files this pass never touched,
still the tooling lane's.

**Governance note:** per the standing cycle, this fix goes to a
finder recheck — a re-probe of the composed (b)×(c) sequence against
the durable mark — before the TDOC-2 matrix is called CLOSED.
