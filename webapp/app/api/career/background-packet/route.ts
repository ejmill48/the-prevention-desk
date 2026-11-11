import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { ownsProduct } from "@/lib/entitlements";
import { deletePacketDoc, getPacketDoc, savePacketDoc } from "@/lib/packet.server";
import { sanitizePacketDoc } from "@/lib/packet";

/**
 * The member's private background packet document (Background Packet
 * Builder, 2026-10-19) — their real personal-history packet, organized
 * section by section in their own account space.
 *
 *   GET    → { owned, doc }   (doc only when the member owns the tool;
 *                              null when never saved)
 *   PUT    { doc } → { ok: true, doc }
 *   DELETE → { ok: true }     (the member removes their document)
 *
 * ACCESS (the build record's §3 posture): the API answers 401
 * signed-out, a locked state (403 on write, owned:false + no document
 * on read) signed-in without the product, and the document only for
 * its owner. Identity comes ONLY from the server access seam. The
 * packet is the member's most sensitive private material: never
 * shared, never scored, never read by any other feature, and never
 * logged — this route handles counts and shapes only.
 */
const SLUG = "background-packet-builder";

export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to open your background packet builder." }, { status: 401 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  const owned = ownsProduct(access.entitlements, SLUG);
  return NextResponse.json({ owned, doc: owned ? await getPacketDoc(access.user) : null });
}

export async function PUT(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to save your packet." }, { status: 401 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!ownsProduct(access.entitlements, SLUG)) {
    return NextResponse.json(
      { error: "The Background Packet Builder isn't in your library yet — nothing was saved." },
      { status: 403 },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const doc = sanitizePacketDoc(
    typeof body === "object" && body !== null ? (body as Record<string, unknown>).doc : null,
  );
  if (!doc) {
    return NextResponse.json({ error: "That packet didn't parse — nothing was saved." }, { status: 400 });
  }
  const saved = await savePacketDoc(access.user, doc);
  if (!saved) {
    return NextResponse.json({ error: "That packet didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, doc: (await getPacketDoc(access.user)) ?? doc });
}

export async function DELETE() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to change your packet." }, { status: 401 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!ownsProduct(access.entitlements, SLUG)) {
    return NextResponse.json(
      { error: "The Background Packet Builder isn't in your library yet." },
      { status: 403 },
    );
  }
  const removed = await deletePacketDoc(access.user);
  if (!removed) {
    return NextResponse.json({ error: "There's no saved packet to remove." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
