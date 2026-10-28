import { NextResponse } from "next/server";
import { parseClientErrorReport, recordClientError } from "@/lib/observability.server";

/**
 * POST /api/client-errors — the receiving end of S-3 client error
 * capture (Remediation package, Oct 22, 2026). instrumentation-client.ts
 * (window error + unhandledrejection), app/error.tsx ("boundary"), and
 * app/global-error.tsx ("global") all POST scrubbed crash reports here:
 * message + stack + pathname + build id + digest + source, NOTHING else.
 *
 * NO AUTH — a signed-out crash matters exactly as much as a member's,
 * and a page that just lost its root layout cannot be asked to sign in
 * first. That is safe because of what this endpoint refuses to be:
 *
 *  - VALIDATION IS THE SEAM'S. parseClientErrorReport (lib/
 *    observability.server.ts) is the single validator: non-object body,
 *    missing/empty message, or a source outside the allowlist
 *    ("boundary" | "window" | "unhandledrejection" | "global") parses
 *    to null and the report is DROPPED. Unknown fields never reach the
 *    record — the parser builds the record from its allowlist only, so
 *    nothing beyond message/stack/route/buildId/digest/source can be
 *    stored no matter what a client (or an attacker) sends.
 *  - CAPS ARE THE SEAM'S TOO (OBS_CAPS: message 2000, stack 8000,
 *    route 512 pathname-only with query/hash stripped, buildId/digest
 *    128). Oversize FIELDS are truncated by the parser, never stored
 *    whole; recordClientError caps again on the way in. The client
 *    already slices message/stack to the same 2000/8000 (verified
 *    against instrumentation-client.ts and both error boundaries —
 *    no mismatch), so in practice the server caps bite only on
 *    non-browser callers.
 *  - OVERSIZE BODIES are refused whole: a legitimate report is ~11 KB
 *    of JSON at the field caps, so a body past MAX_BODY_CHARS is not
 *    a report at all — 413, nothing parsed, nothing stored.
 *
 * RESPONSES: 204 for every accepted OR dropped report (a dropped
 * report is not the crashing page's problem, and the reporters are
 * fire-and-forget by design — they never read the status); 400 ONLY
 * for a body that is not JSON at all; 413 for an oversize body.
 * recordClientError never throws, and its boolean is deliberately
 * not surfaced: persistence failing must not turn a crash report
 * into a second visible failure.
 */

const MAX_BODY_CHARS = 65536;

export async function POST(request: Request) {
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (raw.length > MAX_BODY_CHARS) {
    return NextResponse.json({ error: "Report too large." }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const record = parseClientErrorReport(body);
  if (record) {
    await recordClientError(record);
  }
  return new NextResponse(null, { status: 204 });
}
