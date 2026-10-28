import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { createLetter, getInterview, getRun, saveInterview, updateRun } from "@/lib/gethired.server";
import { scoreInterview, type InterviewAnswer } from "@/lib/gethired";
import { NOT_TAKEN_TEXT, buildReadout, drawnSix, parseSession, runFactsFor, sanitizeInterviewAnswers } from "@/lib/gethired-interview";
import { generateInterviewCommentary } from "@/lib/gethired-commentary.server";

/**
 * Submit the scored interview (Wave 2b, §3.6/§3.5).
 * Scoring is scoreInterview ONLY — deterministic, rubric-published,
 * band-invariant to any AI. Commentary, when a provider serves, is
 * generated AFTER scoring, stored separately from the result (in
 * the session object inside questionsJson, never in resultJson), and
 * can never change the outcome. An expired submit closes as
 * not-taken and is never scored late. Advance ⇒ the conditional
 * practice OFFER letter (kind offer, revealAt = now — interview
 * readouts are instant, §3.5) and run status offer_issued via
 * updateRun (the server seam's patch surface DOES carry status, so
 * no derivation workaround is needed). Hold / Not Selected ⇒ the
 * interview is stored; the run is otherwise unchanged, and in every
 * case the hiring band is never rewritten.
 */
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) return fail("Sign in to submit your interview.", 401);
  let body: Record<string, unknown> = {};
  try { body = (await request.json()) as Record<string, unknown>; } catch { return fail("Invalid JSON body.", 400); }
  const runId = typeof body.runId === "string" ? body.runId : "";
  if (!runId) return fail("runId is required.", 400);
  const run = await getRun(access.user, runId);
  if (!run) return fail("That run was not found.", 404);
  const interview = await getInterview(access.user, runId);
  const session = interview ? parseSession(interview.questionsJson) : null;
  if (!interview || !session) return fail("No interview session exists for that run.", 404);
  if (session.status === "submitted") return fail("This interview is already submitted.", 409);
  if (session.status === "not_taken" || new Date(session.expiresAt).getTime() <= Date.now()) {
    if (session.status === "open") {
      await saveInterview(access.user, { runId, questionsJson: { ...session, status: "not_taken" }, answersJson: interview.answersJson, resultJson: interview.resultJson, id: interview.id });
    }
    return NextResponse.json({ ok: true, notTaken: true, outcomeText: NOT_TAKEN_TEXT, hiringBandUnchanged: true, finalBand: run.finalBand ?? null });
  }
  const closingChoiceId = typeof body.closingChoiceId === "string" ? body.closingChoiceId : undefined;
  const six = drawnSix({ seed: session.seed, questions: session.questions, closingOptions: session.closingOptions, closingFamily: session.closingFamily }, closingChoiceId);
  const submitted = sanitizeInterviewAnswers(body.answers, new Set(six.map((q) => q.id)));
  if (!submitted) return fail("Those answers did not parse — nothing was scored.", 400);
  const byId = new Map(submitted.map((a) => [a.questionId, a]));
  const answers: InterviewAnswer[] = six.map((q) => byId.get(q.id) ?? { questionId: q.id, situation: "", task: "", action: "", result: "", role: "", setting: "", timeframe: "" });
  const facts = runFactsFor(run);
  const result = scoreInterview(answers, { certNames: facts.certNames });
  const readout = buildReadout(result, six);
  // Color commentary only, after scoring, fire-and-safe.
  const commentary = await generateInterviewCommentary(result, answers).catch(() => null);
  const submittedAt = new Date().toISOString();
  // Storage dialect (Wave 2a adapter, gethired-view.ts): answersJson
  // is the answer array and resultJson IS the InterviewScoreResult —
  // the readout is re-derived deterministically from the result at
  // read time, and commentary lives in the session object, separate
  // from the result column.
  const saved = await saveInterview(access.user, {
    runId, id: interview.id,
    questionsJson: { ...session, status: "submitted", draft: { position: 5, closingChoiceId: closingChoiceId ?? null }, commentary, submittedAt },
    answersJson: answers,
    resultJson: result,
  });
  if (!saved) return fail("The scoring ran but did not save — try again.", 502);
  let offerLetterId: string | null = null;
  if (result.outcome === "advance") {
    const letter = await createLetter(access.user, { runId, kind: "offer", revealAt: submittedAt });
    offerLetterId = letter?.id ?? null;
    await updateRun(access.user, runId, { status: "offer_issued", interviewId: interview.id });
  } else {
    // Hold / Not Selected: the hiring band is untouched; the run
    // moves only to interview_done — the status Wave 2a's loop
    // reconciliation expects for this outcome (it lazily completes
    // such runs on read; the band column never changes).
    await updateRun(access.user, runId, { status: "interview_done", interviewId: interview.id });
  }
  return NextResponse.json({ ok: true, result, readout, commentary, offerLetterId, hiringBandUnchanged: true, finalBand: run.finalBand ?? null });
}
