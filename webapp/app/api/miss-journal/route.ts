import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  createMissJournalEntry,
  listMissJournalEntries,
} from "@/lib/miss-journal.server";
import {
  MISS_JOURNAL_CAP_LINE,
  parseMissJournalEntry,
} from "@/lib/miss-journal";

/**
 * The member's private miss journal (Hour 111) — the collection
 * route the journal's components read and file through.
 *
 *   GET  → { entries } — the owner's own rows only, oldest first,
 *          ownerId projected off by the seam. Signed-out: 401.
 *          Backend unavailable (production before migration 0065
 *          applies): 503 — the components' "journal isn't open
 *          yet" state; an unavailable journal is never dressed as
 *          an empty one.
 *   POST { sessionId, cert, mode, itemRef, thought, causeId,
 *          pairA?, pairB?, fix } → { entry }
 *          401 signed-out · 400 unparsable filing (nothing
 *          recorded) · 409 session cap reached (the cap line,
 *          nothing recorded) · 503 unavailable.
 *
 * Identity comes ONLY from the server access seam; the create
 * parser (lib/miss-journal.ts) builds the record from an
 * allowlist with no owner field, so a body can never name another
 * member. Journal content is never logged here or in the seam.
 *
 * Website Construction Increment 08 (Dec 19, 2026): this route and
 * its seam (lib/miss-journal.server.ts) are BUILT in this isolated
 * tree — Increment 03's recorded mirror gap is closed for the dev
 * posture (the JSON file store carries the journal's verbs,
 * cap check included). The production half rides migration
 * 0065's table, which is not in this tree: with Supabase
 * configured, the seam fails soft to 503 until 0065 applies —
 * the same posture the career seam takes until 0017 runs.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json(
      { error: "Sign in to open your miss journal." },
      { status: 401 },
    );
  }
  const read = await listMissJournalEntries(access.user);
  if (!read.ok) {
    return NextResponse.json(
      { error: "The journal isn't open yet — nothing can be recorded." },
      { status: 503 },
    );
  }
  return NextResponse.json({ entries: read.entries });
}

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json(
      { error: "Sign in to record a journal entry." },
      { status: 401 },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = parseMissJournalEntry(body);
  if (!parsed) {
    return NextResponse.json(
      { error: "That entry didn't parse — nothing was recorded." },
      { status: 400 },
    );
  }
  const created = await createMissJournalEntry(access.user, parsed);
  if (!created.ok) {
    if (created.reason === "capped") {
      return NextResponse.json({ error: MISS_JOURNAL_CAP_LINE }, { status: 409 });
    }
    return NextResponse.json(
      { error: "The journal isn't open yet — this entry wasn't recorded." },
      { status: 503 },
    );
  }
  return NextResponse.json({ entry: created.entry });
}
