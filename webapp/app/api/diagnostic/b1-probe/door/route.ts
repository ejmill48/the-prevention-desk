import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { recordB1ProbeEvent } from "@/lib/b1-probe.server";

/**
 * The probe's door counter (G-23, Oct 29, 2026): the client fires
 * this once when the probe's intake mounts — doors opened, the first
 * of the three uptake counters the Secretary tallies. Metadata only:
 * no body is read, nothing about the visitor is stored beyond the
 * event itself and, where signed in, the member's own account id
 * from the server access seam. Counting never blocks the door: any
 * failure still answers ok.
 */
export async function POST() {
  let userId: string | null = null;
  try {
    const access = await getServerAccess();
    userId = access.user?.id ?? null;
  } catch {
    userId = null;
  }
  await recordB1ProbeEvent("door_opened", null, userId);
  return NextResponse.json({ ok: true });
}
