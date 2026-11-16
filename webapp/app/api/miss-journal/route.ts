import { NextResponse } from "next/server";
import {
  createMissJournalEntry,
  loadOwnMissJournalEntries,
  missJournalUser,
} from "@/lib/miss-journal.server";
import {
  MISS_JOURNAL_CAP_LINE,
  groupMissJournalSessions,
  parseMissJournalEntry,
} from "@/lib/miss-journal";

/**
 * /api/miss-journal — the miss journal's receiving end
 * (Hour 111, ruled whole Nov 3, 2026; the seam is
 * lib/miss-journal.server.ts, the vocabulary lib/miss-journal.ts).
 *
 *   GET  → the owner's journal: their entries (oldest first)
 *          and the sessions grouped from them. The owner is the
 *          SESSION's account — never a parameter. The pattern
 *          view is computed by the reader from these rows
 *          (lib/miss-journal.ts) and never stored or shipped as
 *          an aggregate.
 *   POST → create one entry in a practice session. The session
 *          cap (3 standing entries per session — a HARD RULE)
 *          refuses honestly: 409 with the standing count and the
 *          cap line; nothing is written on a refusal.
 *
 * PRIVACY ABSOLUTE: every response carries the caller's own
 * rows only; there is no parameter, header, or body field that
 * can name another owner (the parser builds its record from an
 * allowlist — an owner id in the body is ignored by
 * construction).
 *
 * FAILURE POSTURES (the estate's fail-safe idiom): auth-absent
 * → 401; malformed → 400; store unavailable (migration 0065
 * STAGED-NOT-APPLIED until the Launch Sitting) → 503, "nothing
 * was recorded" on creates and an honest unavailable on reads —
 * never an empty-journal impostor state, never a fake success.
 */

const MAX_BODY_CHARS = 8192;

export async function GET() {
  const user = await missJournalUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to open your miss journal." },
      { status: 401 },
    );
  }
  const entries = await loadOwnMissJournalEntries(user.id);
  if (entries === null) {
    return NextResponse.json(
      { error: "The journal store isn't available yet." },
      { status: 503 },
    );
  }
  return NextResponse.json(
    { entries, sessions: groupMissJournalSessions(entries) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const user = await missJournalUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to journal a miss — the journal lives in your account." },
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
    return NextResponse.json({ error: "Entry too large." }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = parseMissJournalEntry(body);
  if (!parsed) {
    return NextResponse.json(
      {
        error:
          "An entry needs the session, the item or topic, what you thought, one cause, and one thing you'll do differently — the pair cause needs its pair.",
      },
      { status: 400 },
    );
  }
  const result = await createMissJournalEntry(user.id, parsed);
  if (result.kind === "unavailable") {
    return NextResponse.json(
      { error: "The journal isn't open yet, so this entry wasn't recorded." },
      { status: 503 },
    );
  }
  if (result.kind === "capped") {
    return NextResponse.json(
      { error: MISS_JOURNAL_CAP_LINE, standing: result.standing },
      { status: 409 },
    );
  }
  return NextResponse.json(
    { ok: true, entry: result.entry },
    { headers: { "Cache-Control": "no-store" } },
  );
}
