import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import {
  deleteCollection,
  getCollectionDetail,
  renameCollection,
} from "@/lib/collections.server";
import { sanitizeCollectionTitle } from "@/lib/collections";

/**
 * One crew-shared collection (FORK-3).
 *
 *   GET    → the collection, every pointer resolved through the
 *            READER's own entitlements (entitled → doors; not
 *            entitled → pointer + metadata + notes, zero content)
 *   PATCH  { title } → rename (the collection's creator only)
 *   DELETE → delete the collection (the creator only)
 *
 * A reader who is not a current member of the collection's crew
 * gets a 404 — the same answer as a collection that doesn't exist,
 * so neither its title nor its notes are ever confirmed to an
 * outsider. A member who isn't the creator gets a 403 on rename /
 * delete (they can see the collection; the permission is the fact
 * being reported).
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see this collection." }, { status: 401 });
  }
  const { id } = await params;
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  const detail = await getCollectionDetail(access.user, access, id);
  if (!detail) {
    return NextResponse.json({ error: "That collection isn't available." }, { status: 404 });
  }
  return NextResponse.json({ collection: detail });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to rename a collection." }, { status: 401 });
  }
  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const title = sanitizeCollectionTitle((body as { title?: unknown })?.title);
  if (!title) {
    return NextResponse.json({ error: "Give the collection a title." }, { status: 400 });
  }
  const result = await renameCollection(access.user, id, title);
  if (result.status === "not_found") {
    return NextResponse.json({ error: "That collection isn't available." }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return NextResponse.json(
      { error: "Only the member who created this collection can rename it." },
      { status: 403 },
    );
  }
  if (result.status !== "ok") {
    return NextResponse.json({ error: "That rename didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, collection: result.value });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to delete a collection." }, { status: 401 });
  }
  const { id } = await params;
  const result = await deleteCollection(access.user, id);
  if (result.status === "not_found") {
    return NextResponse.json({ error: "That collection isn't available." }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return NextResponse.json(
      { error: "Only the member who created this collection can delete it." },
      { status: 403 },
    );
  }
  if (result.status !== "ok") {
    return NextResponse.json({ error: "That delete didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
