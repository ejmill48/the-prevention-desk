import { NextResponse } from "next/server";
import { conversationFor, historyFor, tutorRuntime } from "@/lib/tutor/service";

/**
 * GET /api/tutor/history — PLUS conversation history (spec §2.6).
 * Every query is keyed by the verified session user; asking for another
 * user's conversation id returns 404, never their data (battery D6).
 * `?conversationId=` fetches a single conversation.
 */
export async function GET(req: Request) {
  const rt = await tutorRuntime();
  if (!rt.access.user) {
    return NextResponse.json({ error: "Sign in to see your tutor history." }, { status: 401 });
  }
  const conversationId = new URL(req.url).searchParams.get("conversationId");
  const result = conversationId
    ? await conversationFor(rt, conversationId)
    : await historyFor(rt);
  return NextResponse.json(result.body, { status: result.status });
}
