import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/cookies";
import { devRoutesEnabled } from "@/lib/devroutes";
import {
  FENCE_CLOSED_DETAIL,
  GRANT_KEY_MISSING_DETAIL,
  GRANT_KEY_MISMATCH_DETAIL,
  GRANT_KEY_UNCONFIGURED_DETAIL,
  devGrantKeyValid,
  grantKeyConfigured,
  refuseDevRoute,
} from "@/lib/devroutes.server";
import {
  addCompPersona,
  compStatusFor,
  createCompProfiles,
  deleteCompProfile,
  expireCompNow,
  getCompByEmail,
  getCompBySeat,
  switchCompPersona,
} from "@/lib/comp.server";
import type { CertSlug, SessionUser } from "@/lib/types";

/**
 * DEV ONLY — the reviewer-comp program's operator + tester seam
 * (lib/comp.server.ts). Fenced exactly like the dev family: the
 * PD_DEV_ROUTES flag gates everything, Supabase mode refuses, and the
 * operator actions (create · expire-now · delete · status-by-seat)
 * additionally require the grant key, as /api/dev/owner-grant does.
 * Tester actions (persona add/switch, own-status GET) authenticate by
 * the dev session cookie and only ever touch the caller's own comp
 * profile. Production has no such route: the sitting's steps run
 * through the ops script's --prod variant (build record, Comp Review
 * Program).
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

async function fence(request: Request): Promise<NextResponse | null> {
  if (!devRoutesEnabled()) return refuseDevRoute("dev/comp", FENCE_CLOSED_DETAIL);
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ ok: false, reason: "supabase mode" }, { status: 409 });
  }
  void request;
  return null;
}

async function keyFence(request: Request): Promise<NextResponse | null> {
  const base = await fence(request);
  if (base) return base;
  if (!grantKeyConfigured()) return refuseDevRoute("dev/comp", GRANT_KEY_UNCONFIGURED_DETAIL);
  const presented = request.headers.get("x-pd-dev-grant-key");
  if (!presented) return refuseDevRoute("dev/comp", GRANT_KEY_MISSING_DETAIL);
  if (!devGrantKeyValid(presented)) return refuseDevRoute("dev/comp", GRANT_KEY_MISMATCH_DETAIL);
  return null;
}

export async function GET(request: Request) {
  const blocked = await fence(request);
  if (blocked) return blocked;
  const session = sessionFrom(request);
  if (!session) return NextResponse.json({ ok: false, reason: "no dev session" }, { status: 401 });
  const record = await getCompByEmail(session.email);
  if (!record) return NextResponse.json({ ok: true, comp: null });
  const status = await compStatusFor(session.email);
  return NextResponse.json({
    ok: true,
    comp: {
      seat: record.seat,
      state: status?.state ?? record.state,
      activatedAt: record.activatedAt,
      expiresAt: record.expiresAt,
      activePersonaId: record.activePersonaId,
      personas: record.personas,
    },
  });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid json" }, { status: 400 });
  }
  const action = typeof body.action === "string" ? body.action : "";

  // ---- operator actions (grant key) --------------------------------
  if (action === "create" || action === "status" || action === "expire-now" || action === "delete") {
    const blocked = await keyFence(request);
    if (blocked) return blocked;
    if (action === "create") {
      const by = typeof body.by === "string" ? body.by.trim() : "";
      if (!by) return NextResponse.json({ ok: false, reason: "by required" }, { status: 400 });
      const profiles = await createCompProfiles(by);
      return NextResponse.json({
        ok: true,
        profiles: profiles.map((p) => ({ seat: p.seat, email: p.email, state: p.state, userId: p.userId })),
      });
    }
    const seat = typeof body.seat === "string" ? body.seat : "";
    const record = await getCompBySeat(seat);
    if (!record) return NextResponse.json({ ok: false, reason: "no such seat" }, { status: 404 });
    if (action === "status") {
      const status = await compStatusFor(record.email);
      return NextResponse.json({ ok: true, seat: record.seat, email: record.email, record, status });
    }
    if (action === "expire-now") {
      const rows = await expireCompNow(seat);
      const status = await compStatusFor(record.email);
      return NextResponse.json({ ok: true, seat, rowsRewritten: rows, status });
    }
    // delete
    const deleted = await deleteCompProfile(seat);
    return NextResponse.json({
      ok: true,
      seat,
      deletedAt: deleted?.deletedAt ?? null,
      deletionVerified: deleted?.deletionVerified ?? false,
      personasCleared: deleted?.personasClearedAtDeletion ?? null,
    });
  }

  // ---- tester actions (own session only) ---------------------------
  if (action === "persona-add" || action === "persona-switch") {
    const blocked = await fence(request);
    if (blocked) return blocked;
    const session = sessionFrom(request);
    if (!session) return NextResponse.json({ ok: false, reason: "no dev session" }, { status: 401 });
    const record = await getCompByEmail(session.email);
    if (!record) return NextResponse.json({ ok: false, reason: "not a comp profile" }, { status: 403 });
    if (action === "persona-add") {
      const label = typeof body.label === "string" ? body.label : "";
      const displayName = typeof body.displayName === "string" ? body.displayName : "";
      const targetCerts = Array.isArray(body.targetCerts)
        ? (body.targetCerts.filter((c) => typeof c === "string") as CertSlug[])
        : [];
      const examDate = typeof body.examDate === "string" && body.examDate ? body.examDate : null;
      if (!label.trim() || !displayName.trim()) {
        return NextResponse.json({ ok: false, reason: "label and displayName required" }, { status: 400 });
      }
      const persona = await addCompPersona(record.seat, { label, displayName, targetCerts, examDate });
      if (!persona) return NextResponse.json({ ok: false, reason: "profile not live" }, { status: 409 });
      return NextResponse.json({ ok: true, persona });
    }
    const personaId = typeof body.personaId === "string" ? body.personaId : null;
    const updated = await switchCompPersona(record.seat, personaId);
    if (!updated) return NextResponse.json({ ok: false, reason: "switch failed" }, { status: 409 });
    return NextResponse.json({ ok: true, activePersonaId: updated.activePersonaId, personas: updated.personas });
  }

  return NextResponse.json({ ok: false, reason: "unknown action" }, { status: 400 });
}
