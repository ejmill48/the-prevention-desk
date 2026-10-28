import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";
import { ownsProduct } from "./entitlements";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { VOUCHER_GRANT_SLUGS } from "./components";
import type { Entitlement, SessionUser, VoucherStateView } from "./types";

/**
 * SERVER-ONLY — EMT Voucher Bundle code inventory (migration
 * 0005_voucher_inventory.sql in production; a JSON file in dev — the same
 * dual-mode pattern as lib/tutor/store.ts).
 *
 * Codes are CASH (Refund Ops Runbook, voucher fulfillment): NREMT sells
 * them final and cannot replace a lost one. The rules this module exists
 * to enforce:
 *  - A code value is read ONLY here, with the service role, and leaves the
 *    server ONLY for the buyer it is assigned to — at reveal, and (the
 *    runbook's permanent library display) on that same owner's later
 *    status reads once revealed. Pre-reveal reads select metadata columns
 *    only; the `code` column is never fetched for a status response.
 *  - One code per grant: the grant key is the entitlement's processor
 *    order id (`ent:<entitlement id>` for admin/promo grants without one).
 *    Assignment is idempotent per grant key — webhook retries and the
 *    lazy assign-on-read below can both fire safely.
 *  - Reveal stamps revealed_at exactly once (the delivery record). A
 *    re-reveal returns the same code and the ORIGINAL timestamp.
 *  - Empty inventory is a state, not an error: the buyer sees "being
 *    prepared" and the next read after a batch is loaded draws a code.
 */

export const VOUCHER_BUNDLE_SLUG = "emt-voucher-bundle";

/** Slugs whose purchase includes the NREMT voucher leg (the single
 *  statement lives in lib/components.ts): the Voucher Bundle itself, and
 *  the Full Boat Bundle (A2 — Ruling Sheet, Material Plus Shirt Bundle;
 *  Option A adopted Oct 22, 2026), whose voucher leg rides this same
 *  inventory and reveal. The 0005 SQL guard hard-checks
 *  'emt-voucher-bundle'; migration 0029 widens it to both slugs — until
 *  0029 applies, a production A2 draw is refused by the guard and the
 *  buyer sees "preparing" (the dev store, which has no SQL guard, draws
 *  normally). */
export function ownsVoucherGrant(entitlements: Entitlement[]): boolean {
  return VOUCHER_GRANT_SLUGS.some((slug) => ownsProduct(entitlements, slug));
}

/** The assignment key for an entitlement: its processor order id, or the
 *  entitlement id for grants (admin/promo) that carry no order id. */
export function grantKeyFor(entitlement: Entitlement): string {
  return entitlement.orderId ?? `ent:${entitlement.id}`;
}

/** The buyer's active voucher-granting entitlement, when one exists. */
function bundleEntitlement(entitlements: Entitlement[]): Entitlement | null {
  if (!ownsVoucherGrant(entitlements)) return null;
  return (
    entitlements.find(
      (e) =>
        VOUCHER_GRANT_SLUGS.includes(e.productSlug) &&
        new Date(e.startsAt).getTime() <= Date.now() &&
        (!e.expiresAt || new Date(e.expiresAt).getTime() > Date.now()),
    ) ?? null
  );
}

interface AssignedRow {
  id: string;
  status: "in_stock" | "assigned" | "revealed";
  assignedOrderId: string | null;
  assignedAt: string | null;
  revealedAt: string | null;
}

interface VoucherStore {
  /** Idempotent per grant key. Returns the assigned row id, or null when
   *  inventory is empty or the draw was refused. */
  assign(userId: string, grantKey: string): Promise<string | null>;
  /** The row assigned to this user, if any (never another user's). */
  assignedFor(userId: string): Promise<AssignedRow | null>;
  /** The code value for a row ALREADY revealed, owned by this user. */
  revealedCodeFor(userId: string): Promise<{ code: string; revealedAt: string } | null>;
  /** Stamp-once reveal. Returns the code + original reveal timestamp, or
   *  null when the user has no assigned code. */
  reveal(userId: string): Promise<{ code: string; revealedAt: string } | null>;
  /** Unrevealed assignment for this grant key goes back to stock. */
  release(grantKey: string): Promise<boolean>;
  /** Account deletion prep. UNREVEALED assignments tied to the user (by
   *  holder or by any of their grant keys) return to stock — the buyer
   *  never received those codes. REVEALED codes stay revealed forever
   *  (delivered; never re-sold) but are DETACHED (holder cleared) so the
   *  row keeps its delivery record without blocking the profile delete.
   *  Unlike the webhook helpers this THROWS on failure: deletion must
   *  fail closed rather than proceed past a stuck voucher row. */
  prepareForAccountDeletion(
    userIds: string[],
    grantKeys: string[],
  ): Promise<{ released: number; detachedRevealed: number }>;
}

function getVoucherStore(): VoucherStore | null {
  if (supabaseConfigured()) {
    // Production without the service key has no safe inventory path —
    // fail closed (states degrade to "preparing", reveal draws nothing)
    // rather than half-working. The sitting checklist carries the key.
    return supabaseAdminConfigured() ? new SupabaseVoucherStore() : null;
  }
  return new DevVoucherStore();
}

// ---------------------------------------------------------------------------

interface VoucherDbRow {
  id: string;
  status: "in_stock" | "assigned" | "revealed";
  assigned_user_id: string | null;
  assigned_order_id: string | null;
  assigned_at: string | null;
  revealed_at: string | null;
}

class SupabaseVoucherStore implements VoucherStore {
  async assign(userId: string, grantKey: string): Promise<string | null> {
    const { data, error } = await supabaseAdmin().rpc("voucher_assign", {
      p_user_id: userId,
      p_order_id: grantKey,
    });
    if (error) {
      // A unique_violation here means a racing draw won the same grant —
      // the assignment exists; the caller's re-read will find it.
      console.error(`[vouchers] assign failed for grant ${grantKey}: ${error.message}`);
      return null;
    }
    return typeof data === "string" ? data : null;
  }

  async assignedFor(userId: string): Promise<AssignedRow | null> {
    // Metadata columns ONLY — the code column is deliberately not selected
    // for a status read (it is fetched solely by revealedCodeFor / the
    // reveal RPC, for the owner, after the reveal stamp exists).
    const { data, error } = await supabaseAdmin()
      .from("voucher_codes")
      .select("id, status, assigned_order_id, assigned_at, revealed_at")
      .eq("assigned_user_id", userId)
      .in("status", ["assigned", "revealed"])
      .order("assigned_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error(`[vouchers] assignment read failed for ${userId}: ${error.message}`);
      return null;
    }
    if (!data) return null;
    const row = data as VoucherDbRow;
    return {
      id: row.id,
      status: row.status,
      assignedOrderId: row.assigned_order_id,
      assignedAt: row.assigned_at,
      revealedAt: row.revealed_at,
    };
  }

  async revealedCodeFor(userId: string): Promise<{ code: string; revealedAt: string } | null> {
    const { data, error } = await supabaseAdmin()
      .from("voucher_codes")
      .select("code, revealed_at")
      .eq("assigned_user_id", userId)
      .eq("status", "revealed")
      .order("assigned_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (error || !data) return null;
    const row = data as { code: string; revealed_at: string };
    return { code: row.code, revealedAt: row.revealed_at };
  }

  async reveal(userId: string): Promise<{ code: string; revealedAt: string } | null> {
    const { data, error } = await supabaseAdmin().rpc("voucher_reveal", { p_user_id: userId });
    if (error) {
      console.error(`[vouchers] reveal failed for ${userId}: ${error.message}`);
      return null;
    }
    const row = (data as { code: string; revealed_at: string }[] | null)?.[0];
    return row ? { code: row.code, revealedAt: row.revealed_at } : null;
  }

  async release(grantKey: string): Promise<boolean> {
    const { data, error } = await supabaseAdmin().rpc("voucher_release_for_order", {
      p_order_id: grantKey,
    });
    if (error) {
      console.error(`[vouchers] release failed for grant ${grantKey}: ${error.message}`);
      return false;
    }
    return data === true;
  }

  async prepareForAccountDeletion(
    userIds: string[],
    grantKeys: string[],
  ): Promise<{ released: number; detachedRevealed: number }> {
    const admin = supabaseAdmin();
    const clearAssignment = {
      status: "in_stock",
      assigned_user_id: null,
      assigned_order_id: null,
      assigned_at: null,
    } as const;
    let released = 0;
    // Unrevealed rows held by the user — two narrow updates (by holder,
    // then by grant key) instead of one OR-filter, so grant keys with
    // punctuation can never corrupt the filter grammar.
    if (userIds.length > 0) {
      const byUser = await admin
        .from("voucher_codes")
        .update(clearAssignment)
        .eq("status", "assigned")
        .in("assigned_user_id", userIds)
        .select("id");
      if (byUser.error) {
        throw new Error(`[vouchers] deletion release (by user) failed: ${byUser.error.message}`);
      }
      released += byUser.data?.length ?? 0;
    }
    if (grantKeys.length > 0) {
      const byGrant = await admin
        .from("voucher_codes")
        .update(clearAssignment)
        .eq("status", "assigned")
        .in("assigned_order_id", grantKeys)
        .select("id");
      if (byGrant.error) {
        throw new Error(`[vouchers] deletion release (by grant) failed: ${byGrant.error.message}`);
      }
      released += byGrant.data?.length ?? 0;
    }
    // Revealed rows: delivered, never re-sold — detach the holder only;
    // the code, status, and revealed_at stay as the delivery record.
    let detachedRevealed = 0;
    if (userIds.length > 0) {
      const detach = await admin
        .from("voucher_codes")
        .update({ assigned_user_id: null })
        .eq("status", "revealed")
        .in("assigned_user_id", userIds)
        .select("id");
      if (detach.error) {
        throw new Error(`[vouchers] deletion detach (revealed) failed: ${detach.error.message}`);
      }
      detachedRevealed = detach.data?.length ?? 0;
    }
    return { released, detachedRevealed };
  }
}

// ---------------------------------------------------------------------------

interface DevVoucherRow {
  id: string;
  code: string;
  status: "in_stock" | "assigned" | "revealed";
  assignedUserId: string | null;
  assignedOrderId: string | null;
  batchNote: string;
  assignedAt: string | null;
  revealedAt: string | null;
  createdAt: string;
}

interface DevVoucherDb {
  codes: DevVoucherRow[];
}

// PD_DEVDB_DIR: per-run isolated store for test batteries (see
// lib/store.server.ts); unset it resolves to the server cwd, as before.
const DEV_DB_PATH = path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb-vouchers.json");
const EMPTY_DEV_DB: DevVoucherDb = { codes: [] };

let devCache: DevVoucherDb | null = null;
let devLoadPromise: Promise<DevVoucherDb> | null = null;

/**
 * Fingerprint of the file bytes the dev cache was loaded from / last
 * persisted as (see lib/store.server.ts for the V-2 mechanism). The
 * account-deletion path revalidates before tallying its outcome
 * counters, so a process holding a stale cache can never report
 * releases/detachments for a state the file no longer holds.
 */
let devFingerprint: string | null = null;
const NO_FILE = "no-file";
function fingerprint(raw: string | null): string {
  return raw === null ? NO_FILE : createHash("sha256").update(raw).digest("hex");
}
function parseDevDb(raw: string): DevVoucherDb {
  const parsed = JSON.parse(raw) as Partial<DevVoucherDb>;
  return { codes: Array.isArray(parsed.codes) ? parsed.codes : [] };
}

function loadDevDb(): Promise<DevVoucherDb> {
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

/**
 * Revalidate the dev voucher cache against the committed file (the
 * file wins on any fingerprint mismatch). Called at the start of
 * account deletion, alongside the same revalidation for the main dev
 * store and the tutor store. A torn read keeps the existing cache.
 */
export async function refreshDevVoucherStoreIfFileChanged(): Promise<void> {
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

class DevVoucherStore implements VoucherStore {
  async assign(userId: string, grantKey: string): Promise<string | null> {
    const db = await loadDevDb();
    // Synchronous critical section from here (single Node process) —
    // no awaits until the draw is committed in memory.
    const existing = db.codes.find((c) => c.assignedOrderId === grantKey);
    if (existing) return existing.id;
    const stock = db.codes
      .filter((c) => c.status === "in_stock")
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

  async assignedFor(userId: string): Promise<AssignedRow | null> {
    const db = await loadDevDb();
    const row = db.codes
      .filter((c) => c.assignedUserId === userId && c.status !== "in_stock")
      .sort((a, b) => (a.assignedAt ?? "").localeCompare(b.assignedAt ?? ""))[0];
    if (!row) return null;
    return {
      id: row.id,
      status: row.status,
      assignedOrderId: row.assignedOrderId,
      assignedAt: row.assignedAt,
      revealedAt: row.revealedAt,
    };
  }

  async revealedCodeFor(userId: string): Promise<{ code: string; revealedAt: string } | null> {
    const db = await loadDevDb();
    const row = db.codes.find(
      (c) => c.assignedUserId === userId && c.status === "revealed" && c.revealedAt,
    );
    return row ? { code: row.code, revealedAt: row.revealedAt as string } : null;
  }

  async reveal(userId: string): Promise<{ code: string; revealedAt: string } | null> {
    const db = await loadDevDb();
    const row = db.codes
      .filter((c) => c.assignedUserId === userId && c.status !== "in_stock")
      .sort((a, b) => (a.assignedAt ?? "").localeCompare(b.assignedAt ?? ""))[0];
    if (!row) return null;
    if (row.status === "assigned") {
      row.status = "revealed";
      row.revealedAt = new Date().toISOString();
    }
    const out = { code: row.code, revealedAt: row.revealedAt as string };
    await persistDevDb();
    return out;
  }

  async release(grantKey: string): Promise<boolean> {
    const db = await loadDevDb();
    const row = db.codes.find((c) => c.assignedOrderId === grantKey && c.status === "assigned");
    if (!row) return false;
    row.status = "in_stock";
    row.assignedUserId = null;
    row.assignedOrderId = null;
    row.assignedAt = null;
    await persistDevDb();
    return true;
  }

  async prepareForAccountDeletion(
    userIds: string[],
    grantKeys: string[],
  ): Promise<{ released: number; detachedRevealed: number }> {
    const db = await loadDevDb();
    const users = new Set(userIds);
    const keys = new Set(grantKeys);
    let released = 0;
    let detachedRevealed = 0;
    for (const row of db.codes) {
      if (
        row.status === "assigned" &&
        ((row.assignedUserId !== null && users.has(row.assignedUserId)) ||
          (row.assignedOrderId !== null && keys.has(row.assignedOrderId)))
      ) {
        row.status = "in_stock";
        row.assignedUserId = null;
        row.assignedOrderId = null;
        row.assignedAt = null;
        released++;
      } else if (
        row.status === "revealed" &&
        row.assignedUserId !== null &&
        users.has(row.assignedUserId)
      ) {
        // Delivered code: stays revealed with its stamp; holder detached.
        row.assignedUserId = null;
        detachedRevealed++;
      }
    }
    await persistDevDb();
    return { released, detachedRevealed };
  }
}

// ---------------------------------------------------------------------------

/**
 * Eager assignment at grant time (webhook path in lib/store.server.ts).
 * Best-effort: a failure or an empty shelf never fails the grant — the
 * entitlement is the buyer's proof of purchase, and the library's lazy
 * assign-on-read draws the code on the buyer's next visit.
 */
export async function assignVoucherForGrant(
  userId: string,
  entitlement: Entitlement,
): Promise<void> {
  if (!VOUCHER_GRANT_SLUGS.includes(entitlement.productSlug)) return;
  try {
    const store = getVoucherStore();
    if (!store) {
      console.error("[vouchers] no inventory store configured — assignment deferred to library read");
      return;
    }
    const id = await store.assign(userId, grantKeyFor(entitlement));
    if (!id) {
      console.log(
        `[vouchers] no in-stock code for grant ${grantKeyFor(entitlement)} — buyer will see "being prepared" until a batch is loaded`,
      );
    }
  } catch (e) {
    console.error(
      `[vouchers] assignment failed for user ${userId}: ${e instanceof Error ? e.message : String(e)}`,
    );
  }
}

/**
 * Release an unrevealed code back to stock when its order is refunded /
 * disputed (runbook: unrevealed + unaccessed + in-window = full refund and
 * the code returns to inventory). Best-effort, never throws. Keyed on the
 * processor order id, which is the grant key for purchase entitlements.
 */
export async function releaseVoucherForOrder(orderId: string): Promise<void> {
  try {
    const store = getVoucherStore();
    if (!store) return;
    const released = await store.release(orderId);
    if (released) console.log(`[vouchers] code for order ${orderId} returned to inventory`);
  } catch (e) {
    console.error(
      `[vouchers] release failed for order ${orderId}: ${e instanceof Error ? e.message : String(e)}`,
    );
  }
}

/**
 * Account-deletion prep, called by lib/account.server.ts BEFORE any user
 * row is deleted (voucher_codes.assigned_user_id references profiles with
 * no cascade — a still-attached row would block the delete). Unrevealed
 * codes return to inventory; revealed codes stay revealed and are merely
 * detached. Throws on failure — deletion fails closed, unlike the
 * best-effort webhook helpers above.
 */
export async function prepareVouchersForAccountDeletion(
  userIds: string[],
  grantKeys: string[],
): Promise<{ released: number; detachedRevealed: number }> {
  const store = getVoucherStore();
  if (!store) {
    throw new Error(
      "[vouchers] no inventory store configured — account deletion cannot proceed safely",
    );
  }
  const outcome = await store.prepareForAccountDeletion(userIds, grantKeys);
  if (outcome.released > 0 || outcome.detachedRevealed > 0) {
    console.log(
      `[vouchers] account deletion: ${outcome.released} unrevealed code(s) returned to inventory, ` +
        `${outcome.detachedRevealed} revealed code(s) detached (kept as delivery records)`,
    );
  }
  return outcome;
}

/** Lazy assignment shared by the status read and the reveal: an entitled
 *  owner with no assignment yet draws one now (covers the webhook race,
 *  admin/promo grants, and a batch loaded after the purchase). */
async function ensureAssigned(
  store: VoucherStore,
  user: SessionUser,
  entitlements: Entitlement[],
): Promise<AssignedRow | null> {
  const existing = await store.assignedFor(user.id);
  if (existing) return existing;
  const ent = bundleEntitlement(entitlements);
  if (!ent) return null;
  await store.assign(user.id, grantKeyFor(ent));
  return store.assignedFor(user.id);
}

/**
 * The library status read. Non-owners get { state: "none" } — and the
 * caller (route) has already 401'd visitors. The code value appears ONLY
 * in the "revealed" state, for its owner.
 */
export async function getVoucherState(
  user: SessionUser,
  entitlements: Entitlement[],
): Promise<VoucherStateView> {
  if (!ownsVoucherGrant(entitlements)) return { state: "none" };
  const store = getVoucherStore();
  if (!store) return { state: "preparing" };
  const assigned = await ensureAssigned(store, user, entitlements);
  if (!assigned) return { state: "preparing" };
  if (assigned.status === "revealed") {
    const revealed = await store.revealedCodeFor(user.id);
    if (revealed) {
      return { state: "revealed", code: revealed.code, revealedAt: revealed.revealedAt };
    }
    return { state: "preparing" }; // inconsistent row — fail honest, never invent
  }
  return { state: "ready" };
}

/**
 * The reveal. The route has already established ownership (403 otherwise);
 * this draws (if needed) and stamps. Returns the revealed view, or the
 * "preparing" view when inventory is empty — a buyer with no code yet gets
 * an honest state, never an error and never a fake code.
 */
export async function revealVoucher(
  user: SessionUser,
  entitlements: Entitlement[],
): Promise<VoucherStateView> {
  if (!ownsVoucherGrant(entitlements)) return { state: "none" };
  const store = getVoucherStore();
  if (!store) return { state: "preparing" };
  const assigned = await ensureAssigned(store, user, entitlements);
  if (!assigned) return { state: "preparing" };
  const revealed = await store.reveal(user.id);
  if (!revealed) return { state: "preparing" };
  return { state: "revealed", code: revealed.code, revealedAt: revealed.revealedAt };
}
