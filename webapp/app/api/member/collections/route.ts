import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { createCollection, listMyCollections } from "@/lib/collections.server";
import { sanitizeCollectionTitle } from "@/lib/collections";

/**
 * Crew-shared collections (FORK-3, ruled Oct 21, 2026) — the shelf.
 *
 *   GET                 → { crews, collections }  (my crews only)
 *   POST { crewId, title } → { ok: true, collection }
 *
 * Identity comes ONLY from the server access seam; a signed-out
 * request gets a 401 and writes nothing. The list contains ONLY
 * crews the caller is a current member of — a collection in another
 * crew is not listed, titled, or counted. Creating requires current
 * membership in the named crew; a non-member's create is a 404 (the
 * crew's existence is not confirmed to outsiders). Writes report
 * failure honestly (502) so the UI never shows a collection the
 * server didn't keep.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your crew collections." }, { status: 401 });
  }
  const mine = await listMyCollections(access.user);
  return NextResponse.json(mine);
}

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to create a collection." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const { crewId, title: rawTitle } = (body ?? {}) as { crewId?: unknown; title?: unknown };
  if (typeof crewId !== "string" || !crewId) {
    return NextResponse.json({ error: "Name the crew this collection belongs to." }, { status: 400 });
  }
  const title = sanitizeCollectionTitle(rawTitle);
  if (!title) {
    return NextResponse.json({ error: "Give the collection a title." }, { status: 400 });
  }
  const result = await createCollection(access.user, crewId, title);
  if (result.status === "not_found") {
    return NextResponse.json({ error: "That crew isn't one of yours." }, { status: 404 });
  }
  if (result.status !== "ok") {
    return NextResponse.json({ error: "That collection didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, collection: result.value });
}
