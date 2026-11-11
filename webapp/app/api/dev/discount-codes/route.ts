import { NextResponse } from "next/server";
import { DEV_GRANT_KEY_HEADER, devRoutesEnabled } from "@/lib/devroutes";
import {
  FENCE_CLOSED_DETAIL,
  GRANT_KEY_MISMATCH_DETAIL,
  GRANT_KEY_MISSING_DETAIL,
  GRANT_KEY_UNCONFIGURED_DETAIL,
  devGrantKeyValid,
  grantKeyConfigured,
  refuseDevRoute,
} from "@/lib/devroutes.server";
import {
  codeByString,
  DiscountRegisterError,
  drawAndIssue,
  expireCodeSnapshot,
  mintBatch,
  registerHealth,
  registerSnapshot,
  seedPooledFixtures,
  voidBatch,
  voidCode,
} from "@/lib/discount-codes.server";
import { closeDiscountBindingHold } from "@/lib/store.server";

/**
 * DEV ONLY ops face for the PLUS10 discount-code register
 * (scripts/discount-codes-harness.mjs drives this). Stands behind the
 * same three fence layers as dev/owner-grant (the F-2 cure):
 * PD_DEV_ROUTES=1, the grant key, and the Supabase-mode 409 — so the
 * mint action can never run against production tables through this
 * route; the register's own Supabase path is exercised by the
 * migration + sitting, and the production mint runs ops-side with
 * the service role at the launch sitting.
 *
 * Actions (POST {action, ...}):
 *   seed        {count, mintedBy} — DEV FIXTURE pooled rows
 *                 (ls_discount_id "dev-fixture-*"; no LS contact).
 *   mint        {count?, mintedBy} — the real mint routine against
 *                 whatever LEMONSQUEEZY_API_BASE_URL points at (the
 *                 harness points it at its fixture LS API server;
 *                 this route is never the live-mint path).
 *   force-issue {userId, email, productSlug?} — the RAW pool draw,
 *                 so the one-live-code refusal surfaces by name.
 *   state       — register snapshot + pool health.
 *   void-code   {code, mintedBy} — void ONE live code (the §5.2
 *                 leak response's single-code door).
 *   void-batch  {batchId, mintedBy} — void every POOLED code in a
 *                 batch (the §5.2 wholesale-leak response).
 *   close-hold  {orderId, closeAction: "grant"|"refund", mintedBy} —
 *                 the S-4 hold-closure act (grant by hand / record
 *                 a refund closure) with its register event. In
 *                 production this act runs ops-side under the
 *                 service role; this face is its dev twin.
 *   expire-stale {codeId, mintedBy} — expire from a SNAPSHOT the
 *                 caller captured earlier (the cure harness passes
 *                 a pre-burn snapshot to prove the state guard
 *                 refuses to overwrite a landed burn — audit S-2).
 */
export async function POST(request: Request) {
  if (!devRoutesEnabled()) {
    return refuseDevRoute("dev/discount-codes", FENCE_CLOSED_DETAIL);
  }
  if (!grantKeyConfigured()) {
    return refuseDevRoute("dev/discount-codes", GRANT_KEY_UNCONFIGURED_DETAIL);
  }
  const presentedKey = request.headers.get(DEV_GRANT_KEY_HEADER);
  if (!devGrantKeyValid(presentedKey)) {
    return refuseDevRoute(
      "dev/discount-codes",
      presentedKey ? GRANT_KEY_MISMATCH_DETAIL : GRANT_KEY_MISSING_DETAIL,
    );
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ ok: false, reason: "supabase mode" }, { status: 409 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, reason: "bad json" }, { status: 400 });
  }
  const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  try {
    switch (body.action) {
      case "state": {
        return NextResponse.json({
          ok: true,
          health: await registerHealth(),
          snapshot: await registerSnapshot(),
        });
      }
      case "seed": {
        const count = num(body.count) ?? 0;
        if (count < 1 || count > 500) {
          return NextResponse.json({ ok: false, reason: "count out of range" }, { status: 400 });
        }
        const seeded = await seedPooledFixtures({
          count,
          mintedBy: str(body.mintedBy) ?? "dev-harness",
        });
        return NextResponse.json({ ok: true, seeded: seeded.codes.length, batchId: seeded.batchId });
      }
      case "mint": {
        const result = await mintBatch({
          mintedBy: str(body.mintedBy) ?? "dev-harness",
          count: num(body.count) ?? undefined,
        });
        return NextResponse.json({ ok: true, ...result });
      }
      case "force-issue": {
        const userId = str(body.userId);
        const email = str(body.email);
        if (!userId || !email) {
          return NextResponse.json({ ok: false, reason: "userId + email required" }, { status: 400 });
        }
        const row = await drawAndIssue({
          userId,
          email,
          context: `dev:force-issue${str(body.productSlug) ? `:${str(body.productSlug)}` : ""}`,
          actor: `ops:${str(body.mintedBy) ?? "dev-harness"}`,
        });
        return NextResponse.json({ ok: true, code: row.code, state: row.state });
      }
      case "void-code": {
        const codeStr = str(body.code);
        if (!codeStr) return NextResponse.json({ ok: false, reason: "code required" }, { status: 400 });
        const row = await codeByString(codeStr);
        if (!row) return NextResponse.json({ ok: false, reason: "code not in register" }, { status: 404 });
        const r = await voidCode({
          code: row,
          actor: `ops:${str(body.mintedBy) ?? "dev-harness"}`,
          reason: str(body.reason) ?? "ops_void",
        });
        return NextResponse.json({ ok: true, ...r });
      }
      case "void-batch": {
        const batchId = str(body.batchId);
        if (!batchId) return NextResponse.json({ ok: false, reason: "batchId required" }, { status: 400 });
        const r = await voidBatch({
          batchId,
          actor: `ops:${str(body.mintedBy) ?? "dev-harness"}`,
          reason: str(body.reason) ?? "batch_leak_response",
        });
        return NextResponse.json({ ok: true, ...r });
      }
      case "close-hold": {
        const orderId = str(body.orderId);
        const action = body.closeAction === "refund" ? "refund" : body.closeAction === "grant" ? "grant" : null;
        if (!orderId || !action) {
          return NextResponse.json({ ok: false, reason: "orderId + closeAction (grant|refund) required" }, { status: 400 });
        }
        const r = await closeDiscountBindingHold({
          orderId,
          action,
          actor: `ops:${str(body.mintedBy) ?? "dev-harness"}`,
          // F-5: the refund class the closure act carries, when the
          // operator states one at the act (else the closure's
          // capture records "unclassified").
          refundClass:
            body.refundClass === "ordinary" ||
            body.refundClass === "d4_removal" ||
            body.refundClass === "unclassified"
              ? body.refundClass
              : undefined,
        });
        return NextResponse.json({ ok: true, ...r });
      }
      case "expire-stale": {
        // The caller passes the SNAPSHOT row it captured earlier
        // (the harness reads it from `state` before a burn lands);
        // expireCodeSnapshot's state guard decides from the LIVE
        // row, never from this snapshot.
        const snap = body.snapshot as { id?: unknown } | null;
        if (!snap || typeof snap !== "object" || typeof snap.id !== "string") {
          return NextResponse.json({ ok: false, reason: "snapshot row required" }, { status: 400 });
        }
        const r = await expireCodeSnapshot({
          code: snap as never,
          actor: `ops:${str(body.mintedBy) ?? "dev-harness"}`,
        });
        return NextResponse.json({ ok: true, applied: r.applied, state: r.row.state, redeemedOrderId: r.row.redeemedOrderId });
      }
      default:
        return NextResponse.json({ ok: false, reason: "unknown action" }, { status: 400 });
    }
  } catch (e) {
    if (e instanceof DiscountRegisterError) {
      return NextResponse.json({ ok: false, error: e.kind, detail: e.message });
    }
    return NextResponse.json({
      ok: false,
      error: "threw",
      detail: e instanceof Error ? e.message : String(e),
    });
  }
}
