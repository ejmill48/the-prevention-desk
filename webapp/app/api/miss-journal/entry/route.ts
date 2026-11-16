import { NextResponse } from "next/server";
import {
  appendMissJournalRetry,
  deleteAllMissJournalEntries,
  deleteMissJournalEntry,
  missJournalUser,
} from "@/lib/miss-journal.server";

/**
 * POST /api/miss-journal/entry — acts on the owner's own journal
 * entries (Hour 111). One route, act-named, the estate's API
 * idiom:
 *
 *   { id, act: "retry", held: boolean } → append the member's
 *     own retry outcome (held / still shaky) after a self-check.
 *     The retry writes no attempt, touches no score, and enters
 *     no corpus — it is recorded on the entry itself, only.
 *   { id, act: "delete" } → delete that entry (frees its cap
 *     slot — the cap counts standing entries).
 *   { act: "delete-all" } → erase the member's whole journal at
 *     once (the journal face's member act, behind its strong-
 *     confirmation form; no id — the act names the whole book).
 *
 * The owner is the SESSION's account. A foreign or unknown id
 * answers 404 — existence is never leaked across owners. The
 * store-unavailable posture is the family's 503: nothing
 * pretends an act landed that the store didn't confirm.
 */

const MAX_BODY_CHARS = 4096;

export async function POST(request: Request) {
  const user = await missJournalUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to work in your miss journal." },
      { status: 401 },
    );
  }
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (raw.length > MAX_BODY_CHARS) {
    return NextResponse.json({ error: "Request too large." }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const b = (body ?? {}) as { id?: unknown; act?: unknown; held?: unknown };
  const act = typeof b.act === "string" ? b.act : "";

  if (act === "delete-all") {
    const erased = await deleteAllMissJournalEntries(user.id);
    if (erased === null) {
      return NextResponse.json(
        { error: "The journal store isn't available yet — nothing was erased." },
        { status: 503 },
      );
    }
    return NextResponse.json({ ok: true, erased });
  }

  const id = typeof b.id === "string" ? b.id : "";
  if (!id) {
    return NextResponse.json({ error: "An entry id is required." }, { status: 400 });
  }

  if (act === "retry") {
    if (typeof b.held !== "boolean") {
      return NextResponse.json(
        { error: "A retry outcome is required: held, or still shaky." },
        { status: 400 },
      );
    }
    const { result, entry } = await appendMissJournalRetry(user.id, id, b.held);
    if (result === "unavailable") {
      return NextResponse.json(
        { error: "The journal store isn't available yet — the retry wasn't recorded." },
        { status: 503 },
      );
    }
    if (result === "not-found") {
      return NextResponse.json({ error: "That entry isn't in your journal." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, entry });
  }

  if (act === "delete") {
    const result = await deleteMissJournalEntry(user.id, id);
    if (result === "unavailable") {
      return NextResponse.json(
        { error: "The journal store isn't available yet — nothing was deleted." },
        { status: 503 },
      );
    }
    if (result === "not-found") {
      return NextResponse.json({ error: "That entry isn't in your journal." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown act." }, { status: 400 });
}
