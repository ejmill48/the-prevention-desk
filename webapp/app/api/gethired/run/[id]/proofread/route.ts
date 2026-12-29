import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { getRun } from "@/lib/gethired.server";
import { proofreadPreview } from "@/lib/gethired";
import { sanitizePracticeAnswers } from "@/lib/career";
import { readAnswersEnvelope } from "@/lib/gethired-view";

/**
 * The Proofread Pass (Foundation Amendment §2.6 / E-LOG 4) — a free
 * pre-submit mechanics preview. POST → { ok, preview }.
 *
 * STRUCTURAL FENCE: this route imports ONLY proofreadPreview from
 * the engine. Its output is MechanicsResult and nothing else — it
 * structurally cannot contain eligibility, consistency, fabrication,
 * or integrity information. The fence copy on the surface says so:
 * "This preview shows mechanics only — spelling, grammar, layout. It
 * cannot show you eligibility, consistency, or integrity checks."
 */
type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ok: false, error: "Sign in to use the Proofread Pass." }, { status: 401 });
  }
  const user = access.user;
  const { id } = await ctx.params;
  const run = await getRun(user, id);
  if (!run) {
    return NextResponse.json({ ok: false, error: "That run isn't in your record." }, { status: 404 });
  }
  // RT-13 (Red Team fix, Oct 19, 2026): the Proofread Pass is a
  // PRE-SUBMIT preview of the run's draft — it is bound to the
  // pre-submit states (in_application / drawn, the same states the
  // PATCH autosave binds to). On any later state it refuses (409):
  // the endpoint is not a general-purpose mechanics oracle riding a
  // submitted run forever. The mechanics-only fence itself is
  // unchanged and held in the Red Team's attack.
  if (run.status !== "in_application" && run.status !== "drawn") {
    return NextResponse.json(
      { ok: false, error: "The Proofread Pass is a pre-submit preview — this run has been submitted, so its draft is locked." },
      { status: 409 },
    );
  }
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    /* body is optional — fall back to the saved draft */
  }
  const raw = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const fromBody = raw.practice !== undefined ? sanitizePracticeAnswers(raw.practice) : null;
  const answers = fromBody ?? readAnswersEnvelope(run.answersJson).practice;
  if (!answers) {
    return NextResponse.json(
      { ok: false, error: "There's no application draft to proofread yet — fill in the form first." },
      { status: 400 },
    );
  }
  return NextResponse.json({ ok: true, preview: proofreadPreview(answers) });
}
