import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { validateEnteredResult } from "@/lib/second-attempt";
import { listEnteredResults, recordEnteredResult } from "@/lib/second-attempt.server";

/**
 * The entered-result endpoint (U10 Rescue Door, Oct 27, 2026) — the
 * ONLY door into the entered-result store, and it opens for exactly
 * one person: the signed-in member the results belong to.
 *
 * R-4 is enforced by construction here, not by care: identity comes
 * from the verified session (getServerAccess), never from the
 * body; the validator builds the stored entry from named fields
 * only, so a body carrying someone else's user id — or a price, or
 * a discount — has those fields dropped before anything is stored;
 * and the read returns the caller's own rows, because the store has
 * no other read to give. No other route, page, or surface reads
 * this store.
 *
 * Writes are validated on EVERY call against the report-form rules
 * in lib/second-attempt.ts (a score NFPA never discloses, an EMT
 * "fail" above the passing point, an ICC pass carrying a number —
 * each is refused as not-the-report's-form, with one honest
 * sentence; the refusal names no rule the member could game,
 * because there is nothing to gain: an entered result grants
 * nothing, prices nothing, and is read by no one else).
 */

function todayLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your entered results." }, { status: 401 });
  }
  const rows = await listEnteredResults(access.user);
  return NextResponse.json({ results: rows.map((r) => r.result) });
}

export async function POST(request: Request) {
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "That request didn't parse." }, { status: 400 });
  }
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to enter a result — it's your data, and it lives in your record." }, { status: 401 });
  }
  const entry = validateEnteredResult(body, todayLocal());
  if (!entry) {
    return NextResponse.json(
      {
        error:
          "That entry doesn't match what the score report prints. Check the fields against your report — the form only takes what the report actually shows.",
      },
      { status: 400 },
    );
  }
  const row = await recordEnteredResult(access.user, entry);
  if (!row) {
    return NextResponse.json(
      { error: "Your result couldn't be saved just now. Nothing was recorded — try again in a moment." },
      { status: 503 },
    );
  }
  return NextResponse.json({ result: row.result });
}
