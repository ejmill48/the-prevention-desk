import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { getInterview, getRun, listLetters, saveInterview, updateRun } from "@/lib/gethired.server";

/**
 * Record the path choice (Wave 2b, §3.7/§3.8/§3.9).
 * POST { runId, choice: "firefighter" | "emt" | "not_yet" }
 * Guards: signed in (401), the run is the member's, and an offer
 * letter exists for the run — the path choice is a beat AFTER the
 * offer, never a shortcut around the interview.
 *
 * The record is a PRACTICE-labeled Passport event ONLY. In v1 the
 * Passport surface for this event is the run history on the Get
 * Hired dashboard: we store pathChoice on the run (the dashboard
 * renders it in history) and a timestamped path_chosen event object
 * on the interview record's session object. The server seam's run patch
 * carries status + pathChoice but no pathChosenAt column, so the
 * timestamp lives in that event object — documented here rather
 * than silently dropped. NO E7 application-tracker writes, ever;
 * no Training Log, no goals, no entitlement changes.
 * Final stored status is "completed" (the seam has no distinct
 * persisted step between path_chosen and completed in one patch;
 * the event object records the path_chosen beat itself).
 */
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) return fail("Sign in to choose your path.", 401);
  let body: Record<string, unknown> = {};
  try { body = (await request.json()) as Record<string, unknown>; } catch { return fail("Invalid JSON body.", 400); }
  const runId = typeof body.runId === "string" ? body.runId : "";
  const choice = body.choice;
  if (!runId) return fail("runId is required.", 400);
  if (choice !== "firefighter" && choice !== "emt" && choice !== "not_yet") return fail("choice must be firefighter, emt, or not_yet.", 400);
  const run = await getRun(access.user, runId);
  if (!run) return fail("That run was not found.", 404);
  const letters = await listLetters(access.user, runId);
  if (!letters.some((l) => l.kind === "offer")) return fail("No practice offer is on file for that run — the path choice follows the offer.", 403);
  // RT-12 (Red Team fix, Oct 19, 2026): a completed run's record is
  // append-only. Once a path choice is recorded, a POST with the
  // SAME choice returns the recorded state (idempotent — the stored
  // Passport event, untouched); a DIFFERENT choice is refused (409)
  // and changes nothing — the first choice leaves its trace.
  if (run.pathChoice) {
    const existing = await getInterview(access.user, runId);
    const prevSession = (existing?.questionsJson && typeof existing.questionsJson === "object" ? existing.questionsJson : {}) as Record<string, unknown>;
    const prevEvent = (typeof prevSession.pathEvent === "object" && prevSession.pathEvent !== null ? prevSession.pathEvent : null) as { choice?: string; pathChosenAt?: string } | null;
    if (run.pathChoice === choice) {
      const recordedAt = prevEvent?.pathChosenAt ?? null;
      return NextResponse.json({
        ok: true,
        pathChoice: run.pathChoice, pathChosenAt: recordedAt, status: run.status, practice: true,
        passportEvent: { type: "path_chosen", practice: true, label: "PRACTICE", choice: run.pathChoice, pathChosenAt: recordedAt, runId },
      });
    }
    return fail("That run's path choice is already recorded — a completed run's record doesn't rewrite. Nothing was changed.", 409);
  }
  const pathChosenAt = new Date().toISOString();
  const updated = await updateRun(access.user, runId, { pathChoice: choice, status: "completed" });
  if (!updated) return fail("That choice did not save — try again.", 502);
  // PRACTICE Passport event (v1 = run history record, see header).
  // Stored on the interview's session object (questionsJson) because
  // the seam's answersJson dialect is the answer array itself.
  const interview = await getInterview(access.user, runId);
  if (interview) {
    const prevSession = (interview.questionsJson && typeof interview.questionsJson === "object" ? interview.questionsJson : {}) as Record<string, unknown>;
    await saveInterview(access.user, {
      runId, id: interview.id, resultJson: interview.resultJson, answersJson: interview.answersJson,
      questionsJson: { ...prevSession, pathEvent: { type: "path_chosen", practice: true, label: "PRACTICE", choice, pathChosenAt } },
    });
  }
  return NextResponse.json({
    ok: true,
    pathChoice: choice, pathChosenAt, status: "completed", practice: true,
    passportEvent: { type: "path_chosen", practice: true, label: "PRACTICE", choice, pathChosenAt, runId },
  });
}
