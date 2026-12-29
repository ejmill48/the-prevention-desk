import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { removeCollectionItem, updateItemNote } from "@/lib/collections.server";
import { NOTE_SCREEN_MESSAGE, sanitizeCollectionNote } from "@/lib/collections";

/**
 * One pointer entry in a crew-shared collection (FORK-3).
 *
 *   PATCH  { note } → edit or clear the entry's note
 *   DELETE          → remove the entry
 *
 * Both are the ADDING member's alone: the note has exactly one
 * author (the member who added the pointer), and a pointer is
 * removed only by the member who added it. A fellow crew member
 * gets a 403; a non-member gets a 404 (existence withheld), the
 * same split as the collection route.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; itemId: string }> },
) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to edit a note." }, { status: 401 });
  }
  const { id, itemId } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const rawNote = (body as { note?: unknown })?.note;
  if (rawNote !== undefined && rawNote !== null && typeof rawNote !== "string") {
    return NextResponse.json({ error: "A note is plain text." }, { status: 400 });
  }
  // A missing note field reads as "clear it" only when the field is
  // present-but-empty; an absent field is a malformed edit.
  if (!body || typeof body !== "object" || !("note" in (body as Record<string, unknown>))) {
    return NextResponse.json({ error: "Send the note text (empty clears it)." }, { status: 400 });
  }
  const note = sanitizeCollectionNote(rawNote);
  const result = await updateItemNote(access.user, id, itemId, note);
  if (result.status === "not_found") {
    return NextResponse.json({ error: "That entry isn't available." }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return NextResponse.json(
      { error: "Only the member who added this pointer can edit its note." },
      { status: 403 },
    );
  }
  if (result.status === "note_blocked") {
    // FORK-3-A screen at save — nothing was written; the saved note
    // (if any) stands exactly as it was.
    return NextResponse.json({ error: NOTE_SCREEN_MESSAGE }, { status: 400 });
  }
  if (result.status !== "ok") {
    return NextResponse.json({ error: "That note didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, item: result.value });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; itemId: string }> },
) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to remove a pointer." }, { status: 401 });
  }
  const { id, itemId } = await params;
  const result = await removeCollectionItem(access.user, id, itemId);
  if (result.status === "not_found") {
    return NextResponse.json({ error: "That entry isn't available." }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return NextResponse.json(
      { error: "Only the member who added this pointer can remove it." },
      { status: 403 },
    );
  }
  if (result.status !== "ok") {
    return NextResponse.json({ error: "That removal didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
