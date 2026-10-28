import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { getConsentState, stampConsent } from "@/lib/recordings.server";

/**
 * The consent stamp (design §6.1, the GH-6 gate's design half).
 *
 *   GET  → the member's consent state (current version · stamped
 *          version · current?)
 *   POST → stamp the CURRENT consent version for this member.
 *
 * The stamp is the member's own act on the consent surface — a
 * recorded, versioned, timestamped consent, never a pre-ticked
 * box. A stamp of a retired version keeps old recordings valid
 * and gates NEW ones (battery 7).
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your consent state." }, { status: 401 });
  }
  return NextResponse.json({ consent: await getConsentState(access.user) });
}

export async function POST() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to record an answer." }, { status: 401 });
  }
  const consent = await stampConsent(access.user);
  return NextResponse.json({ ok: true, consent });
}
