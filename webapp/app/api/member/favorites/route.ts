import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { addFavorite, listFavorites, removeFavorite } from "@/lib/memberdata.server";
import { sanitizeFavoriteKey } from "@/lib/memberdata";

/**
 * Library favorites (VDOC-2, rank 8) — the member's private ★ list
 * over the library catalog (lib/library.ts keys).
 *
 *   GET            → { favorites: string[] }
 *   PUT  { key }   → { ok: true, favorites }   (idempotent add)
 *   DELETE ?key=   → { ok: true, favorites }
 *
 * Identity comes ONLY from the server access seam; a signed-out
 * request gets a 401 and writes nothing. A key is accepted only if
 * it names a real catalog item (sanitizeFavoriteKey) — the store can
 * never accumulate pointers to things the library doesn't render.
 * Writes report failure honestly (502) so the UI never shows a star
 * the server didn't keep.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your favorites." }, { status: 401 });
  }
  return NextResponse.json({ favorites: await listFavorites(access.user) });
}

export async function PUT(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to save favorites." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const key = sanitizeFavoriteKey((body as { key?: unknown })?.key);
  if (!key) {
    return NextResponse.json({ error: "Unknown library item." }, { status: 400 });
  }
  if (!(await addFavorite(access.user, key))) {
    return NextResponse.json({ error: "That favorite didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, favorites: await listFavorites(access.user) });
}

export async function DELETE(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to change favorites." }, { status: 401 });
  }
  const key = sanitizeFavoriteKey(new URL(request.url).searchParams.get("key"));
  if (!key) {
    return NextResponse.json({ error: "Unknown library item." }, { status: 400 });
  }
  if (!(await removeFavorite(access.user, key))) {
    return NextResponse.json({ error: "That change didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, favorites: await listFavorites(access.user) });
}
