import { NextResponse } from "next/server";
import { chatTurn, tutorRuntime } from "@/lib/tutor/service";

/**
 * POST /api/tutor/chat — Ask the Desk (spec §2.1). The full gate chain
 * lives in lib/tutor/service.ts: session → kill switch → tier → scope →
 * intent gates → budget → atomic daily cap → retrieval → provider →
 * citation validation → log. Visitors get 401 and never reach a provider.
 */
export async function POST(req: Request) {
  const rt = await tutorRuntime();
  if (!rt.access.user) {
    return NextResponse.json(
      { error: "Sign in to ask the Desk." },
      { status: 401 },
    );
  }
  let body: { cert?: unknown; message?: unknown; conversationId?: unknown; questionId?: unknown };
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
  });
  return NextResponse.json(result.body, { status: result.status });
}
