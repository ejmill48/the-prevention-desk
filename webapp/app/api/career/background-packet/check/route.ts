import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { ownsProduct } from "@/lib/entitlements";
import { getResumeDoc, listPracticeSubmissions } from "@/lib/career.server";
import { getPacketDoc } from "@/lib/packet.server";
import {
  checkPacket,
  crossCheckPacket,
  packetWorksheet,
  sanitizePacketDoc,
  type PacketDoc,
} from "@/lib/packet";

/**
 * The packet checks (Background Packet Builder, 2026-10-19).
 *
 *   POST { doc? } → { report, cross, worksheet }
 *
 * With a `doc` in the body, the checks run over THAT document (the
 * member's unsaved edits); without one, they run over the saved
 * document. The checks are the deterministic rules in lib/packet.ts —
 * completeness, timeline reconciliation, disclosure pairing — plus,
 * at this explicit request only, cross-checks against the member's
 * OWN resume document and latest practice submission. Findings are
 * preparation findings, never a score, never a verdict about any
 * real process.
 *
 * PRIVACY (§3 posture): reports are computed on demand and NEVER
 * stored — the same documents + the same rules reproduce the same
 * report. Packet text is never logged; the cross-check runs
 * server-side, inside this request, against the member's own
 * documents only. Access mirrors the packet route: 401 signed-out,
 * 403 signed-in without the product.
 */
const SLUG = "background-packet-builder";

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to run the packet checks." }, { status: 401 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!ownsProduct(access.entitlements, SLUG)) {
    return NextResponse.json(
      { error: "The Background Packet Builder isn't in your library yet — nothing was checked." },
      { status: 403 },
    );
  }
  let body: unknown = null;
  try {
    const text = await request.text();
    body = text.trim() ? JSON.parse(text) : null;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  let doc: PacketDoc | null = null;
  const rawDoc =
    typeof body === "object" && body !== null ? (body as Record<string, unknown>).doc : undefined;
  if (rawDoc !== undefined && rawDoc !== null) {
    doc = sanitizePacketDoc(rawDoc);
    if (!doc) {
      return NextResponse.json({ error: "That packet didn't parse — nothing was checked." }, { status: 400 });
    }
  } else {
    doc = await getPacketDoc(access.user);
    if (!doc) {
      return NextResponse.json(
        { error: "No saved packet yet — save your draft first." },
        { status: 404 },
      );
    }
  }
  const [resume, submissions] = await Promise.all([
    getResumeDoc(access.user),
    listPracticeSubmissions(access.user),
  ]);
  const today = new Date();
  const report = checkPacket(doc, today);
  const cross = crossCheckPacket(doc, { resume, practice: submissions[0] ?? null }, today);
  const worksheet = packetWorksheet(doc, report, cross, today);
  return NextResponse.json({ report, cross, worksheet });
}
