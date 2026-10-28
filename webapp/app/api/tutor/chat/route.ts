import { NextResponse } from "next/server";
import { chatTurn, tutorRuntime } from "@/lib/tutor/service";

/**
 * POST /api/tutor/chat — Talk to Dispatch (spec §2.1). The full gate
 * chain lives in lib/tutor/service.ts: session → kill switch → tier →
 * scope → intent gates → budget → atomic daily cap → retrieval →
 * provider → citation validation → log. Visitors get 401 and never
 * reach a provider.
 *
 * The body's `scope` selects the Dispatch scope: "site-help" routes
 * the turn to the labeled navigation lane (site map only, every
 * signed-in member); anything else is the study scope, which is
 * members-only (packet owners + PLUS) — a free member's study ask is
 * declined server-side with the Dispatch greeting's framing (Eric's
 * ruling, Oct 21, 2026, 15:14 PDT, amended 15:17 PDT).
 */
export async function POST(req: Request) {
  const rt = await tutorRuntime();
  if (!rt.access.user) {
    return NextResponse.json(
      { error: "Sign in to talk to Dispatch." },
      { status: 401 },
    );
  }
  let body: { cert?: unknown; message?: unknown; conversationId?: unknown; questionId?: unknown; scope?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }
  const result = await chatTurn(rt, {
    cert: typeof body.cert === "string" ? body.cert : null,
    message: typeof body.message === "string" ? body.message : "",
    conversationId: typeof body.conversationId === "string" ? body.conversationId : null,
    questionId: typeof body.questionId === "string" ? body.questionId : null,
    scope: typeof body.scope === "string" ? body.scope : null,
  });
  return NextResponse.json(result.body, { status: result.status });
}
