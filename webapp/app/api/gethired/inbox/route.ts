import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { listLetters, listRuns, markLetterRead } from "@/lib/gethired.server";
import { postingById } from "@/lib/gethired-bank";
import { renderLetter } from "@/lib/gethired-letters";
import { letterDateLabel, readBandRound, readScreenResult } from "@/lib/gethired-view";

/**
 * The Desk inbox (Wave 2a).
 *   GET  → { ok, letters } — unrevealed letters appear as
 *          { id, revealAt, letterDate, revealed: false, read } with
 *          NO kind, NO subject, NO body (a subject line alone could
 *          carry a verdict). Revealed letters carry kind + the body
 *          rendered server-side from the run's sealed record.
 *   POST { letterId } → mark that letter read (owner-only; the seam
 *          keys the write by the session user).
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ok: false, error: "Sign in to open your Desk inbox." }, { status: 401 });
  }
  const user = access.user;
  const now = Date.now();
  const [letters, runs] = await Promise.all([listLetters(user), listRuns(user, 100)]);
  const runById = new Map(runs.map((r) => [r.id, r]));

  const out = letters.map((letter) => {
    const revealed = Date.parse(letter.revealAt) <= now;
    if (!revealed) {
      return {
        id: letter.id,
        runId: letter.runId,
        revealAt: letter.revealAt,
        letterDate: letterDateLabel(letter.revealAt),
        revealed: false,
        read: Boolean(letter.readAt),
      };
    }
    const run = runById.get(letter.runId);
    const rendered = run
      ? renderLetter(
          letter,
          run,
          postingById(run.postingId),
          readScreenResult(run.screenJson),
          readBandRound(run.screenJson),
        )
      : null;
    return {
      id: letter.id,
      runId: letter.runId,
      revealAt: letter.revealAt,
      letterDate: letterDateLabel(letter.revealAt),
      revealed: true,
      read: Boolean(letter.readAt),
      kind: rendered?.kind ?? "not_selected",
      subject: rendered?.subject ?? "[Practice] A letter from the Desk",
      body: rendered?.body ?? "",
    };
  });
  return NextResponse.json({ ok: true, letters: out });
}

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ok: false, error: "Sign in to update your inbox." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }
  const letterId =
    typeof body === "object" && body !== null ? (body as Record<string, unknown>).letterId : null;
  if (typeof letterId !== "string" || !letterId) {
    return NextResponse.json({ ok: false, error: "A letter id is required." }, { status: 400 });
  }
  const done = await markLetterRead(access.user, letterId);
  if (!done) {
    return NextResponse.json({ ok: false, error: "That letter isn't in your inbox." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
