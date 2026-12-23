import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  appendMissJournalRetry,
  deleteMissJournalEntry,
} from "@/lib/miss-journal.server";

/**
 * The miss journal's per-entry acts (Hour 111) — one route, an
 * explicit act vocabulary, the owner's own rows only:
 *
 *   POST { id, act: "delete" }        → { ok: true }
 *     The member removes one of their entries; deleting frees its
 *     session-cap slot (the cap counts standing entries). A
 *     foreign or unknown id removes nothing: 404, and the answer
 *     never confirms another owner's row exists.
 *   POST { id, act: "retry", held }   → { entry }
 *     The member's own mark after a self-check: held (got it) or
 *     still shaky. Append-only — the seam extends the entry's
 *     retry history and re-derives its due moment by the single
 *     rule in lib/miss-journal.ts; history is never rewritten.
 *
 *   401 signed-out · 400 unknown act / malformed body ·
 *   404 no such entry of the caller's · 503 backend unavailable.
 *
 * Website Construction Increment 08 (Dec 19, 2026): built with the
 * collection route and the seam — see app/api/miss-journal/route.ts
 * for the posture (dev store live in this tree; production rides
 * migration 0065, failing soft to 503 until it applies).
 */
export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json(
      { error: "Sign in to change your miss journal." },
      { status: 401 },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const b =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};
  const id = typeof b.id === "string" ? b.id : "";
  if (id === "") {
    return NextResponse.json(
      { error: "That act named no entry — nothing changed." },
      { status: 400 },
    );
  }

  if (b.act === "delete") {
    const result = await deleteMissJournalEntry(access.user, id);
    if (!result.ok) {
      return NextResponse.json(
        { error: "The journal isn't open yet — nothing changed." },
        { status: 503 },
      );
    }
    if (!result.removed) {
      return NextResponse.json(
        { error: "No such entry in your journal." },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true });
  }

  if (b.act === "retry") {
    if (typeof b.held !== "boolean") {
      return NextResponse.json(
        { error: "A retry mark is held or still shaky — nothing was recorded." },
        { status: 400 },
      );
    }
    const result = await appendMissJournalRetry(access.user, id, b.held);
    if (!result.ok) {
      if (result.reason === "missing") {
        return NextResponse.json(
          { error: "No such entry in your journal." },
          { status: 404 },
        );
      }
      return NextResponse.json(
        { error: "The journal isn't open yet — nothing was recorded." },
        { status: 503 },
      );
    }
    return NextResponse.json({ entry: result.entry });
  }

  return NextResponse.json(
    { error: "Unknown journal act — nothing changed." },
    { status: 400 },
  );
}
