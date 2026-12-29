import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { getRecordingBytes } from "@/lib/recordings.server";

/**
 * The playback door — the ONLY route that serves recording bytes
 * (design §4.1). Session-mediated: identity resolved by the server
 * seam → owner check (another member's id → 404, the house
 * isolation verdict; signed-out → 401) → bytes served with the
 * sniffed content type, `Content-Disposition: inline` (NEVER
 * attachment — recordings are played in-portal, not delivered as
 * files, §5 point 2), nosniff, private/no-store, and HTTP Range
 * support so seeking works.
 *
 * There is no signed URL, no public URL, and no direct storage
 * path for a recording anywhere in the product — this route is
 * the only door, and it exists only inside a session.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to hear your recordings." }, { status: 401 });
  }
  const { id } = await params;
  const found = await getRecordingBytes(access.user, id);
  if (!found) {
    return NextResponse.json({ error: "That recording isn't on your shelf." }, { status: 404 });
  }
  const total = found.bytes.length;
  const baseHeaders: Record<string, string> = {
    "Content-Type": found.entry.contentType,
    "Content-Disposition": "inline",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  };
  const range = request.headers.get("range");
  const match = range ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
  if (match) {
    const start = match[1] === "" ? 0 : Number(match[1]);
    const end = match[2] === "" ? total - 1 : Math.min(Number(match[2]), total - 1);
    if (Number.isFinite(start) && Number.isFinite(end) && start <= end && start < total) {
      const slice = found.bytes.subarray(start, end + 1);
      return new NextResponse(new Uint8Array(slice), {
        status: 206,
        headers: {
          ...baseHeaders,
          "Content-Range": `bytes ${start}-${end}/${total}`,
          "Content-Length": String(slice.length),
        },
      });
    }
    return new NextResponse(null, {
      status: 416,
      headers: { ...baseHeaders, "Content-Range": `bytes */${total}` },
    });
  }
  return new NextResponse(new Uint8Array(found.bytes), {
    status: 200,
    headers: { ...baseHeaders, "Content-Length": String(total) },
  });
}
