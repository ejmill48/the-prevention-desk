import { NextResponse } from "next/server";
import { createMiniSession, getMiniSession, poolById } from "@/lib/mini-diagnostic.server";
import { MINI_BUDGET_SEC, MINI_SIZE } from "@/lib/mini-diagnostic";
import { toPublicSet } from "@/lib/questions";
import type { Question } from "@/lib/types";

/**
 * The mini-check's door (Idea Run #1, Oct 26, 2026 — a ruled FREE
 * DOOR: no account, no sign-in). POST with no token mints a session;
 * POST with a live token resumes it — the same visitor gets the same
 * ten. The response carries PublicQuestions only: no answer key ever
 * reaches the browser.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }
  const token = typeof body.token === "string" ? body.token : null;
  const byId = poolById();

  if (token) {
    const existing = await getMiniSession(token);
    if (existing && !existing.gradedAt) {
      const questions = existing.itemIds
        .map((id) => byId.get(id))
        .filter((q): q is Question => Boolean(q));
      return NextResponse.json({
        token: existing.token,
        questions: toPublicSet(questions),
        budgetSecPerQ: MINI_BUDGET_SEC,
        size: MINI_SIZE,
        resumed: true,
      });
    }
  }

  const session = await createMiniSession();
  const questions = session.itemIds
    .map((id) => byId.get(id))
    .filter((q): q is Question => Boolean(q));
  return NextResponse.json({
    token: session.token,
    questions: toPublicSet(questions),
    budgetSecPerQ: MINI_BUDGET_SEC,
    size: MINI_SIZE,
    resumed: false,
  });
}
