import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";
import { ownsProduct } from "./entitlements";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { grantKeyFor } from "./vouchers.server";
import type {
  ComponentCodeStateView,
  ComponentKind,
  Entitlement,
  SessionUser,
} from "./types";

/**
 * SERVER-ONLY — component-code inventory (migration
 * 0029_component_codes.sql in production; a JSON file in dev — the same
 * dual-mode pattern as lib/vouchers.server.ts).
 *
 * The component-code system generalizes the EMT Voucher Bundle's reveal
 * pattern (Ruling Sheet — Material Plus Shirt Bundle, Oct 21, 2026;
 * Option A adopted at the seat Oct 22, 2026) to physical components
 * delivered as pre-generated, single-use Shopify discount codes: a buyer
 * of a material + shirt bundle is assigned ONE code per component,
 * account-bound, and reveals it in the library. The code's fixed amount
 * equals the garment's shelf anchor (tee $29.99 · crewneck $39.99), so
 * at the store checkout the buyer pays exactly the labeled size step +
 * shipping — a percentage code would silently eat the step and break
 * the transparent add-on law, so it is never used.
 *
 * The rules this module exists to enforce (the voucher discipline, with
 * the one difference the ruling sheet names):
 *  - A code value is read ONLY here, with the service role, and leaves
 *    the server ONLY for the buyer it is assigned to — at reveal, and on
 *    that same owner's later status reads once revealed. Pre-reveal
 *    reads select metadata columns only.
 *  - One code per grant per component: the grant key is the
 *    entitlement's processor order id (`ent:<entitlement id>` for
 *    grants without one). Assignment is idempotent per grant key.
 *  - Reveal stamps revealed_at exactly once. Reveal is NOT the point of
 *    no return for a shirt code — redemption (the store order) is. A
 *    revealed-but-unredeemed code is VOIDED when its order is refunded
 *    (it can never be redeemed afterward, and it never returns to
 *    stock: its value has been seen). An UNREVEALED assignment returns
 *    to stock on refund. A REDEEMED code is the buyer's shirt — refund
 *    math, not inventory, handles it (lib/bundle-refunds.ts).
 *  - Empty inventory is a state, not an error: the buyer sees "being
 *    prepared" and the next read after a pool is loaded draws a code.
 */

import { COMPONENT_KINDS, COMPONENT_SPECS, componentForSlug } from "./components";

/** Every component the account's active entitlements entitle it to. */
export function ownedComponents(entitlements: Entitlement[]): ComponentKind[] {
  return COMPONENT_KINDS.filter((kind) =>
    COMPONENT_SPECS[kind].grantingSlugs.some((slug) => ownsProduct(entitlements, slug)),
  );
}

type ComponentStatus = "in_stock" | "assigned" | "revealed" | "redeemed" | "voided";

interface AssignedRow {
  id: string;
  status: ComponentStatus;
  assignedOrderId: string | null;
  assignedAt: string | null;
  revealedAt: string | null;
  redeemedAt: string | null;
  expiresAt: string | null;
}

interface ComponentCodeStore {
  /** Idempotent per grant key. Returns the assigned row id, or null when
   *  inventory is empty or the draw was refused. */
  assign(userId: string, grantKey: string, component: ComponentKind): Promise<string | null>;
  /** The row assigned to this user for this component, if any (never
   *  another user's). Live states only (assigned / revealed / redeemed). */
  assignedFor(userId: string, component: ComponentKind): Promise<AssignedRow | null>;
  /** The code value for a row ALREADY revealed, owned by this user. */
  revealedCodeFor(
    userId: string,
    component: ComponentKind,
  ): Promise<{ code: string; revealedAt: string; redeemedAt: string | null } | null>;
  /** Stamp-once reveal. Returns the code + original reveal timestamp. */
  reveal(
    userId: string,
    component: ComponentKind,
  ): Promise<{ code: string; revealedAt: string } | null>;
  /** Refund/revocation path for one grant: UNREVEALED assignments return
   *  to stock; REVEALED-but-unredeemed codes are VOIDED (never re-sold,
   *  never redeemable again); REDEEMED codes are untouched. */
  releaseForOrder(grantKey: string): Promise<{ released: number; voided: number }>;
  /** Stamp a revealed code redeemed (the store order exists). Only the
   *  revealed → redeemed transition is legal; anything else is refused. */
  markRedeemed(rowId: string, orderRef: string | null, redeemedAt: string): Promise<boolean>;
  /** Account deletion prep. UNREVEALED assignments return to stock;
   *  REVEALED-unredeemed codes are voided and detached; REDEEMED codes
   *  stay redeemed (delivered) but are detached, so the row keeps its
   *  delivery record without blocking the profile delete. THROWS on
   *  failure: deletion must fail closed. */
  prepareForAccountDeletion(
    userIds: string[],
    grantKeys: string[],
  ): Promise<{ released: number; voided: number; detachedDelivered: number }>;
}

function getComponentCodeStore(): ComponentCodeStore | null {
  if (supabaseConfigured()) {
    // Production without the service key has no safe inventory path —
    // fail closed (states degrade to "preparing") rather than
    // half-working. The sitting checklist carries the key.
    return supabaseAdminConfigured() ? new SupabaseComponentCodeStore() : null;
  }
  return new DevComponentCodeStore();
}

// ---------------------------------------------------------------------------

interface ComponentDbRow {
  id: string;
  component: string;
  status: ComponentStatus;
  assigned_user_id: string | null;
  assigned_order_id: string | null;
  assigned_at: string | null;
  revealed_at: string | null;
  redeemed_at: string | null;
  code_expires_at: string | null;
}

function toAssignedRow(row: ComponentDbRow): AssignedRow {
  return {
    id: row.id,
    status: row.status,
    assignedOrderId: row.assigned_order_id,
    assignedAt: row.assigned_at,
    revealedAt: row.revealed_at,
    redeemedAt: row.redeemed_at,
    expiresAt: row.code_expires_at,
  };
}

class SupabaseComponentCodeStore implements ComponentCodeStore {
  async assign(userId: string, grantKey: string, component: ComponentKind): Promise<string | null> {
    const { data, error } = await supabaseAdmin().rpc("component_assign", {
      p_user_id: userId,
      p_order_id: grantKey,
      p_component: component,
    });
    if (error) {
      // A unique_violation here means a racing draw won the same grant —
      // the assignment exists; the caller's re-read will find it.
      console.error(`[component-codes] assign failed for grant ${grantKey}: ${error.message}`);
      return null;
    }
    return typeof data === "string" ? data : null;
  }

  async assignedFor(userId: string, component: ComponentKind): Promise<AssignedRow | null> {
    // Metadata columns ONLY — the code column is deliberately not
    // selected for a status read.
    const { data, error } = await supabaseAdmin()
      .from("component_codes")
      .select(
        "id, component, status, assigned_order_id, assigned_at, revealed_at, redeemed_at, code_expires_at",
      )
      .eq("assigned_user_id", userId)
      .eq("component", component)
      .in("status", ["assigned", "revealed", "redeemed"])
      .order("assigned_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error(`[component-codes] assignment read failed for ${userId}: ${error.message}`);
      return null;
    }
    return data ? toAssignedRow(data as ComponentDbRow) : null;
  }

  async revealedCodeFor(userId: string, component: ComponentKind) {
    const { data, error } = await supabaseAdmin()
      .from("component_codes")
      .select("code, revealed_at, redeemed_at")
      .eq("assigned_user_id", userId)
      .eq("component", component)
      .in("status", ["revealed", "redeemed"])
      .order("assigned_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (error || !data) return null;
    const row = data as { code: string; revealed_at: string; redeemed_at: string | null };
    return { code: row.code, revealedAt: row.revealed_at, redeemedAt: row.redeemed_at };
  }

  async reveal(userId: string, component: ComponentKind) {
    const { data, error } = await supabaseAdmin().rpc("component_reveal", {
      p_user_id: userId,
      p_component: component,
    });
    if (error) {
      console.error(`[component-codes] reveal failed for ${userId}: ${error.message}`);
      return null;
    }
    const row = (data as { code: string; revealed_at: string }[] | null)?.[0];
    return row ? { code: row.code, revealedAt: row.revealed_at } : null;
  }

  async releaseForOrder(grantKey: string) {
    const { data, error } = await supabaseAdmin().rpc("component_release_for_order", {
      p_order_id: grantKey,
    });
    if (error) {
      console.error(`[component-codes] release failed for grant ${grantKey}: ${error.message}`);
      return { released: 0, voided: 0 };
    }
    const row = (data as { released: number; voided: number }[] | null)?.[0];
    return { released: row?.released ?? 0, voided: row?.voided ?? 0 };
  }

  async markRedeemed(rowId: string, orderRef: string | null, redeemedAt: string) {
    const { data, error } = await supabaseAdmin()
      .from("component_codes")
      .update({ status: "redeemed", redeemed_at: redeemedAt, shopify_order_ref: orderRef })
      .eq("id", rowId)
      .eq("status", "revealed")
      .select("id");
    if (error) {
      console.error(`[component-codes] mark-redeemed failed for row ${rowId}: ${error.message}`);
      return false;
    }
    return (data?.length ?? 0) > 0;
  }

  async prepareForAccountDeletion(userIds: string[], grantKeys: string[]) {
    const admin = supabaseAdmin();
    const clearAssignment = {
      status: "in_stock",
      assigned_user_id: null,
      assigned_order_id: null,
      assigned_at: null,
    } as const;
    let released = 0;
    if (userIds.length > 0) {
      const byUser = await admin
        .from("component_codes")
        .update(clearAssignment)
        .eq("status", "assigned")
        .in("assigned_user_id", userIds)
        .select("id");
      if (byUser.error) {
        throw new Error(`[component-codes] deletion release (by user) failed: ${byUser.error.message}`);
      }
      released += byUser.data?.length ?? 0;
    }
    if (grantKeys.length > 0) {
      const byGrant = await admin
        .from("component_codes")
        .update(clearAssignment)
        .eq("status", "assigned")
        .in("assigned_order_id", grantKeys)
        .select("id");
      if (byGrant.error) {
        throw new Error(`[component-codes] deletion release (by grant) failed: ${byGrant.error.message}`);
      }
      released += byGrant.data?.length ?? 0;
    }
    // Revealed-but-unredeemed: the value has been seen — VOID the code
    // and detach the holder. The Shopify-side code must also be
    // deactivated (ops act; a voided row in the sweep list is the flag).
    let voided = 0;
    if (userIds.length > 0) {
      const voidRes = await admin
        .from("component_codes")
        .update({ status: "voided", assigned_user_id: null })
        .eq("status", "revealed")
        .in("assigned_user_id", userIds)
        .select("id");
      if (voidRes.error) {
        throw new Error(`[component-codes] deletion void failed: ${voidRes.error.message}`);
      }
      voided = voidRes.data?.length ?? 0;
    }
    // Redeemed: delivered (a shirt exists) — detach the holder only; the
    // row stays as the delivery record.
    let detachedDelivered = 0;
    if (userIds.length > 0) {
      const detach = await admin
        .from("component_codes")
        .update({ assigned_user_id: null })
        .eq("status", "redeemed")
        .in("assigned_user_id", userIds)
        .select("id");
      if (detach.error) {
        throw new Error(`[component-codes] deletion detach (redeemed) failed: ${detach.error.message}`);
      }
      detachedDelivered = detach.data?.length ?? 0;
    }
    return { released, voided, detachedDelivered };
  }
}

// ---------------------------------------------------------------------------

interface DevComponentRow {
  id: string;
  code: string;
  component: ComponentKind;
  status: ComponentStatus;
  assignedUserId: string | null;
  assignedOrderId: string | null;
  poolNote: string;
  assignedAt: string | null;
  revealedAt: string | null;
  redeemedAt: string | null;
  shopifyOrderRef: string | null;
  codeExpiresAt: string | null;
  createdAt: string;
}

interface DevComponentDb {
  codes: DevComponentRow[];
}

// PD_DEVDB_DIR: per-run isolated store for test batteries (see
// lib/vouchers.server.ts); unset it resolves to the server cwd.
const DEV_DB_PATH = path.join(
  process.env.PD_DEVDB_DIR ?? process.cwd(),
  ".devdb-component-codes.json",
);
const EMPTY_DEV_DB: DevComponentDb = { codes: [] };

let devCache: DevComponentDb | null = null;
let devLoadPromise: Promise<DevComponentDb> | null = null;
let devFingerprint: string | null = null;
const NO_FILE = "no-file";
function fingerprint(raw: string | null): string {
  return raw === null ? NO_FILE : createHash("sha256").update(raw).digest("hex");
}
function parseDevDb(raw: string): DevComponentDb {
  const parsed = JSON.parse(raw) as Partial<DevComponentDb>;
  return { codes: Array.isArray(parsed.codes) ? parsed.codes : [] };
}

function loadDevDb(): Promise<DevComponentDb> {
  if (devCache) return Promise.resolve(devCache);
  if (!devLoadPromise) {
    devLoadPromise = (async () => {
      try {
        const raw = await fs.readFile(DEV_DB_PATH, "utf8");
        devCache = parseDevDb(raw);
        devFingerprint = fingerprint(raw);
      } catch {
        devCache = { ...EMPTY_DEV_DB };
        devFingerprint = fingerprint(null);
      }
      return devCache;
    })();
  }
  return devLoadPromise;
}

async function persistDevDb(): Promise<void> {
  if (!devCache) return;
  const raw = JSON.stringify(devCache, null, 1);
  try {
    await fs.writeFile(DEV_DB_PATH, raw, "utf8");
    devFingerprint = fingerprint(raw);
  } catch {
    // read-only fs — dev store degrades to in-memory
  }
}

/** Revalidate the dev component-code cache against the committed file
 *  (the account-deletion path calls this alongside the voucher twin). */
export async function refreshDevComponentCodeStoreIfFileChanged(): Promise<void> {
  if (!devCache) {
    await loadDevDb();
    return;
  }
  let raw: string | null = null;
  try {
    raw = await fs.readFile(DEV_DB_PATH, "utf8");
  } catch {
    raw = null;
  }
  if (fingerprint(raw) === devFingerprint) return;
  if (raw === null) {
    devCache = { codes: [] };
    devFingerprint = fingerprint(null);
    devLoadPromise = Promise.resolve(devCache);
    return;
  }
  try {
    devCache = parseDevDb(raw);
    devFingerprint = fingerprint(raw);
    devLoadPromise = Promise.resolve(devCache);
  } catch {
    // torn read — keep the cache
  }
}

function liveRowFor(db: DevComponentDb, userId: string, component: ComponentKind) {
  return db.codes
    .filter(
      (c) =>
        c.assignedUserId === userId &&
        c.component === component &&
        (c.status === "assigned" || c.status === "revealed" || c.status === "redeemed"),
    )
    .sort((a, b) => (a.assignedAt ?? "").localeCompare(b.assignedAt ?? ""))[0];
}

class DevComponentCodeStore implements ComponentCodeStore {
  async assign(userId: string, grantKey: string, component: ComponentKind): Promise<string | null> {
    const db = await loadDevDb();
    // Synchronous critical section from here (single Node process).
    const existing = db.codes.find(
      (c) => c.assignedOrderId === grantKey && c.component === component,
    );
    if (existing) return existing.id;
    const stock = db.codes
      .filter((c) => c.component === component && c.status === "in_stock")
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))[0];
    if (!stock) return null;
    stock.status = "assigned";
    stock.assignedUserId = userId;
    stock.assignedOrderId = grantKey;
    stock.assignedAt = new Date().toISOString();
    const id = stock.id;
    await persistDevDb();
    return id;
  }

  async assignedFor(userId: string, component: ComponentKind): Promise<AssignedRow | null> {
    const db = await loadDevDb();
    const row = liveRowFor(db, userId, component);
    if (!row) return null;
    return {
      id: row.id,
      status: row.status,
      assignedOrderId: row.assignedOrderId,
      assignedAt: row.assignedAt,
      revealedAt: row.revealedAt,
      redeemedAt: row.redeemedAt,
      expiresAt: row.codeExpiresAt,
    };
  }

  async revealedCodeFor(userId: string, component: ComponentKind) {
    const db = await loadDevDb();
    const row = db.codes.find(
      (c) =>
        c.assignedUserId === userId &&
        c.component === component &&
        (c.status === "revealed" || c.status === "redeemed") &&
        c.revealedAt,
    );
    return row
      ? { code: row.code, revealedAt: row.revealedAt as string, redeemedAt: row.redeemedAt }
      : null;
  }

  async reveal(userId: string, component: ComponentKind) {
    const db = await loadDevDb();
    const row = liveRowFor(db, userId, component);
    if (!row) return null;
    if (row.status === "assigned") {
      row.status = "revealed";
      row.revealedAt = new Date().toISOString();
    }
    if (!row.revealedAt) return null;
    const out = { code: row.code, revealedAt: row.revealedAt };
    await persistDevDb();
    return out;
  }

  async releaseForOrder(grantKey: string) {
    const db = await loadDevDb();
    let released = 0;
    let voided = 0;
    for (const row of db.codes) {
      if (row.assignedOrderId !== grantKey) continue;
      if (row.status === "assigned") {
        row.status = "in_stock";
        row.assignedUserId = null;
        row.assignedOrderId = null;
        row.assignedAt = null;
        released++;
      } else if (row.status === "revealed") {
        // Seen but unredeemed: void it. It never returns to stock and
        // can never be redeemed after this (the Shopify-side code is
        // deactivated by the ops sweep; the row is the sweep's flag).
        row.status = "voided";
        voided++;
      }
    }
    await persistDevDb();
    return { released, voided };
  }

  async markRedeemed(rowId: string, orderRef: string | null, redeemedAt: string) {
    const db = await loadDevDb();
    const row = db.codes.find((c) => c.id === rowId);
    if (!row || row.status !== "revealed") return false;
    row.status = "redeemed";
    row.redeemedAt = redeemedAt;
    row.shopifyOrderRef = orderRef;
    await persistDevDb();
    return true;
  }

  async prepareForAccountDeletion(userIds: string[], grantKeys: string[]) {
    const db = await loadDevDb();
    const users = new Set(userIds);
    const keys = new Set(grantKeys);
    let released = 0;
    let voided = 0;
    let detachedDelivered = 0;
    for (const row of db.codes) {
      const heldByUser = row.assignedUserId !== null && users.has(row.assignedUserId);
      const heldByGrant = row.assignedOrderId !== null && keys.has(row.assignedOrderId);
      if (row.status === "assigned" && (heldByUser || heldByGrant)) {
        row.status = "in_stock";
        row.assignedUserId = null;
        row.assignedOrderId = null;
        row.assignedAt = null;
        released++;
      } else if (row.status === "revealed" && heldByUser) {
        row.status = "voided";
        row.assignedUserId = null;
        voided++;
      } else if (row.status === "redeemed" && heldByUser) {
        row.assignedUserId = null;
        detachedDelivered++;
      }
    }
    await persistDevDb();
    return { released, voided, detachedDelivered };
  }
}

// ---------------------------------------------------------------------------
// Redemption state — the Shopify side of the shirt leg.
//
// A code is REDEEMED when the store order exists. The Desk learns it two
// ways, both funneled through markRedeemed so the state machine has one
// door:
//   1. Provider sync — when Shopify Admin API env is configured
//      (SHOPIFY_SHOP_DOMAIN + SHOPIFY_ADMIN_ACCESS_TOKEN, server-only),
//      the code's discount node is read and a usage count > 0 reads as
//      redeemed. Any failure or ambiguity returns null ("unknown") —
//      the state NEVER moves on a guess.
//   2. Ops mark — the refund/fulfillment sweep in the Refund Ops
//      Runbook confirms redemptions from the store's Orders view and
//      stamps them through markComponentRedeemedOps (same transition,
//      named actor). This is the path in force until the API env exists.
// In dev, PD_COMPONENT_REDEEMED_CODES (comma-separated fake codes) stubs
// the provider so the harness can exercise the transition end-to-end.
// ---------------------------------------------------------------------------

export interface RedemptionCheck {
  redeemed: boolean;
  orderRef?: string | null;
  redeemedAt?: string | null;
}

export interface RedemptionProvider {
  check(code: string): Promise<RedemptionCheck | null>;
}

class ShopifyRedemptionProvider implements RedemptionProvider {
  constructor(
    private shopDomain: string,
    private accessToken: string,
  ) {}

  async check(code: string): Promise<RedemptionCheck | null> {
    try {
      const res = await fetch(`https://${this.shopDomain}/admin/api/2024-10/graphql.json`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Access-Token": this.accessToken,
        },
        body: JSON.stringify({
          query: `query($code: String!) {
            codeDiscountNodeByCode(code: $code) {
              id
              codeDiscount {
                __typename
                ... on DiscountCodeBasic {
                  codes(first: 5) { nodes { asyncUsageCount usageLimit } }
                }
              }
            }
          }`,
          variables: { code },
        }),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        data?: {
          codeDiscountNodeByCode?: {
            codeDiscount?: { codes?: { nodes?: { asyncUsageCount?: number }[] } };
          } | null;
        };
      };
      const nodes = json.data?.codeDiscountNodeByCode?.codeDiscount?.codes?.nodes;
      if (!nodes || nodes.length === 0) return null;
      const used = nodes.some((n) => (n.asyncUsageCount ?? 0) > 0);
      return { redeemed: used, orderRef: null, redeemedAt: null };
    } catch {
      return null; // unknown — the state never moves on a guess
    }
  }
}

class DevStubRedemptionProvider implements RedemptionProvider {
  constructor(private redeemedCodes: Set<string>) {}
  async check(code: string): Promise<RedemptionCheck | null> {
    if (this.redeemedCodes.has(code)) {
      return { redeemed: true, orderRef: "DEV-STUB-ORDER", redeemedAt: new Date().toISOString() };
    }
    return { redeemed: false };
  }
}

function redemptionProvider(): RedemptionProvider | null {
  if (!supabaseConfigured()) {
    const stub = process.env.PD_COMPONENT_REDEEMED_CODES;
    if (stub) {
      return new DevStubRedemptionProvider(new Set(stub.split(",").map((s) => s.trim())));
    }
    return null;
  }
  const domain = process.env.SHOPIFY_SHOP_DOMAIN;
  const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
  if (domain && token) return new ShopifyRedemptionProvider(domain, token);
  return null;
}

// ---------------------------------------------------------------------------

/**
 * Eager assignment at grant time (webhook path in lib/store.server.ts).
 * Best-effort: a failure or an empty pool never fails the grant — the
 * entitlement is the buyer's proof of purchase, and the library's lazy
 * assign-on-read draws the code on the buyer's next visit.
 */
export async function assignComponentCodeForGrant(
  userId: string,
  entitlement: Entitlement,
): Promise<void> {
  const component = componentForSlug(entitlement.productSlug);
  if (!component) return;
  try {
    const store = getComponentCodeStore();
    if (!store) {
      console.error(
        "[component-codes] no inventory store configured — assignment deferred to library read",
      );
      return;
    }
    const id = await store.assign(userId, grantKeyFor(entitlement), component);
    if (!id) {
      console.log(
        `[component-codes] no in-stock ${component} code for grant ${grantKeyFor(entitlement)} — buyer will see "being prepared" until a pool is loaded`,
      );
    }
  } catch (e) {
    console.error(
      `[component-codes] assignment failed for user ${userId}: ${e instanceof Error ? e.message : String(e)}`,
    );
  }
}

/**
 * Release/void an order's component codes when the order is refunded /
 * disputed (called by the revocation path beside the voucher twin):
 * unrevealed → back to stock; revealed-but-unredeemed → VOIDED (the
 * Shopify-side code is deactivated by the ops sweep — the voided row is
 * the sweep's flag); redeemed → untouched (the shirt exists; the refund
 * split in lib/bundle-refunds.ts governs the money). Best-effort, never
 * throws.
 */
export async function releaseComponentCodesForOrder(orderId: string): Promise<void> {
  try {
    const store = getComponentCodeStore();
    if (!store) return;
    const { released, voided } = await store.releaseForOrder(orderId);
    if (released > 0) {
      console.log(`[component-codes] ${released} unrevealed code(s) for order ${orderId} returned to inventory`);
    }
    if (voided > 0) {
      console.log(
        `[component-codes] ${voided} revealed-unredeemed code(s) for order ${orderId} VOIDED — deactivate on Shopify (ops sweep)`,
      );
    }
  } catch (e) {
    console.error(
      `[component-codes] release failed for order ${orderId}: ${e instanceof Error ? e.message : String(e)}`,
    );
  }
}

/**
 * Account-deletion prep, called by lib/account.server.ts BEFORE any user
 * row is deleted (component_codes.assigned_user_id references profiles
 * with no cascade). Throws on failure — deletion fails closed.
 */
export async function prepareComponentCodesForAccountDeletion(
  userIds: string[],
  grantKeys: string[],
): Promise<{ released: number; voided: number; detachedDelivered: number }> {
  const store = getComponentCodeStore();
  if (!store) {
    throw new Error(
      "[component-codes] no inventory store configured — account deletion cannot proceed safely",
    );
  }
  const outcome = await store.prepareForAccountDeletion(userIds, grantKeys);
  if (outcome.released > 0 || outcome.voided > 0 || outcome.detachedDelivered > 0) {
    console.log(
      `[component-codes] account deletion: ${outcome.released} unrevealed code(s) returned to inventory, ` +
        `${outcome.voided} revealed code(s) voided, ${outcome.detachedDelivered} redeemed code(s) detached (kept as delivery records)`,
    );
  }
  return outcome;
}

/** Ops mark: the Refund Ops Runbook sweep confirmed (from the store's
 *  Orders view) that this buyer's code was redeemed — stamp it through
 *  the same single transition the provider sync uses. */
export async function markComponentRedeemedOps(
  userId: string,
  component: ComponentKind,
  orderRef: string | null,
): Promise<boolean> {
  const store = getComponentCodeStore();
  if (!store) return false;
  const assigned = await store.assignedFor(userId, component);
  if (!assigned || assigned.status !== "revealed") return false;
  return store.markRedeemed(assigned.id, orderRef, new Date().toISOString());
}

/** Lazy assignment shared by the status read and the reveal: an entitled
 *  owner with no assignment yet draws one now. */
async function ensureAssigned(
  store: ComponentCodeStore,
  user: SessionUser,
  entitlements: Entitlement[],
  component: ComponentKind,
): Promise<AssignedRow | null> {
  const existing = await store.assignedFor(user.id, component);
  if (existing) return existing;
  const ent = entitlements.find(
    (e) =>
      COMPONENT_SPECS[component].grantingSlugs.includes(e.productSlug) &&
      new Date(e.startsAt).getTime() <= Date.now() &&
      (!e.expiresAt || new Date(e.expiresAt).getTime() > Date.now()),
  );
  if (!ent) return null;
  await store.assign(user.id, grantKeyFor(ent), component);
  return store.assignedFor(user.id, component);
}

function viewFor(
  component: ComponentKind,
  assigned: AssignedRow | null,
  revealed: { code: string; revealedAt: string; redeemedAt: string | null } | null,
): ComponentCodeStateView {
  const spec = COMPONENT_SPECS[component];
  if (!assigned) return { state: "preparing", component };
  if (assigned.status === "redeemed") {
    if (revealed) {
      return {
        state: "redeemed",
        component,
        code: revealed.code,
        revealedAt: revealed.revealedAt,
        redeemedAt: assigned.redeemedAt ?? revealed.redeemedAt ?? assigned.revealedAt ?? "",
        amountCents: spec.amountCents,
      };
    }
    return { state: "preparing", component }; // inconsistent row — fail honest
  }
  if (assigned.status === "revealed") {
    if (revealed) {
      return {
        state: "revealed",
        component,
        code: revealed.code,
        revealedAt: revealed.revealedAt,
        amountCents: spec.amountCents,
        expiresAt: assigned.expiresAt,
      };
    }
    return { state: "preparing", component };
  }
  return { state: "ready", component, amountCents: spec.amountCents, expiresAt: assigned.expiresAt };
}

/**
 * The library status read for one component. Non-owners get
 * { state: "none" }. When the row is revealed and a redemption provider
 * is configured, the read first syncs redemption (best-effort) — the
 * state moves to "redeemed" only on a positive provider answer, never
 * on a guess.
 */
export async function getComponentCodeState(
  user: SessionUser,
  entitlements: Entitlement[],
  component: ComponentKind,
): Promise<ComponentCodeStateView> {
  if (!ownedComponents(entitlements).includes(component)) return { state: "none", component };
  const store = getComponentCodeStore();
  if (!store) return { state: "preparing", component };
  let assigned = await ensureAssigned(store, user, entitlements, component);
  if (!assigned) return { state: "preparing", component };
  if (assigned.status === "revealed") {
    const provider = redemptionProvider();
    if (provider) {
      const revealed = await store.revealedCodeFor(user.id, component);
      if (revealed) {
        const checkRes = await provider.check(revealed.code);
        if (checkRes?.redeemed) {
          await store.markRedeemed(
            assigned.id,
            checkRes.orderRef ?? null,
            checkRes.redeemedAt ?? new Date().toISOString(),
          );
          assigned = await store.assignedFor(user.id, component);
        }
      }
    }
  }
  const revealed =
    assigned && (assigned.status === "revealed" || assigned.status === "redeemed")
      ? await store.revealedCodeFor(user.id, component)
      : null;
  return viewFor(component, assigned, revealed);
}

/** The states for every component the account owns (the library card). */
export async function getAllComponentCodeStates(
  user: SessionUser,
  entitlements: Entitlement[],
): Promise<ComponentCodeStateView[]> {
  const views: ComponentCodeStateView[] = [];
  for (const component of ownedComponents(entitlements)) {
    views.push(await getComponentCodeState(user, entitlements, component));
  }
  return views;
}

/**
 * The reveal. The route has already established ownership (403
 * otherwise); this draws (if needed) and stamps. Returns the revealed
 * view, or "preparing" when the pool is empty — an honest state, never
 * a fake code.
 */
export async function revealComponentCode(
  user: SessionUser,
  entitlements: Entitlement[],
  component: ComponentKind,
): Promise<ComponentCodeStateView> {
  if (!ownedComponents(entitlements).includes(component)) return { state: "none", component };
  const store = getComponentCodeStore();
  if (!store) return { state: "preparing", component };
  const assigned = await ensureAssigned(store, user, entitlements, component);
  if (!assigned) return { state: "preparing", component };
  if (assigned.status === "redeemed") {
    return getComponentCodeState(user, entitlements, component);
  }
  const revealed = await store.reveal(user.id, component);
  if (!revealed) return { state: "preparing", component };
  return {
    state: "revealed",
    component,
    code: revealed.code,
    revealedAt: revealed.revealedAt,
    amountCents: COMPONENT_SPECS[component].amountCents,
    expiresAt: assigned.expiresAt,
  };
}
