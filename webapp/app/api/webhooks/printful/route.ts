import { NextResponse } from "next/server";
import { recordWebhookEvent } from "@/lib/observability.server";

/**
 * Printful webhook — the Station Store's fulfillment intake
 * (Setup Wave, Nov 15, 2026).
 *
 * Printful posts a JSON event object for every fulfillment event on
 * the store (order_created, order_failed, order_canceled,
 * package_shipped, package_returned, stock_updated, …). This
 * handler's ONLY effect is a durable, scrubbed row in the estate's
 * webhook intake record (recordWebhookEvent →
 * lib/observability.server.ts → webhook_events): the event type,
 * the Printful order id when the payload carries one, and the
 * outcome. It grants nothing, fulfills nothing, and changes no
 * store state — fulfillment truth remains the Printful surface
 * itself; this is the estate's own log that an event arrived.
 *
 * The event object is accepted GENERICALLY: any non-empty string
 * `type` is recorded (namespaced "printful:<type>" in the shared
 * log, whose rows otherwise carry Lemon Squeezy event names —
 * Printful's "order_created" must never read as an LS row). No
 * allowlist exists, so a Printful event type this build has never
 * heard of is still logged, never dropped.
 *
 * STORE SCOPE: the intake is the Station Store's (Printful store
 * 18938127, the Shopify-connected store of record). A well-formed
 * event naming a DIFFERENT store id is rowed outcome "ignored",
 * reason "other_store", and acknowledged 200 — it is a real
 * Printful event, just not this store's intake. An event carrying
 * no store id is recorded as received (older payload shapes omit
 * it; the row is a log line, not an act).
 *
 * AUTHENTICATION — THE HONEST POSTURE: Printful's webhook surface
 * signs nothing and sends no secret header; there is NOTHING a
 * caller can present that proves it is Printful. This endpoint
 * therefore authenticates no one, and the record says so plainly.
 * The exposure is bounded by the handler's shape: the only write
 * it can ever make is an append-only scrubbed ops row (the seam
 * accepts no raw payload, no email, no amounts), so a forged POST
 * can create noise rows in webhook_events and nothing else — no
 * grant, no fulfillment action, no state change rides this route.
 * If Printful ever offers signed deliveries, verification lands
 * here in the LS route's form before any of that changes.
 *
 * RESPONSE SEMANTICS (the LS route's discipline, mirrored):
 *   - RECEIVED / IGNORED → 200 (Printful retries non-200s; a
 *     logged event must never be redelivered into a duplicate).
 *   - INVALID JSON → 400, rowed eventType "printful:unparseable",
 *     outcome "refused", reason "invalid_json".
 *   - MALFORMED BODY → 400, rowed eventType "printful:malformed",
 *     outcome "refused", reason naming the shape-failure class
 *     (valid JSON is not necessarily an event: a non-object body,
 *     a missing/empty `type`, or a non-object `data` / `store` of
 *     the wrong type). No order ref is extracted from a body that
 *     failed shape — nothing in it is trusted enough to record.
 * Recording never throws (the seam's discipline), so a failed
 * record write can never change an event's answer.
 */

/** The Station Store's Printful store id (the connector's store
 *  census of record: 18938127 "Station Store", shopify). */
const STATION_STORE_ID = 18938127;

interface PrintfulPayload {
  type?: string;
  store?: number | string;
  data?: {
    order?: { id?: number | string };
    order_id?: number | string;
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * SHAPE GUARD (the LS route's F-1 discipline, in kind). Runs on the
 * parsed body BEFORE any property is read off it: the body must be
 * a plain object carrying a non-empty string `type`; `data`, when
 * present, must be a plain object; `store`, when present, must be
 * a number or string. Returns the shape-failure class (stored as
 * the row's reason) or null when the event is recordable.
 */
function shapeErrorOf(parsed: unknown): string | null {
  if (!isPlainObject(parsed)) return "non_object_body";
  if (typeof parsed.type !== "string" || parsed.type.length === 0) {
    return "missing_type";
  }
  if (parsed.data !== undefined && parsed.data !== null && !isPlainObject(parsed.data)) {
    return "invalid_data";
  }
  if (
    parsed.store !== undefined &&
    parsed.store !== null &&
    typeof parsed.store !== "number" &&
    typeof parsed.store !== "string"
  ) {
    return "invalid_store";
  }
  return null;
}

/** The Printful order id the payload carries — data.order.id on the
 *  order/package event shapes, data.order_id where Printful sends
 *  it flat. Absent becomes null (stock-shaped events carry no order). */
function orderRefOf(payload: PrintfulPayload): string | null {
  const orderId = payload.data?.order?.id ?? payload.data?.order_id;
  return orderId != null && String(orderId) ? String(orderId) : null;
}

export async function POST(request: Request) {
  const rawBody = await request.text();

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    await recordWebhookEvent({
      eventType: "printful:unparseable",
      outcome: "refused",
      reason: "invalid_json",
    });
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const shapeError = shapeErrorOf(parsed);
  if (shapeError) {
    await recordWebhookEvent({
      eventType: "printful:malformed",
      outcome: "refused",
      reason: shapeError,
    });
    return NextResponse.json({ error: "Malformed event body." }, { status: 400 });
  }
  const payload = parsed as PrintfulPayload;
  const eventType = `printful:${payload.type}`;
  const orderRef = orderRefOf(payload);

  // Store scope: a well-formed event for another store is logged
  // as ignored, never as this store's intake.
  if (payload.store != null) {
    const storeId = Number(payload.store);
    if (Number.isFinite(storeId) && storeId !== STATION_STORE_ID) {
      await recordWebhookEvent({
        eventType,
        orderRef,
        outcome: "ignored",
        reason: "other_store",
      });
      return NextResponse.json({ received: true, ignored: "other_store" });
    }
  }

  await recordWebhookEvent({
    eventType,
    orderRef,
    outcome: "received",
  });
  return NextResponse.json({ received: true });
}
