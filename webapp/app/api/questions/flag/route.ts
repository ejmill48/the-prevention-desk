import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { recordQuestionFlag } from "@/lib/flags.server";
import { isSimQuestion, questionById } from "@/lib/questions";

/**
 * "Flag this question" — the Learning Loop's user-raised accuracy channel
 * (files/Learning Loop - 2026-10-17.md, item 4). A signed-in member flags
 * a question from the post-run review; the flag lands in the SME review
 * queue (migration 0007 / lib/flags.server.ts). Customers become accuracy
 * scouts; every flag gets a human decision.
 *
 * Identity comes only from the server access seam; a visitor gets a 401.
 * The question id must name a shipped bank question (the FI-II timed bank
 * included) — anything else is a 400, so the queue can never fill with
 * ids no SME could act on. The note is optional and capped at 500 chars,
 * matching the table's check constraint.
 */
export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to flag a question." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const { questionId, note } = (body ?? {}) as { questionId?: unknown; note?: unknown };
  if (
    typeof questionId !== "string" ||
    (questionById(questionId) === null && !isSimQuestion(questionId))
  ) {
    return NextResponse.json({ error: "Unknown question." }, { status: 400 });
  }
  if (note !== undefined && typeof note !== "string") {
    return NextResponse.json({ error: "Note must be text." }, { status: 400 });
  }
  const cleanNote = (note ?? "").trim().slice(0, 500);
  try {
    const flag = await recordQuestionFlag(access.user, questionId, cleanNote);
    return NextResponse.json({ ok: true, flagId: flag.id });
  } catch (e) {
    console.error(
      `[flags] persist failed for user ${access.user.id} (${questionId}): ${
        e instanceof Error ? e.message : String(e)
      }`,
    );
    return NextResponse.json({ error: "The flag didn't land — please try again." }, { status: 502 });
  }
}
