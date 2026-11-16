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
  RefundClassError,
  listRefundClassifications,
  recordRefundClassification,
  refundClassificationSnapshot,
} from "@/lib/refund-class.server";
import { effectiveClassifications } from "@/lib/refund-class";

/**
 * DEV ONLY ops face for the F-5 refund-classification record
 * (scripts/refund-class-harness.mjs drives this). Stands behind the
 * same three fence layers as dev/discount-codes (the F-2 cure):
 * PD_DEV_ROUTES=1, the grant key, and the Supabase-mode 409 — so a
 * classification can never be written against production tables
 * through this route. The record's primary writer is the capture
 * inside the refund-recording flow itself (revokeForOrder — see
 * lib/refund-class.server.ts); THIS route is the dev twin of the
 * human classification act (Eric's ordinary-vs-d4_removal
 * determination, which in production runs ops-side with the
 * service role), and a refund carrying no determination surfaces
 * as UNCLASSIFIED on the panel, never as ordinary.
 *
 * Actions (POST {action, ...}):
 *   classify {orderId, class, actor, actRef?, note?} — append ONE
 *              classification event for a refund act (append-only:
 *              a correction is a second classify for the same order,
 *              never an edit).
 *   state    — the log snapshot + per-order effective classes.
 * There is NO update/delete action, by design — any other action
 * string is refused 400. The record is append-only end to end.
 */
export async function POST(request: Request) {
  if (!devRoutesEnabled()) {
    return refuseDevRoute("dev/refund-class", FENCE_CLOSED_DETAIL);
  }
  if (!grantKeyConfigured()) {
    return refuseDevRoute("dev/refund-class", GRANT_KEY_UNCONFIGURED_DETAIL);
  }
  const presentedKey = request.headers.get(DEV_GRANT_KEY_HEADER);
  if (!devGrantKeyValid(presentedKey)) {
    return refuseDevRoute(
      "dev/refund-class",
      presentedKey ? GRANT_KEY_MISMATCH_DETAIL : GRANT_KEY_MISSING_DETAIL,
    );
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json(
      { ok: false, reason: "supabase mode" },
      { status: 409 },
    );
  }
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, reason: "bad json" },
      { status: 400 },
    );
  }
  const str = (v: unknown) =>
    typeof v === "string" && v.trim() ? v.trim() : null;
  try {
    switch (body.action) {
      case "classify": {
        const orderId = str(body.orderId);
        const actor = str(body.actor);
        if (!orderId || !actor) {
          return NextResponse.json(
            { ok: false, reason: "orderId + actor required" },
            { status: 400 },
          );
        }
        const event = await recordRefundClassification({
          orderId,
          refundClass: body.class as never,
          actor,
          actRef: str(body.actRef),
          note: str(body.note),
        });
        return NextResponse.json({ ok: true, event });
      }
      case "state": {
        const snapshot = await refundClassificationSnapshot();
        const events = await listRefundClassifications();
        const effective = [...effectiveClassifications(events).values()];
        return NextResponse.json({
          ok: true,
          counts: snapshot.counts,
          events: snapshot.events,
          effective,
        });
      }
      default:
        return NextResponse.json(
          {
            ok: false,
            reason:
              "unknown action — the refund-class record is append-only (classify | state); no update/delete exists",
          },
          { status: 400 },
        );
    }
  } catch (err) {
    if (err instanceof RefundClassError) {
      return NextResponse.json(
        { ok: false, reason: err.code, detail: err.message },
        { status: 400 },
      );
    }
    throw err;
  }
}
