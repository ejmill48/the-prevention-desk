import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { addCollectionItem } from "@/lib/collections.server";
import { NOTE_SCREEN_MESSAGE, parsePointer, sanitizeCollectionNote } from "@/lib/collections";

/**
 * Add a pointer to a crew-shared collection (FORK-3).
 *
 *   POST { pointer, note? } → { ok: true, item, created }
 *
 * `pointer` is the canonical pointer string ("product:fi1-system",
 * "lab:ladder", "question:fi1-001"). It is parsed for shape here and
 * validated against the server allowlists in the store layer — a
 * pointer that names no real Desk item is a 400, and no content can
 * ride along: the body has no field that could carry any. Adding is
 * idempotent (the favorites pattern): re-adding a pointer the
 * collection already holds returns the existing entry, its original
 * author and note untouched. Any current crew member may add; a
 * non-member gets a 404.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to add to a collection." }, { status: 401 });
  }
  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const pointer = parsePointer((body as { pointer?: unknown })?.pointer);
  if (!pointer) {
    return NextResponse.json({ error: "That pointer isn't shaped like a Desk item." }, { status: 400 });
  }
  const rawNote = (body as { note?: unknown })?.note;
  if (rawNote !== undefined && rawNote !== null && typeof rawNote !== "string") {
    return NextResponse.json({ error: "A note is plain text." }, { status: 400 });
  }
  const note = sanitizeCollectionNote(rawNote);
  const result = await addCollectionItem(access.user, id, pointer, note);
  if (result.status === "not_found") {
    return NextResponse.json({ error: "That collection isn't available." }, { status: 404 });
  }
  if (result.status === "invalid") {
    return NextResponse.json({ error: "That pointer doesn't name a Desk item." }, { status: 400 });
  }
  if (result.status === "note_blocked") {
    // FORK-3-A screen at save — the note carried bank wording; the
    // add was refused whole and nothing was written.
    return NextResponse.json({ error: NOTE_SCREEN_MESSAGE }, { status: 400 });
  }
  if (result.status !== "ok") {
    return NextResponse.json({ error: "That pointer didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, item: result.value.item, created: result.value.created });
}
