import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/cookies";
import { devRoutesEnabled } from "@/lib/devroutes";
import { FENCE_CLOSED_DETAIL, refuseDevRoute } from "@/lib/devroutes.server";
import {
  recordConsent,
  reviewerStateFor,
  submitBugNote,
  submitInstrument,
  submitReview,
  withdrawConsent,
  type InstrumentKind,
} from "@/lib/reviewer.server";
import type { SessionUser } from "@/lib/types";

/**
 * DEV ONLY — the reviewer surfaces seam (lib/reviewer.server.ts),
 * fenced exactly like /api/dev/comp: PD_DEV_ROUTES gates everything,
 * Supabase mode refuses, and every action authenticates by the dev
 * session cookie and touches ONLY the caller's own comp profile.
 * Production runs these surfaces on migration 0040's tables behind
 * the sitting's Phase I step (see the tester-surfaces build record).
 */

function sessionFrom(request: Request): SessionUser | null {
  const header = request.headers.get("cookie") ?? "";
  const raw = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as unknown;
    if (typeof parsed === "object" && parsed !== null) {
      const { id, email } = parsed as { id?: unknown; email?: unknown };
      if (typeof id === "string" && typeof email === "string") return { id, email };
    }
  } catch {
    /* fall through */
  }
  return null;
}

async function fence(): Promise<NextResponse | null> {
  if (!devRoutesEnabled()) return refuseDevRoute("dev/reviewer", FENCE_CLOSED_DETAIL);
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ ok: false, reason: "supabase mode" }, { status: 409 });
  }
  return null;
}

export async function GET(request: Request) {
  const blocked = await fence();
  if (blocked) return blocked;
  const session = sessionFrom(request);
  if (!session) return NextResponse.json({ ok: false, reason: "no dev session" }, { status: 401 });
  const reviewer = await reviewerStateFor(session.email);
  return NextResponse.json({ ok: true, reviewer });
}

const KINDS: InstrumentKind[] = ["day0", "mid", "exit"];

export async function POST(request: Request) {
  const blocked = await fence();
  if (blocked) return blocked;
  const session = sessionFrom(request);
  if (!session) return NextResponse.json({ ok: false, reason: "no dev session" }, { status: 401 });
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid json" }, { status: 400 });
  }
  const action = typeof body.action === "string" ? body.action : "";
  const fail = (r: { error: string }) => NextResponse.json({ ok: false, reason: r.error }, { status: 422 });

  if (action === "consent") {
    const r = await recordConsent(session.email, body);
    return "error" in r ? fail(r) : NextResponse.json({ ok: true, consent: r });
  }
  if (action === "instrument") {
    const kind = body.kind as InstrumentKind;
    if (!KINDS.includes(kind)) return NextResponse.json({ ok: false, reason: "unknown instrument" }, { status: 400 });
    const payload = typeof body.payload === "object" && body.payload !== null ? (body.payload as Record<string, unknown>) : {};
    const r = await submitInstrument(session.email, kind, payload);
    return "error" in r ? fail(r) : NextResponse.json({ ok: true, instrument: r });
  }
  if (action === "review") {
    const r = await submitReview(session.email, typeof body.body === "string" ? body.body : "");
    return "error" in r ? fail(r) : NextResponse.json({ ok: true, review: r });
  }
  if (action === "note") {
    const r = await submitBugNote(
      session.email,
      typeof body.surface === "string" ? body.surface : "",
      typeof body.body === "string" ? body.body : "",
    );
    return "error" in r ? fail(r) : NextResponse.json({ ok: true, note: r });
  }
  if (action === "withdraw") {
    const choice = body.choice === "note" ? "note" : "remove";
    const done = await withdrawConsent(session.email, choice);
    return NextResponse.json({ ok: done }, { status: done ? 200 : 422 });
  }
  return NextResponse.json({ ok: false, reason: "unknown action" }, { status: 400 });
}
