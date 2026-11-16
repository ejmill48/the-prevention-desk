import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { recordWebhookEvent } from "@/lib/observability.server";

/**
 * Klaviyo webhook — the marketing intake endpoint (Setup Wave,
 * Nov 15, 2026; Money's spec: files/Setup Wave - Klaviyo Specs +
 * Plaid Formalization - Money - 2026-11-15.md, "Gated — Klaviyo
 * webhooks → D7 intake log").
 *
 * Klaviyo posts BATCHED event deliveries here: a JSON body
 * { data: [ { external_id, topic, payload }, … ], meta: { … } }
 * with up to 1,000 items per request, each item carrying its own
 * topic. Every verified item leaves one durable, scrubbed row in
 * the estate's webhook intake record (recordWebhookEvent →
 * lib/observability.server.ts → webhook_events): the topic, the
 * item's external_id, the Klaviyo profile id when the payload
 * carries one, outcome "received". The seam accepts no raw
 * payload, so no profile email or event property can be stored —
 * the row is the intake log line, exactly as the LS route's rows
 * are its reconciliation record.
 *
 * TOPICS: the wiring set of record is profile created · profile
 * subscribed to email marketing (Klaviyo topic
 * event:klaviyo.subscribed_to_email_marketing) · profile
 * unsubscribed (event:klaviyo.unsubscribed_from_email_marketing),
 * with list/segment membership topics welcome for cohort movement.
 * Topic ids are account-dynamic in Klaviyo (its Get Webhook Topics
 * surface enumerates them), so this endpoint hard-codes NO
 * allowlist: it records every verified item under its own topic
 * string (namespaced "klaviyo:<topic>" in the shared log). An
 * unwired topic can only arrive if the Klaviyo-side webhook was
 * configured to send it — the configuration is the fence, and
 * nothing received-and-verified is ever dropped on the floor here.
 *
 * SECURITY (Klaviyo's documented scheme, the LS route's posture in
 * kind): every delivery carries Klaviyo-Signature (hex HMAC-SHA256)
 * and Klaviyo-Timestamp headers. The expected signature is
 * HMAC-SHA256 over the RAW body, updated with the timestamp
 * string, keyed by KLAVIYO_WEBHOOK_SECRET — held server-side only,
 * never committed, never logged. The check runs before ANY item is
 * recorded. Posture when the secret is UNSET mirrors the LS route
 * exactly: in production mode (Supabase configured) the route
 * FAILS CLOSED — every delivery is rejected 401 — so the webhook
 * set must not be created in Klaviyo until the variable is set on
 * the deployment; unsigned acceptance remains for the local dev
 * store only, with a console warning. A body whose
 * meta.klaviyo_webhook_id disagrees with the Klaviyo-Webhook-Id
 * header is also refused (Klaviyo's own guidance: a mismatch
 * indicates potential malicious activity — do not process), rowed
 * as a refusal with reason "webhook_id_mismatch".
 *
 * RESPONSE SEMANTICS (the LS route's discipline, mirrored;
 * Klaviyo expects 200/201/202 within 5 seconds and retries
 * anything else with backoff):
 *   - RECORDED → 200 with the item count.
 *   - BAD SIGNATURE → 401, rowed eventType
 *     "klaviyo:bad-signature", outcome "refused" — nothing in an
 *     unverified body is trusted enough to record as an event.
 *   - INVALID JSON → 400, rowed "klaviyo:unparseable" / "refused"
 *     / "invalid_json".
 *   - MALFORMED BODY → 400, rowed "klaviyo:malformed" /
 *     "refused", reason naming the shape-failure class: a
 *     non-object body, a missing/non-array/empty `data`, an item
 *     that is not a plain object or carries no non-empty string
 *     `topic`, a non-object `payload` or `meta` when present.
 * Recording never throws (the seam's discipline), so a failed
 * record write can never change a delivery's answer.
 */

interface KlaviyoItem {
  external_id?: string | number;
  topic?: string;
  payload?: unknown;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function verifySignature(
  rawBody: string,
  signature: string | null,
  timestamp: string | null,
): boolean {
  const secret = process.env.KLAVIYO_WEBHOOK_SECRET;
  if (!secret) {
    // Fail closed in real production (Supabase mode): an unsigned
    // delivery would write intake rows for anyone who can POST.
    // Unsigned acceptance remains for the local dev store only.
    // (The LS route's P7 posture, mirrored.)
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      console.error("[webhook:klaviyo] KLAVIYO_WEBHOOK_SECRET unset in production mode — rejecting unsigned delivery");
      return false;
    }
    console.warn("[webhook:klaviyo] KLAVIYO_WEBHOOK_SECRET unset — accepting unsigned delivery (dev only)");
    return true;
  }
  if (!signature || !timestamp) return false;
  // Klaviyo's construction: HMAC-SHA256 over the raw body, then
  // updated with the Klaviyo-Timestamp header value, hex digest.
  const expected = createHmac("sha256", secret)
    .update(rawBody)
    .update(timestamp)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * SHAPE GUARD (the LS route's F-1 discipline, in kind). Runs on the
 * parsed body AFTER signature verification, BEFORE any property is
 * read for recording: the body must be a plain object; `data` must
 * be a non-empty array; every item must be a plain object carrying
 * a non-empty string `topic`, with `payload` a plain object when
 * present; `meta`, when present, must be a plain object. Returns
 * the shape-failure class (stored as the row's reason) or null.
 */
function shapeErrorOf(parsed: unknown): string | null {
  if (!isPlainObject(parsed)) return "non_object_body";
  if (parsed.data === undefined || parsed.data === null) return "missing_data";
  if (!Array.isArray(parsed.data)) return "invalid_data";
  if (parsed.data.length === 0) return "empty_data";
  for (const item of parsed.data) {
    if (!isPlainObject(item)) return "invalid_item";
    if (typeof item.topic !== "string" || item.topic.length === 0) {
      return "missing_topic";
    }
    if (item.payload !== undefined && item.payload !== null && !isPlainObject(item.payload)) {
      return "invalid_payload";
    }
  }
  if (parsed.meta !== undefined && parsed.meta !== null && !isPlainObject(parsed.meta)) {
    return "invalid_meta";
  }
  return null;
}

/** The Klaviyo profile id an item's payload names — the Get Event
 *  shape's payload.data.relationships.profile.data.id, walked with
 *  a guard at every level. Absent becomes null. Stored in the row's
 *  orderRef field: for this intake the profile is the reference the
 *  row is about, as an order id is for the payment rails. */
function profileRefOf(item: KlaviyoItem): string | null {
  if (!isPlainObject(item.payload)) return null;
  const data = item.payload.data;
  if (!isPlainObject(data)) return null;
  const relationships = data.relationships;
  if (!isPlainObject(relationships)) return null;
  const profile = relationships.profile;
  if (!isPlainObject(profile)) return null;
  const profileData = profile.data;
  if (!isPlainObject(profileData)) return null;
  const id = profileData.id;
  return typeof id === "string" && id ? id : null;
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("klaviyo-signature");
  const timestamp = request.headers.get("klaviyo-timestamp");
  const webhookIdHeader = request.headers.get("klaviyo-webhook-id");

  if (!verifySignature(rawBody, signature, timestamp)) {
    // Rowed as a refusal with NOTHING extracted from the
    // unverified body — no topic, no profile ref is trusted.
    await recordWebhookEvent({
      eventType: "klaviyo:bad-signature",
      outcome: "refused",
      reason: "invalid_signature",
    });
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    await recordWebhookEvent({
      eventType: "klaviyo:unparseable",
      outcome: "refused",
      reason: "invalid_json",
    });
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const shapeError = shapeErrorOf(parsed);
  if (shapeError) {
    await recordWebhookEvent({
      eventType: "klaviyo:malformed",
      outcome: "refused",
      reason: shapeError,
    });
    return NextResponse.json({ error: "Malformed event body." }, { status: 400 });
  }
  const body = parsed as { data: KlaviyoItem[]; meta?: { klaviyo_webhook_id?: unknown } };

  // Klaviyo's consistency check: the body's meta webhook id must
  // match the delivery header's, when both are present.
  const metaWebhookId =
    typeof body.meta?.klaviyo_webhook_id === "string" ? body.meta.klaviyo_webhook_id : null;
  if (metaWebhookId && webhookIdHeader && metaWebhookId !== webhookIdHeader) {
    await recordWebhookEvent({
      eventType: "klaviyo:bad-signature",
      outcome: "refused",
      reason: "webhook_id_mismatch",
    });
    return NextResponse.json({ error: "Webhook id mismatch." }, { status: 401 });
  }

  let recorded = 0;
  for (const item of body.data) {
    await recordWebhookEvent({
      eventId: item.external_id != null && String(item.external_id) ? String(item.external_id) : null,
      eventType: `klaviyo:${item.topic}`,
      orderRef: profileRefOf(item),
      outcome: "received",
    });
    recorded += 1;
  }
  return NextResponse.json({ received: true, recorded });
}
