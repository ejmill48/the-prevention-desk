import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { getInterview, getRun, listLetters, updateRun } from "@/lib/gethired.server";
import { sanitizePracticeAnswers } from "@/lib/career";
import { postingById, postingPublic } from "@/lib/gethired-bank";
import { readAnswersEnvelope, readBandRound, sealedRunViewForStored } from "@/lib/gethired-view";
import { accessFor, consumptionStatement } from "@/lib/gethired-access.server";
import { reconcileRunStatuses, restartForRun } from "@/lib/gethired-loop.server";

/**
 * One run (Wave 2a).
 *   GET   → { ok, view (SEALED), posting, envelope, access } — the
 *           envelope is the owner's own draft (their answers are not
 *           a verdict); the view is sealedRunView, always.
 *           Visit counting: while the run awaits its letter, each
 *           GET increments the visits counter in the answers
 *           envelope's meta — the 3rd visit reveals Letter 1
 *           (design §3.5), applied read-time by the adapter.
 *   PATCH → autosave { practice } while the run is
 *           in_application ONLY (else 409). Attempt binding: the
 *           run's postingId never changes; a PATCH naming another
 *           posting is rejected, never applied.
 * Another member's run id is indistinguishable from a missing one
 * (the seam keys every read by owner) → 404.
 */
type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ok: false, error: "Sign in to open your run." }, { status: 401 });
  }
  const user = access.user;
  const { id } = await ctx.params;
  await reconcileRunStatuses(user);
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  let run = await getRun(user, id);
  if (!run) {
    return NextResponse.json({ ok: false, error: "That run isn't in your record." }, { status: 404 });
  }

  if (run.status === "awaiting_letter") {
    const env = readAnswersEnvelope(run.answersJson);
    const next = { practice: env.practice, meta: { visits: env.meta.visits + 1 } };
    const updated = await updateRun(user, run.id, { answersJson: next });
    if (updated) run = updated;
  }

  const [letters, interview, info] = await Promise.all([
    listLetters(user, run.id),
    getInterview(user, run.id),
    accessFor(user, access),
  ]);
  const posting = postingById(run.postingId);
  const env = readAnswersEnvelope(run.answersJson);
  const bandRound = readBandRound(run.screenJson);
  const view = sealedRunViewForStored(run, letters, interview);
  return NextResponse.json({
    ok: true,
    view,
    posting: posting ? postingPublic(posting) : null,
    envelope: { practice: env.practice },
    // Addendum 2: the restart block (reason + weakest dimension) for
    // a revealed terminal loop; null while the arc is open.
    restart: await restartForRun(user, run),
    // The E5(b) review rides below the grade, once the band it
    // comments on is itself revealed (it is stored on the run's
    // bandRound; the band reveal is the resume submit stamp).
    review: bandRound && run.resumeRevealAt && Date.parse(run.resumeRevealAt) <= Date.now() ? bandRound.review : null,
    reviewBasis: bandRound && run.resumeRevealAt && Date.parse(run.resumeRevealAt) <= Date.now() ? (bandRound.reviewBasis ?? "none") : null,
    access: {
      eligible: info.eligible,
      via: info.via,
      tokenCount: info.tokenCount,
      nextFreeDate: info.nextFreeDate,
      nextPlusDate: info.nextPlusDate,
      statement: consumptionStatement(info),
    },
  });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ok: false, error: "Sign in to save your application." }, { status: 401 });
  }
  const user = access.user;
  const { id } = await ctx.params;
  const run = await getRun(user, id);
  if (!run) {
    return NextResponse.json({ ok: false, error: "That run isn't in your record." }, { status: 404 });
  }
  if (run.status !== "in_application" && run.status !== "drawn") {
    return NextResponse.json(
      { ok: false, error: "This application is locked — it has been submitted (or the run has closed). Answers can't change now." },
      { status: 409 },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }
  const raw = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  if (typeof raw.postingId === "string" && raw.postingId !== run.postingId) {
    return NextResponse.json(
      { ok: false, error: "Attempt binding: these answers belong to the posting this run drew. A different posting needs a different run." },
      { status: 400 },
    );
  }
  const prev = readAnswersEnvelope(run.answersJson);
  const practice =
    raw.practice !== undefined ? sanitizePracticeAnswers(raw.practice) : prev.practice;
  if (raw.practice !== undefined && !practice) {
    return NextResponse.json({ ok: false, error: "That application didn't parse — nothing was saved." }, { status: 400 });
  }
  const updated = await updateRun(user, run.id, {
    answersJson: { practice, meta: prev.meta },
  });
  if (!updated) {
    return NextResponse.json({ ok: false, error: "That save didn't land — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
