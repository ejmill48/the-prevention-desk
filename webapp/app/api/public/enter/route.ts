import { NextResponse } from "next/server";
import { decideFoundingTesterSubmission } from "@/lib/founding-tester";
import { recordFoundingTesterEntry } from "@/lib/founding-tester.server";

/**
 * POST /api/public/enter — the Founding Tester one-step entry's
 * receiving end (Eric's funnel-cure ruling via the seat,
 * Nov 11, 2026).
 *
 * Exempt from the proxy gate by exact name (GATE_PUBLIC_PATHS,
 * lib/film.ts), on the ruling itself: the Nov 8 posts' failure
 * was a door a signed-out visitor could not reach, so this
 * write is public the way the launch-list capture is public —
 * it stores entries only and serves nothing.
 *
 * The decision (honeypot · window · fields) is the shared pure
 * module's (lib/founding-tester.ts) — this handler adds only
 * the transport discipline and the store:
 *  - a bounded per-IP rate limit (the launch-list capture's
 *    pattern). The limit is set for THIS surface: entries
 *    arrive from shared connections — a station house entering
 *    together is the normal case, not abuse — so the cap is
 *    20 per 10 minutes per IP. Over it, the answer is the same
 *    plain success and nothing is stored (the family's
 *    pretend-success discipline: nothing distinguishes a
 *    limited caller, and no honest state leaks).
 *  - responses: accept → 200 { ok: true, entryNumber } (the
 *    count of record, from the store); invalid → 400 with the
 *    decision's plain line; closed → 410; store unavailable
 *    (migration 0071 not yet applied) → 503, saying the entry
 *    wasn't recorded. Never a fake success over a failed store.
 */

const MAX_BODY_CHARS = 4096;
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_TRACKED_IPS = 10_000;
const hits = new Map<string, number[]>();

function pruneHits(now: number): void {
  if (hits.size <= MAX_TRACKED_IPS) return;
  for (const [key, stamps] of hits) {
    if (!stamps.some((t) => now - t < RATE_WINDOW_MS)) hits.delete(key);
  }
  while (hits.size > MAX_TRACKED_IPS) {
    const oldest = hits.keys().next().value;
    if (oldest === undefined) break;
    hits.delete(oldest);
  }
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  pruneHits(now);
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

export async function POST(request: Request) {
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 },
    );
  }
  if (raw.length > MAX_BODY_CHARS) {
    return NextResponse.json(
      { ok: false, error: "Entry too large." },
      { status: 413 },
    );
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 },
    );
  }

  const ip =
    (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: true });
  }

  const decision = decideFoundingTesterSubmission(body, Date.now());
  if (decision.kind === "bot") {
    return NextResponse.json({ ok: true });
  }
  if (decision.kind === "closed") {
    return NextResponse.json(
      {
        ok: false,
        error: "Entries are closed \u2014 the window ended Sunday, Nov 15, 2026, at 10:06 AM PT.",
      },
      { status: 410 },
    );
  }
  if (decision.kind === "invalid") {
    return NextResponse.json(
      { ok: false, error: decision.error },
      { status: 400 },
    );
  }

  const result = await recordFoundingTesterEntry(decision.entry);
  if (!result.persisted) {
    return NextResponse.json(
      {
        ok: false,
        error: "The entry desk isn\u2019t open yet, so this entry wasn\u2019t recorded.",
      },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true, entryNumber: result.entryNumber });
}
