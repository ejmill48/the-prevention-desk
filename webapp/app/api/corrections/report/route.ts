import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { fileCorrectionReport } from "@/lib/corrections.server";
import { isPlausibleEmail, parseCorrectionReport } from "@/lib/corrections";

/**
 * POST /api/corrections/report — the corrections intake's single
 * receiving end (Hour 87; adoption of record: Eric, Nov 3, 2026,
 * with the misuse fail-safe as a condition).
 *
 * TWO CHANNELS, ONE QUEUE:
 *  - "public" — the /corrections/report face. No account; the
 *    reporter's email is required because it is the close-the-
 *    loop note's only route (D6) and the reporter key's public
 *    form. The pinpoint is enforced here exactly as the form
 *    enforces it at field level: item + contradicting source.
 *  - "member-flag" — the post-set review screen's flag (D1–D3).
 *    A session is REQUIRED (401 without one — the standing flag
 *    contract: flags come from members so the Desk can follow
 *    up); the item is pre-pinned from the review context
 *    (questionId); identity is the member key, inside triage
 *    only (seat build decision 1).
 *
 * RESPONSES ARE UNIFORM BY DESIGN: every recorded filing —
 * queued, folded into an open check, closed on receipt for no
 * pinpoint, or closed on receipt under the throttle — answers
 * the same 200 { ok: true }. The fail-safe's quiet limbs stay
 * quiet: nothing in the response lets a flooder distinguish
 * their state, and nothing accuses anyone of anything.
 *
 * THE ONE HONEST REFUSAL: when the store is unavailable —
 * migration 0063 stands STAGED-NOT-APPLIED until the Launch
 * Sitting — filing answers 503 and says nothing was recorded.
 * Never a fake success, never a silent drop.
 */

const MAX_BODY_CHARS = 16384;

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

  const channelRaw =
    typeof body === "object" && body !== null
      ? (body as { channel?: unknown }).channel
      : undefined;

  if (channelRaw === "member-flag") {
    const access = await getServerAccess();
    if (!access.user) {
      return NextResponse.json(
        { error: "Sign in to send a flag — flags come from members so we can follow up." },
        { status: 401 },
      );
    }
    const parsed = parseCorrectionReport(body, "member-flag");
    if (!parsed) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    const result = await fileCorrectionReport({
      channel: "member-flag",
      user: access.user,
      parsed,
    });
    if (!result.persisted) {
      return NextResponse.json(
        { error: "The report desk isn't open yet, so this flag wasn't recorded." },
        { status: 503 },
      );
    }
    return NextResponse.json({ ok: true });
  }

  const parsed = parseCorrectionReport(body, "public");
  if (!parsed) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (!parsed.email || !isPlausibleEmail(parsed.email)) {
    return NextResponse.json(
      { error: "An email is required so we can send you the outcome of the check." },
      { status: 400 },
    );
  }
  const result = await fileCorrectionReport({ channel: "public", user: null, parsed });
  if (!result.persisted) {
    return NextResponse.json(
      { error: "The report desk isn't open yet, so this report wasn't recorded." },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true });
}
