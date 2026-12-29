import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { getInterview, getRun, listRuns, saveInterview, updateRun, listLetters } from "@/lib/gethired.server";
import {
  NOT_TAKEN_TEXT, buildOfferLetter, buildReadout, drawInterviewSet, drawnSix, makeSession, parseSession, runFactsFor, sanitizeInterviewAnswers,
} from "@/lib/gethired-interview";

/**
 * The scored interview session (Get Hired Wave 2b, design §3.6).
 *   POST { runId }            → create the session (Band 4 runs only;
 *                               historical Band 4 qualifies whenever
 *                               the band was issued). 14-day window.
 *   GET  ?runId=              → the member's session state; an expired
 *                               unsubmitted session closes as
 *                               not-taken (band unchanged).
 *   PUT  { runId, answers, position, closingChoiceId }
 *                             → save & resume draft (no scoring).
 * Identity only from getServerAccess; every read/write is owner-keyed
 * through lib/gethired.server. Responses use the { ok } envelope and
 * never carry scoring internals (no rubric, no thresholds).
 */
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

function publicSession(session: NonNullable<ReturnType<typeof parseSession>>, interviewId: string, savedAnswers: unknown) {
  // Storage dialect (Wave 2a adapter): answersJson IS the answer array.
  return {
    id: interviewId, status: session.status, createdAt: session.createdAt, expiresAt: session.expiresAt,
    questions: session.questions, closingOptions: session.closingOptions, closingFamily: session.closingFamily,
    panel: session.panel, savedAnswers: Array.isArray(savedAnswers) ? savedAnswers : [],
    position: session.draft?.position ?? 0,
    closingChoiceId: session.draft?.closingChoiceId ?? null,
    commentary: session.commentary ?? null,
  };
}

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) return fail("Sign in to open your interview.", 401);
  let body: Record<string, unknown> = {};
  try { body = (await request.json()) as Record<string, unknown>; } catch { return fail("Invalid JSON body.", 400); }
  const runId = typeof body.runId === "string" ? body.runId : "";
  if (!runId) return fail("runId is required.", 400);
  const run = await getRun(access.user, runId);
  if (!run) return fail("That run was not found.", 404);
  if (run.finalBand !== 4) return fail("The scored interview opens only for a Band 4 run. Bands 1–3 route to the open practice set in the Interviews room.", 403);
  const existing = await getInterview(access.user, runId);
  if (existing) {
    const prev = parseSession(existing.questionsJson);
    if (prev && prev.status === "submitted") return fail("This run's interview is already completed.", 409);
    if (prev && prev.status === "open" && new Date(prev.expiresAt).getTime() > Date.now()) {
      return NextResponse.json({ ok: true, session: publicSession(prev, existing.id, existing.answersJson), result: existing.resultJson ?? null });
    }
    if (prev && prev.status === "not_taken") return fail("This run's interview window closed as not taken.", 410);
    // An expired open session falls through only if it never existed
    // as submitted — expiry is closed by GET/submit; a fresh create on
    // an expired session is refused so a close can't be re-rolled.
    if (prev && prev.status === "open") return fail("This run's interview window has expired — it closes as interview not taken.", 410);
  }
  // Previous-two-sessions exclusion: question ids scored in the
  // member's other most recent two interview records.
  const historyIds: string[] = [];
  const others = (await listRuns(access.user, 50)).filter((r) => r.id !== runId).slice(0, 2);
  for (const other of others) {
    const iv = await getInterview(access.user, other.id);
    const s = iv ? parseSession(iv.questionsJson) : null;
    if (s) historyIds.push(...s.questions.map((q) => q.id), ...s.closingOptions.map((q) => q.id));
  }
  const draw = drawInterviewSet(`${run.id}:${access.user.id}`, historyIds);
  const session = makeSession(draw, new Date());
  const saved = await saveInterview(access.user, { runId, questionsJson: session, answersJson: [] });
  if (!saved) return fail("The interview did not save — try again.", 502);
  await updateRun(access.user, runId, { status: "interview_invited", interviewId: saved.id });
  return NextResponse.json({ ok: true, session: publicSession(session, saved.id, saved.answersJson), runFacts: runFactsFor(run) });
}

export async function GET(request: Request) {
  const access = await getServerAccess();
  if (!access.user) return fail("Sign in to see your interview.", 401);
  const runId = new URL(request.url).searchParams.get("runId") ?? "";
  if (!runId) return fail("runId is required.", 400);
  const run = await getRun(access.user, runId);
  if (!run) return fail("That run was not found.", 404);
  const interview = await getInterview(access.user, runId);
  if (!interview) return NextResponse.json({ ok: true, session: null });
  const session = parseSession(interview.questionsJson);
  if (!session) return NextResponse.json({ ok: true, session: null });
  if (session.status === "open" && new Date(session.expiresAt).getTime() <= Date.now()) {
    const closed = { ...session, status: "not_taken" as const };
    await saveInterview(access.user, { runId, questionsJson: closed, answersJson: interview.answersJson, resultJson: interview.resultJson, id: interview.id });
    return NextResponse.json({ ok: true, session: { id: interview.id, status: "not_taken", expiresAt: session.expiresAt }, notTaken: true, outcomeText: NOT_TAKEN_TEXT, hiringBandUnchanged: true, finalBand: run.finalBand ?? null, nextLoop: "A future run (a new loop) can earn the interview door again." });
  }
  const result = (interview.resultJson && typeof interview.resultJson === "object" ? interview.resultJson : null) as { outcome?: string } | null;
  const readout = result ? buildReadout(result as never, drawnSix({ seed: session.seed, questions: session.questions, closingOptions: session.closingOptions, closingFamily: session.closingFamily }, session.draft?.closingChoiceId ?? undefined)) : null;
  let offer = null;
  if (result && result.outcome === "advance") {
    const letters = await listLetters(access.user, runId);
    const letter = letters.find((l) => l.kind === "offer");
    if (letter) offer = { letterId: letter.id, revealAt: letter.revealAt, ...buildOfferLetter(run) };
  }
  return NextResponse.json({ ok: true, session: publicSession(session, interview.id, interview.answersJson), runFacts: runFactsFor(run), result: result ?? null, readout, offer });
}

export async function PUT(request: Request) {
  const access = await getServerAccess();
  if (!access.user) return fail("Sign in to save your interview.", 401);
  let body: Record<string, unknown> = {};
  try { body = (await request.json()) as Record<string, unknown>; } catch { return fail("Invalid JSON body.", 400); }
  const runId = typeof body.runId === "string" ? body.runId : "";
  if (!runId) return fail("runId is required.", 400);
  const run = await getRun(access.user, runId);
  if (!run) return fail("That run was not found.", 404);
  const interview = await getInterview(access.user, runId);
  const session = interview ? parseSession(interview.questionsJson) : null;
  if (!interview || !session) return fail("No interview session exists for that run.", 404);
  if (session.status !== "open") return fail("This interview is no longer open.", 409);
  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    await saveInterview(access.user, { runId, questionsJson: { ...session, status: "not_taken" }, answersJson: interview.answersJson, resultJson: interview.resultJson, id: interview.id });
    return NextResponse.json({ ok: false, error: NOT_TAKEN_TEXT, notTaken: true, hiringBandUnchanged: true }, { status: 410 });
  }
  const closingChoiceId = typeof body.closingChoiceId === "string" ? body.closingChoiceId : undefined;
  const six = drawnSix({ seed: session.seed, questions: session.questions, closingOptions: session.closingOptions, closingFamily: session.closingFamily }, closingChoiceId);
  const answers = sanitizeInterviewAnswers(body.answers, new Set(six.map((q) => q.id)));
  if (!answers) return fail("Those answers did not parse — nothing was saved.", 400);
  const position = typeof body.position === "number" ? Math.max(0, Math.min(5, Math.trunc(body.position))) : 0;
  const saved = await saveInterview(access.user, { runId, questionsJson: { ...session, draft: { position, closingChoiceId: closingChoiceId ?? null, updatedAt: new Date().toISOString() } }, answersJson: answers, id: interview.id });
  if (!saved) return fail("That save did not land — try again.", 502);
  return NextResponse.json({ ok: true, session: publicSession(session, interview.id, saved.answersJson) });
}
