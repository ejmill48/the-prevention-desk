import { NextResponse } from "next/server";
import { isCertSlug } from "@/lib/certs";
import { gradeAttempt } from "@/lib/grading";
import { getServerAccess } from "@/lib/entitlements.server";
import { recordAttempt } from "@/lib/attempts.server";
import { durationFromDwell } from "@/lib/memberdata";
import { sanitizeAnswerInput } from "@/lib/tei";
import { clearRunState, getRunState } from "@/lib/runstate.server";
import { claimGradeMark, getGradeMark } from "@/lib/grademarks.server";
import {
  SIM_GRADE_GRACE_SEC,
  SIM_TIME_LIMIT_SEC,
  answerInputsFromState,
  deadlineOf,
} from "@/lib/runstate";
import type { AnswerInput, GradeMode, GradeResult } from "@/lib/types";

/**
 * Server-side grading for paid sets (Exam System + Exam Sim) — and the free
 * sample, for a uniform result shape. The bank, including every answer key,
 * never leaves the server; the client submits choices and receives scores,
 * a per-domain breakdown, and a post-attempt review.
 *
 * POST { cert, mode: "sample" | "system" | "sim",
 *        answers: [{ questionId, chosen }] }
 * TEI items submit their shape instead of `chosen`:
 *        answers: [{ questionId, selected: number[] }]   (multi)
 *        answers: [{ questionId, order: number[] }]      (order)
 * All entries pass through lib/tei.ts sanitizeAnswerInput — the wire is
 * never trusted, and a payload carrying TEI fields for a single-answer
 * item (or vice versa) grades by the item's own type only.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { cert, mode, answers, dwell, submissionId } = (body ?? {}) as {
    cert?: unknown;
    mode?: unknown;
    answers?: unknown;
    dwell?: unknown;
    submissionId?: unknown;
  };

  if (typeof cert !== "string" || !isCertSlug(cert)) {
    return NextResponse.json({ error: "Unknown certification." }, { status: 400 });
  }
  if (mode !== "sample" && mode !== "system" && mode !== "sim") {
    return NextResponse.json({ error: "Unknown grading mode." }, { status: 400 });
  }
  if (mode === "sim" && cert !== "fi2") {
    return NextResponse.json({ error: "The Exam Sim exists for Fire Inspector II only." }, { status: 400 });
  }
  if (!Array.isArray(answers)) {
    return NextResponse.json({ error: "answers must be an array." }, { status: 400 });
  }
  // The largest banks hold 150 questions (FF-I and EMT, since Oct 18,
  // 2026); a payload far beyond that is malformed or abusive, and grading cost
  // should never scale with it.
  if (answers.length > 200) {
    return NextResponse.json({ error: "Too many answers." }, { status: 400 });
  }

  // The paid banks' answer keys live behind this route: gradeAttempt returns
  // the correct index + explanation for EVERY bank question, so grading a
  // paid mode without the matching entitlement would hand out the whole key
  // to anyone who can POST. The page gates are not a boundary — this check
  // is. It mirrors the page predicates exactly (canSystem / canSim), so no
  // legitimate flow changes. (P7 audit, Oct 16, 2026.)
  // One access read serves both the paid-mode gate below and the attempt
  // persistence after grading (Step 0: a signed-in user's graded runs are
  // recorded so the profile can show real diagnostics and the tutor has a
  // record to read).
  const access = await getServerAccess();
  if (mode === "system" || mode === "sim") {
    const allowed = mode === "sim" ? access.canSim() : access.canSystem(cert);
    if (!allowed) {
      return NextResponse.json(
        { error: "This practice set requires the matching purchase or PLUS." },
        { status: 403 },
      );
    }
  }

  const clean: AnswerInput[] = answers
    .map((a) => sanitizeAnswerInput(a))
    .filter((a): a is AnswerInput => a !== null);

  // TDOC-2 — two server-side guarantees for the paid run shapes:
  //
  // (1) NO DOUBLE-GRADE. The engine sends one submission identity per
  // run (seed | startedAt), reused across retries. The first grade of
  // a submission records its result as a DURABLE MARK
  // (lib/grademarks.server.ts — its own store, keyed by the
  // submission identity, independent of the run record's lifetime).
  // A retry finds the mark and is answered with the RECORDED result
  // verbatim — never re-graded, never recorded again. The mark's
  // independence is the RC-1 repair: the anchored grade below
  // consumes the run in the same request that writes the mark, and
  // F2's original mark, stored inside the run record, died with it —
  // a retry then re-graded the POSTed answers as-sent and wrote a
  // second attempt (the matrix's (b)×(c) composition).
  //
  // F-D1 closes the remaining simultaneous-request window: computing
  // a grade is pure, so the completed result is atomically CLAIMED
  // in the grade-mark store before any attempt is recorded. Only
  // the claim winner records the attempt (and consumes an anchored
  // run); a concurrent loser is answered from the winner's claimed
  // result. The initial read below remains the sequential-retry fast
  // path — it is no longer the race guard.
  //
  // (2) THE SIM'S DEADLINE IS ANCHORED HERE, not merely asserted by
  // the client. If the run's saved state exists and its (server-
  // clamped) deadline passed beyond the grace window, the grade runs
  // on the SAVED answers — the run as it stands at its deadline —
  // and the saved run is consumed. Answers a late POST adds are not
  // graded. Within the grace window the POST grades as sent (the
  // auto-submit fires at the deadline; its round trip is legitimate).
  const subId =
    typeof submissionId === "string" && submissionId.length > 0 && submissionId.length <= 120
      ? submissionId
      : null;
  const paidRun = access.user && (mode === "system" || mode === "sim");
  let duplicate = false;
  let recordedResult: GradeResult | null = null;
  let effectiveAnswers = clean;
  let effectiveDwell: unknown = dwell;
  let anchored = false;
  if (paidRun && access.user) {
    if (subId) {
      recordedResult = await getGradeMark(access.user, subId);
      duplicate = recordedResult !== null;
    }
    if (!duplicate && mode === "sim") {
      const saved = await getRunState(access.user, cert, "sim");
      if (saved) {
        const deadline = deadlineOf(saved, SIM_TIME_LIMIT_SEC);
        if (deadline !== null && Date.now() > deadline + SIM_GRADE_GRACE_SEC * 1000) {
          effectiveAnswers = answerInputsFromState(saved)
            .map((a) => sanitizeAnswerInput(a))
            .filter((a): a is AnswerInput => a !== null);
          effectiveDwell = saved.dwell;
          anchored = true;
        }
      }
    }
  }

  let result = recordedResult ?? gradeAttempt(cert, mode as GradeMode, effectiveAnswers);
  // Persist for the signed-in user (anonymous sample grading stays
  // unpersisted — there is no one to attach the row to). Best-effort:
  // recordAttempt logs its own failures and never throws, so the grade
  // response below is exactly the contract clients already consume.
  if (access.user) {
    // VDOC-1: the attempt also carries the run's measured practice
    // time when the client sent the engine's dwell map — computed
    // here from graded ids only (lib/memberdata.durationFromDwell),
    // capped per question and per run. No dwell → no duration: the
    // row stays unmeasured and never enters the practice-time sum.
    const durationSeconds = durationFromDwell(
      effectiveDwell,
      new Set(result.review.map((r) => r.questionId)),
    );
    let shouldRecordAttempt = !duplicate;
    if (!duplicate && paidRun && subId) {
      const claim = await claimGradeMark(
        access.user,
        result.cert,
        mode as "system" | "sim",
        subId,
        result,
      );
      if (claim.status === "existing") {
        // Concurrent duplicate: the claim winner owns the one attempt
        // record and any anchored-run consumption. Answer from its
        // recorded result, exactly as a sequential retry would.
        result = claim.result;
        duplicate = true;
        shouldRecordAttempt = false;
      } else if (claim.status === "unavailable") {
        // The claim is the race guard. If it cannot be established,
        // return the earned grade but do not write an attempt that a
        // simultaneous request could duplicate.
        shouldRecordAttempt = false;
      }
    }
    if (shouldRecordAttempt) {
      await recordAttempt(access.user, result, durationSeconds);
      if (anchored) {
        // The anchored grade consumed the run: its save is spent, so
        // nothing about it can be resumed or re-graded later.
        await clearRunState(access.user, cert, "sim");
      }
    }
  }
  return NextResponse.json(result);
}
