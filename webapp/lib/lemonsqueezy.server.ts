/**
 * SERVER-ONLY — the Lemon Squeezy API client (the read/write seam the
 * discount-code register reconciles and mints through).
 *
 * Until this module, the estate never called the LS API from the app:
 * checkout is hosted URLs (lib/checkout.ts) and grants arrive by
 * webhook. The binding register (design of record: files/Discount
 * Code Integrity - Pool and Binding Register Design - 2026-10-26.md)
 * needs two API legs the webhook payload cannot supply:
 *
 *   1. REDEMPTION READ (OI-1's closing leg). The order_created payload
 *      carries NO discount code. The LS Discount Redemption object
 *      does: its attributes carry `discount_code` — "The discount code
 *      that was used at checkout" — alongside discount_id / order_id
 *      (docs.lemonsqueezy.com/api/discount-redemptions/the-discount-
 *      redemption-object, read Oct 26, 2026). So the follow-up read is
 *      ONE call: GET /v1/discount-redemptions?filter[order_id]={id}
 *      (the list endpoint's order filter, confirmed in the API's
 *      client surface). The order id here is LS's NUMERIC order id
 *      (the webhook payload's data.id), not the estate's order key
 *      (attributes.identifier).
 *
 *   2. DISCOUNT CREATE + READ-BACK (the mint routine). POST
 *      /v1/discounts with the proven shape (standing spec: 10% ·
 *      percent · duration once · is_limited_to_products ·
 *      is_limited_redemptions · max_redemptions 1 · the 13-variant
 *      relationship), then GET /v1/discounts/{id} to confirm LS holds
 *      exactly what was asked before the register records the code —
 *      a code whose LS creation or read-back fails is never pooled.
 *
 * Configuration: LEMONSQUEEZY_API_KEY (server-only; the estate's LS
 * connector key is NOT this — this is the app's own runtime key, set
 * at the sitting). LEMONSQUEEZY_API_BASE_URL overrides the API root
 * (the dev face points it at a fixture server shaped exactly like
 * the documented responses; production leaves it unset).
 *
 * Every function fails SOFT to a typed unavailable result — a network
 * or API failure must never throw into the webhook (a 500 there makes
 * LS redeliver a grant that already landed). Callers decide what an
 * unavailable read means; the register's reconciliation treats it as
 * "proceed on the amount/fence path and log", never as a hold.
 */

const DEFAULT_BASE = "https://api.lemonsqueezy.com/v1";

export function lsApiConfigured(): boolean {
  return Boolean(process.env.LEMONSQUEEZY_API_KEY);
}

function lsApiBase(): string {
  return (process.env.LEMONSQUEEZY_API_BASE_URL || DEFAULT_BASE).replace(/\/+$/, "");
}

interface LsResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
}

async function lsFetch<T>(path: string, init?: RequestInit): Promise<LsResult<T>> {
  const key = process.env.LEMONSQUEEZY_API_KEY;
  if (!key) return { ok: false, status: 0, data: null };
  try {
    const res = await fetch(`${lsApiBase()}${path}`, {
      ...init,
      headers: {
        Accept: "application/vnd.api+json",
        "Content-Type": "application/vnd.api+json",
        Authorization: `Bearer ${key}`,
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    return { ok: true, status: res.status, data: (await res.json()) as T };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

/* ------------------------------------------------------------------ */
/* Redemption read (webhook reconciliation)                            */
/* ------------------------------------------------------------------ */

export interface LsRedemption {
  redemptionId: string;
  discountId: string;
  /** The code string actually used at checkout (the redemption
   *  object's own `discount_code` attribute). */
  code: string;
}

interface DiscountRedemptionListJson {
  data?: Array<{
    id?: string | number;
    attributes?: {
      discount_id?: number | string;
      discount_code?: string;
    };
  }>;
}

export type RedemptionRead =
  | { state: "read"; redemption: LsRedemption | null }
  | { state: "unavailable"; status: number }
  | { state: "drift"; status: number };

/**
 * Validate a discount-redemptions LIST payload against the documented
 * shape (audit S-3 cure, Oct 26, 2026): the payload must be an object
 * whose `data` is an ARRAY, and every row must be an object carrying
 * an `attributes` object whose `discount_code` is a non-empty string
 * (the documented Discount Redemption object always carries it).
 * Returns the rows when the shape is exactly that, or null when the
 * shape has DRIFTED (rows nested differently, the array replaced by
 * an object, the attribute missing or renamed). Drift is NOT "none":
 * a drifted payload must never be read as a positive "nothing was
 * redeemed" verdict — that silent miss was the audit's S-3(a) defect.
 * An EMPTY array is valid and means "read, none" honestly.
 */
function redemptionRowsOf(json: DiscountRedemptionListJson | null): Array<{
  id?: string | number;
  attributes?: { discount_id?: number | string; discount_code?: string };
}> | null {
  if (!json || typeof json !== "object") return null;
  if (!Array.isArray(json.data)) return null;
  for (const row of json.data) {
    if (!row || typeof row !== "object") return null;
    const attrs = (row as { attributes?: unknown }).attributes;
    if (!attrs || typeof attrs !== "object") return null;
    const code = (attrs as { discount_code?: unknown }).discount_code;
    if (typeof code !== "string" || !code) return null;
  }
  return json.data;
}

/**
 * The discount redemption LS recorded for an order, or null when the
 * order redeemed nothing. Three honest outcomes (audit S-3):
 * `unavailable` (no key, network failure, non-200) — no read
 * happened; `drift` (a 200 whose payload fails the documented
 * shape) — a read happened but cannot be trusted, treated by
 * callers as unavailable and logged LOUDLY; `read` — the payload
 * matched the documented shape, and `redemption: null` then means
 * LS truly recorded no redemption for this order. Reconciliation
 * may only act on a read that actually happened AND validated.
 */
export async function fetchOrderRedemption(lsOrderNumericId: string): Promise<RedemptionRead> {
  if (!lsOrderNumericId || !lsApiConfigured()) return { state: "unavailable", status: 0 };
  const qs = new URLSearchParams({ "filter[order_id]": lsOrderNumericId });
  const res = await lsFetch<DiscountRedemptionListJson>(`/discount-redemptions?${qs.toString()}`);
  if (!res.ok || !res.data) return { state: "unavailable", status: res.status };
  const rows = redemptionRowsOf(res.data);
  if (!rows) return { state: "drift", status: res.status };
  const row = rows[0];
  if (!row) return { state: "read", redemption: null };
  return {
    state: "read",
    redemption: {
      redemptionId: row.id != null ? String(row.id) : "",
      discountId: row.attributes?.discount_id != null ? String(row.attributes.discount_id) : "",
      code: row.attributes!.discount_code!,
    },
  };
}

export type RedemptionCountRead =
  | { state: "read"; count: number }
  | { state: "unavailable"; status: number }
  | { state: "drift"; status: number };

/**
 * How many redemptions LS has recorded against ONE discount object —
 * the LS leg of the §3.5 aggregate burn-down check (the register
 * compares its own burn count against this; see registerHealth in
 * lib/discount-codes.server.ts). Same three honest outcomes as the
 * order read: a drifted payload is never a count of zero.
 */
export async function fetchDiscountRedemptionCount(lsDiscountId: string): Promise<RedemptionCountRead> {
  if (!lsDiscountId || !lsApiConfigured()) return { state: "unavailable", status: 0 };
  const qs = new URLSearchParams({ "filter[discount_id]": lsDiscountId });
  const res = await lsFetch<DiscountRedemptionListJson>(`/discount-redemptions?${qs.toString()}`);
  if (!res.ok || !res.data) return { state: "unavailable", status: res.status };
  const rows = redemptionRowsOf(res.data);
  if (!rows) return { state: "drift", status: res.status };
  return { state: "read", count: rows.length };
}

/* ------------------------------------------------------------------ */
/* Discount create + read-back (the mint routine)                      */
/* ------------------------------------------------------------------ */

export interface LsDiscountShape {
  id: string;
  code: string;
  amount: number;
  amountType: string;
  duration: string | null;
  isLimitedToProducts: boolean;
  isLimitedRedemptions: boolean;
  maxRedemptions: number | null;
  status: string | null;
}

interface DiscountJson {
  data?: {
    id?: string | number;
    attributes?: {
      code?: string;
      amount?: number;
      amount_type?: string;
      duration?: string | null;
      is_limited_to_products?: boolean;
      is_limited_redemptions?: boolean;
      max_redemptions?: number | null;
      status?: string | null;
    };
  };
}

function shapeOf(json: DiscountJson): LsDiscountShape | null {
  const d = json.data;
  const a = d?.attributes;
  if (!d || d.id == null || !a || typeof a.code !== "string") return null;
  return {
    id: String(d.id),
    code: a.code,
    amount: typeof a.amount === "number" ? a.amount : -1,
    amountType: typeof a.amount_type === "string" ? a.amount_type : "",
    duration: a.duration ?? null,
    isLimitedToProducts: a.is_limited_to_products === true,
    isLimitedRedemptions: a.is_limited_redemptions === true,
    maxRedemptions: typeof a.max_redemptions === "number" ? a.max_redemptions : null,
    status: typeof a.status === "string" ? a.status : null,
  };
}

/** Create one discount in the proven PLUS10 shape. Returns the LS
 *  discount id on a 201, or null on any failure (the caller counts
 *  the failure and never pools the code). */
export async function createLsDiscount(input: {
  storeId: string;
  code: string;
  name: string;
  variantIds: string[];
}): Promise<{ id: string } | null> {
  const body = {
    data: {
      type: "discounts",
      attributes: {
        name: input.name,
        code: input.code,
        amount: 10,
        amount_type: "percent",
        duration: "once",
        is_limited_to_products: true,
        is_limited_redemptions: true,
        max_redemptions: 1,
      },
      relationships: {
        store: { data: { type: "stores", id: input.storeId } },
        variants: {
          data: input.variantIds.map((id) => ({ type: "variants", id })),
        },
      },
    },
  };
  const res = await lsFetch<DiscountJson>("/discounts", {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!res.ok || !res.data?.data?.id) return null;
  return { id: String(res.data.data.id) };
}

/** Read one discount back — the mint's confirmation that LS holds
 *  the code in exactly the proven shape before it enters the pool. */
export async function getLsDiscount(id: string): Promise<LsDiscountShape | null> {
  const res = await lsFetch<DiscountJson>(`/discounts/${encodeURIComponent(id)}`);
  if (!res.ok || !res.data) return null;
  return shapeOf(res.data);
}

/** Archive one discount (DELETE /v1/discounts/{id}) — the term-end
 *  end for a live code (design §1.5: expired = archived in LS). True
 *  only on a confirmed 204. */
export async function archiveLsDiscount(id: string): Promise<boolean> {
  const key = process.env.LEMONSQUEEZY_API_KEY;
  if (!key) return false;
  try {
    const res = await fetch(`${lsApiBase()}/discounts/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: {
        Accept: "application/vnd.api+json",
        Authorization: `Bearer ${key}`,
      },
    });
    return res.status === 204 || res.ok;
  } catch {
    return false;
  }
}
