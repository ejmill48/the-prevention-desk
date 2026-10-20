# Finder Recheck — TDOC-2 Fixes F1/F2/F3 — 2026-10-18

**Rechecker:** independent QA lane (not the fixer). **Tree:** HEAD `f8c94fd`, verified
untouched by this recheck (only write = this file). **Build:** rebuilt from `f8c94fd`
source before probing (`npm run build` green). **Method:** my own probe suite
(`/tmp/tdoc2-recheck/probes.mjs` — fresh users, seeds, and deadlines; nothing reused
from the fixer's audit except the dev transport any HTTP client needs), my own source
reading of the fixed code, plus re-runs of the standing audits. The fixer's record was
treated as claims to test, not evidence.

**Headline:** F1 and F3 are CONFIRMED FIXED. F2 is CONFIRMED FIXED on its own cells —
but the composed cell (b)×(c) fails: **the anchored grade's run consumption destroys
the dedupe mark, so a retry of that same submission re-grades as-sent and records a
second attempt (defect RC-1, S2).** The TDOC-2 matrix may **not** be called CLOSED
until RC-1 is fixed and re-proven. Everything else in the record, including its
residuals list, checks out — with two precision notes (§5).

---

## 1. F1 — Sim deadline server-anchoring — **CONFIRMED FIXED**

My own probes against the fixed API (dev store, production build):

| Probe | Expectation | Observed |
|---|---|---|
| Mint: PUT a Sim claiming `deadlineAt = now + 10h` | clamped to the server bound | stored/returned deadline ≈ now + 7320s (bound), **not** +10h; GET returns the same clamped value |
| Edge: honest claim at now + 3600s | stored exactly | stored to the millisecond = the claim |
| Edge: claim 60s past the bound (now + 7380s) | pulled back under the bound | ahead ≈ 7320s and strictly less than the claim |
| Edge: anchor immovability — save 1 sets now + 3600s; save 2 (1.2s later) claims +10h | anchor cannot move | save 2 returns save 1's deadline **exactly**; stored value unchanged |
| Edge: no `deadlineAt`, `startedAt` 1h ago | derived anchor = startedAt + 2h | returned deadline = startedAt + 7200s to the millisecond |
| Resume: deadline now + 2700s, `secondsLeft` frozen at 9999 | remaining reads from the deadline | ≈2700s (never the frozen 9999) |
| **The exploit:** run started 3h ago (true deadline 1h past), autosave holds 2 answers (1 right, 1 wrong). POST the **full 50-question keyed set** late | grades the saved answers only | **correct = 1** — equal to the as-sent control grade of the saved pair (1), against the control proving the same keyed set scores **50/50** when graded as-sent. Pre-fix this exact shape scored 50 vs the control's 1; now the late 50 answers buy nothing |
| Anchored grade bookkeeping | one attempt; run consumed | attempts = exactly 1; subsequent GET of the run = null |
| Grace: deadline 60s past (< 120s grace), POST the full set | grades as sent (the auto-submit's legitimate round trip) | correct = 50; the saved run is **not** consumed by a non-anchored grade |

Clamp math read in source (`lib/runstate.ts` `clampSimDeadline`): earliest of the
existing anchor, the incoming claim (stored `deadlineAt`, else derived
`startedAt + SIM_TIME_LIMIT_SEC`), and `now + 7200s + 120s` slack — matches the
observed edges, including anchor immovability. Grade-side anchoring
(`app/api/grade/route.ts`): past deadline + 120s grace, the grade runs on
`answerInputsFromState(saved)` and consumes the run — matches the observed behavior,
including the untouched-order → empty-sequence semantics (unit-proven in the standing
audit's Phase 1, which I re-ran: see §4).

## 2. F2 — Submission dedupe — **CONFIRMED FIXED on its own cells; see RC-1**

| Probe | Observed |
|---|---|
| Same submission POSTed twice (in-limit Sim) | both responses **identical field-for-field**, correct = 2; attempts recorded = **1** |
| Genuinely new run (new seed + startedAt + submissionId), same user | records its own attempt (total 2); retrying *it* adds nothing (still 2) — dedupe does not eat real attempts |
| System mode, same submission twice | attempts = **1** (the machinery is mode-shared, as recorded) |

### ⚠️ RC-1 (S2) — the anchored grade burns its own dedupe mark; its retry double-grades

Reproduced in the F1 exploit probe above: after the anchored grade (attempts = 1,
run consumed), I replayed the **same submissionId with the same full keyed set**.
Result: **attempts = 2**, and the replay's response graded the POSTed set as-sent
(correct = 50).

Mechanism, read in the code: `POST /api/grade` records the attempt, then
`markRunGraded`, then — for an anchored grade — `clearRunState`. The grade mark
lives **inside the run record** (dev store `record.gradeMark`; production: the
`__gradeMark` key inside the `exam_run_state` state JSONB). `clearRunState` deletes
that record/row, so the mark dies in the same request that creates it. On the retry,
`getRunGradeMark` returns null (no row) → `duplicate = false`; the saved state is
also gone → `anchored = false`; the route grades the POSTed answers as-sent and
records a second attempt. Branch-identical in both stores.

Why this is in-scope, not a new invention: it is the matrix's own cells composed —
(b) resume/submit after the deadline × (c) the grade response is lost and the
student retries. The retry is the engine's designed behavior ("Grading didn't go
through… try submitting again" — same seed + startedAt, hence the same
submissionId). The honest engine's retry carries the run's own answers, so the
practical damage is a **second recorded attempt for one run** whose score is graded
as-sent rather than as-it-stood at the deadline (any answers entered between the
last pre-deadline autosave and the late POST would count); a forged retry can put
a 50/50 *response* on screen, though only the recorded attempts touch the student's
history — and the second one shouldn't exist. The charter's pass bar is explicit:
no cell may double-grade.

Fix direction (fixer's call, named here for the recheck): the mark must outlive
run consumption — e.g., check/write the mark against a tombstone that survives
`clearRunState`, or skip clearing when the grade was anchored until the mark can
be consulted. Any fix needs a re-probe of this exact sequence.

**Informational (S4, no verdict impact):** the mark holds only the *latest*
submission identity. Replaying run 1's submissionId *after* a newer run has been
graded records another attempt (my probe: attempts 2 → 3). The engine never does
this in its own flow (a retry belongs to the current finish, before any new run
exists); the only actor who can trigger it is the account holder replaying a stale
id, affecting only their own history. The record's F2 text ("never recorded
twice") is true of a submission while it is the run of record; this single-slot
limit is worth one line in the record's residuals when RC-1 is fixed.

## 3. F3 — Two-writer divergence hold — **CONFIRMED FIXED**

**Server half (my probes):** writer A's run (answers + TEI sets + position + dwell +
seed + writer) reads back byte-for-byte (only `updatedAt` differs — the route
re-stamps it server-side). A second writer's save, *if sent*, replaces it wholesale
(answers exactly the second set) — the store has no merge and no guard, the named
semantics. The newer run's subsequent save lands intact when the stale writer never
sends. A pre-fix writer-less save round-trips with `writer: null` (the legacy
shape).

**Engine half (source construction — proof class 3, the same limit the record
declares; Next 16 cannot hydrate under jsdom on this VM):** read
`components/QuizEngine.tsx` end to end.

- Writer identity: `tabIdRef`, minted once per engine instance (ll. 245–252),
  stamped into every save by `buildRunState` (l. 366).
- Base stamps: the resume gate adopts `mirrorStampRef` / `serverStampRef` from
  the stored copies it actually read (ll. 534, 549); each own save advances them
  (mirror write; PUT-response adoption of the server's stamp, clock offset, and
  clamped Sim deadline).
- Mirror check (ll. 407–421): before any overwrite, a mirror copy whose stamp
  moved **and** whose writer is not this tab → `enterHold()` and return — the
  overwrite never happens. `enterHold` cancels the pending debounced save
  synchronously (ll. 256–266).
- Server check (ll. 434–465): the debounced send re-reads the account copy
  first; moved stamp + foreign writer → hold; moved stamp + **own** writer (a
  save whose response was lost) → re-base, no hold.
- Hold effect: gate `"held"` replaces the entire run UI (ll. 1347–1373);
  autosave effects require `gate === "live"`, so a held tab saves nothing more.
  The panel copy is honest and matches the record: *"This run was picked up
  somewhere else… This tab has stopped saving, so nothing here can overwrite
  that newer run — and the answers in this tab are not part of it. The saved
  run is the one that counts"* — with "Reload — continue the saved run", which
  routes through the normal resume gate.

## 4. Regression — all at the record's counts

Rebuilt from `f8c94fd`, then re-ran independently:

- **runstate-audit: 79 passed, 0 failed** (62 standing + 4 Phase 1 units + 13 Phase 3) ✓
- **interruption rig: 15 passed, 0 failed** ✓
- Battery spot counts: **tei 106/106 · voucher 22/22 · account-deletion 39/39** ✓
- My probe suite: 28 expectations passed, 1 failed — the failure is RC-1 (§2),
  i.e., the suite's replay expectation exposed the defect; it is not a
  regression in any previously passing behavior.

## 5. The record's named residuals — adjudicated

1. **Pagehide flush skips the server divergence check — ACCURATE**, one
   precision: the skipping flush is the shared `flush` bound to **pagehide and
   visibilitychange→hidden** (ll. 592–608), calling `persist(true)`; the
   `immediate` path skips only the server GET re-check (ll. 434), while the
   mirror check at the top of `persist` still runs for it — exactly as the
   record says ("the mirror check still guards the same browser").
2. **Mirror-only runs keep a client clock until first server contact, with a
   disclosure line — ACCURATE.** `buildRunState` mints the Sim deadline from
   the client-side start until a PUT response's clamped `deadlineAt` is
   adopted (and GET responses anchor the tick via `serverNow` offset). The
   disclosure prints verbatim: signed-out — *"⚠ You're not signed in on this
   device — your progress is kept in this browser only."*; unreachable server
   — *"⚠ Couldn't reach the server just now — your progress is kept in this
   browser and keeps trying to sync. Nothing is lost."* (ll. 1402–1411).
3. **Grades for never-saved runs can't be deduped — ACCURATE.** Both store
   branches no-op the mark without a run record (dev `store.server.ts`
   `markRunGraded`: "no saved run — nothing to mark"; production
   `runstate.server.ts` returns early without a row), and the grade route's
   mark read degrades to null. The engine's in-flight guard exists as
   recorded: submit buttons are `disabled={submitting}` (ll. 1623, 1633) and
   the auto-submit fires once (`autoSubmittedRef`, ll. 977–978). (RC-1 is a
   different hole: there the run *was* saved — consumption deletes the mark.)
4. **Legacy saves false-hold — SAFE as stated, mechanism imprecise.** I could
   not construct the record's exact trigger ("false-hold once after a lost
   PUT response") from the source: the gate adopts a legacy copy's stamp as
   this tab's base at load (ll. 534, 549), so a static legacy save never
   diverges from its own base; and a lost PUT response whose save landed
   re-bases via the writer-match branch (ll. 452–461), not a hold. The
   false-holds I *can* construct need a nulled base stamp (e.g.,
   `discardSaved` racing an unlanded DELETE) or cross-copy stamp skew — and
   every constructed case resolves on reload, because the gate re-adopts
   stamps at load. Practical content (legacy population, one-shot, reload
   resolves) is sound; no product defect. Worth a one-line mechanism
   correction in the record when RC-1 is fixed.

## 6. Retention-audit widget-tsc flag — **CONFIRMED PRE-EXISTING**

At `f8c94fd`: the retention audit's substantive checks pass; its final
widget-tsc step fails, exit 1, with **6 × TS2591** ("Cannot find name
'process'") — `lib/auth.supabase.ts` (14,5), (14,45), (55,7), (56,7);
`lib/auth.tsx` (26,5), (26,45).

At **`83a8094`** (clean worktree, same node_modules): the audit fails with the
**identical** six errors at the identical positions. `git diff 83a8094..f8c94fd`
over `lib/auth.supabase.ts`, `lib/auth.tsx`, and `scripts/retention-audit.mjs`
is empty — the TDOC-2 pass touched none of them. The flag belongs to the
tooling lane / VM environment, exactly as the record states. Not a regression.

## 7. Verdicts

| Defect | Verdict |
|---|---|
| **F1** — Sim deadline client-asserted only | **CONFIRMED FIXED** (clamp edges, anchor immovability, grace, and the exploit reproduced: late full-set POST scores the saved 1, not 50) |
| **F2** — Retried submission double-graded | **CONFIRMED FIXED** on the plain retry path (identical responses, one attempt, both modes; new runs not eaten) — **subject to RC-1** on the anchored path |
| **F3** — Two writers silently overwrote | **CONFIRMED FIXED** (store semantics proven; engine hold verified in source: writer stamps, base-stamp checks on both copies, synchronous save-cancel, honest panel, locked run) |
| **RC-1** (new, S2) — Anchored grade consumption destroys the dedupe mark; a same-submission retry re-grades as-sent and records a second attempt | **DEFECT — open.** Fix + re-probe of the (b)×(c) sequence required |

**May the TDOC-2 matrix be called CLOSED? No — not yet.** Cells (b) and (c)
pass individually and fail composed (RC-1). When the mark survives consumption
and a finder re-probe of the composed sequence records exactly one,
saved-answers attempt across the original POST and its retry, the matrix
closes with no other outstanding items from this recheck.
