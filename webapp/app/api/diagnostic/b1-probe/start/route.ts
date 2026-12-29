import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  getOrCreateB1ProbeSession,
  publicB1ProbeSession,
} from "@/lib/b1-probe.server";
import { B1_BUDGET_SEC, isB1Edition } from "@/lib/b1-probe";

/**
 * The probe's start (G-23, Oct 29, 2026). The edition pick is
 * REQUIRED — there is no default book: the run's result cites the
 * picked edition's pinpoints, and a pick is the candidate's own
 * exam-registration act in miniature. POST with the saved token AND
 * the same edition resumes the live run; a changed pick mints a new
 * run (and the set_started counter moves with it — a resume never
 * counts twice). The response carries public items only: no answer
 * key, no pinpoint, ever.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }
  if (!isB1Edition(body.edition)) {
    return NextResponse.json(
      { error: "Pick your IRC edition first — 2021 or 2024. The probe keys to the book you choose." },
      { status: 400 },
    );
  }
  let userId: string | null = null;
  try {
    const access = await getServerAccess();
    userId = access.user?.id ?? null;
  } catch {
    userId = null;
  }
  const token = typeof body.token === "string" ? body.token : undefined;
  const { session, resumed } = await getOrCreateB1ProbeSession(token, body.edition, userId);
  const pub = publicB1ProbeSession(session);
  return NextResponse.json({
    token: pub.token,
    edition: pub.edition,
    questions: pub.questions,
    budgetSecPerQ: B1_BUDGET_SEC,
    size: pub.questions.length,
    resumed,
  });
}
