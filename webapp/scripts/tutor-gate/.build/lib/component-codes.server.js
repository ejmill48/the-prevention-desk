import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase.js";
import { ownsProduct } from "./entitlements.js";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server.js";
import { grantKeyFor } from "./vouchers.server.js";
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
import { COMPONENT_KINDS, COMPONENT_SPECS, componentForSlug } from "./components.js";
/** Every component the account's active entitlements entitle it to. */
export function ownedComponents(entitlements) {
    return COMPONENT_KINDS.filter((kind) => COMPONENT_SPECS[kind].grantingSlugs.some((slug) => ownsProduct(entitlements, slug)));
}
function getComponentCodeStore() {
    if (supabaseConfigured()) {
        // Production without the service key has no safe inventory path —
        // fail closed (states degrade to "preparing") rather than
        // half-working. The sitting checklist carries the key.
        return supabaseAdminConfigured() ? new SupabaseComponentCodeStore() : null;
    }
    return new DevComponentCodeStore();
}
function toAssignedRow(row) {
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
class SupabaseComponentCodeStore {
    async assign(userId, grantKey, component) {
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
    async assignedFor(userId, component) {
        // Metadata columns ONLY — the code column is deliberately not
        // selected for a status read.
        const { data, error } = await supabaseAdmin()
            .from("component_codes")
            .select("id, component, status, assigned_order_id, assigned_at, revealed_at, redeemed_at, code_expires_at")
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
        return data ? toAssignedRow(data) : null;
    }
    async revealedCodeFor(userId, component) {
        const { data, error } = await supabaseAdmin()
            .from("component_codes")
            .select("code, revealed_at, redeemed_at")
            .eq("assigned_user_id", userId)
            .eq("component", component)
            .in("status", ["revealed", "redeemed"])
            .order("assigned_at", { ascending: true })
            .limit(1)
            .maybeSingle();
        if (error || !data)
            return null;
        const row = data;
        return { code: row.code, revealedAt: row.revealed_at, redeemedAt: row.redeemed_at };
    }
    async reveal(userId, component) {
        const { data, error } = await supabaseAdmin().rpc("component_reveal", {
            p_user_id: userId,
            p_component: component,
        });
        if (error) {
            console.error(`[component-codes] reveal failed for ${userId}: ${error.message}`);
            return null;
        }
        const row = data?.[0];
        return row ? { code: row.code, revealedAt: row.revealed_at } : null;
    }
    async releaseForOrder(grantKey) {
        const { data, error } = await supabaseAdmin().rpc("component_release_for_order", {
            p_order_id: grantKey,
        });
        if (error) {
            console.error(`[component-codes] release failed for grant ${grantKey}: ${error.message}`);
            return { released: 0, voided: 0 };
        }
        const row = data?.[0];
        return { released: row?.released ?? 0, voided: row?.voided ?? 0 };
    }
    async markRedeemed(rowId, orderRef, redeemedAt) {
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
    async prepareForAccountDeletion(userIds, grantKeys) {
        const admin = supabaseAdmin();
        const clearAssignment = {
            status: "in_stock",
            assigned_user_id: null,
            assigned_order_id: null,
            assigned_at: null,
        };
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
// PD_DEVDB_DIR: per-run isolated store for test batteries (see
// lib/vouchers.server.ts); unset it resolves to the server cwd.
const DEV_DB_PATH = path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb-component-codes.json");
const EMPTY_DEV_DB = { codes: [] };
let devCache = null;
let devLoadPromise = null;
let devFingerprint = null;
const NO_FILE = "no-file";
function fingerprint(raw) {
    return raw === null ? NO_FILE : createHash("sha256").update(raw).digest("hex");
}
function parseDevDb(raw) {
    const parsed = JSON.parse(raw);
    return { codes: Array.isArray(parsed.codes) ? parsed.codes : [] };
}
function loadDevDb() {
    if (devCache)
        return Promise.resolve(devCache);
    if (!devLoadPromise) {
        devLoadPromise = (async () => {
            try {
                const raw = await fs.readFile(DEV_DB_PATH, "utf8");
                devCache = parseDevDb(raw);
                devFingerprint = fingerprint(raw);
            }
            catch {
                devCache = { ...EMPTY_DEV_DB };
                devFingerprint = fingerprint(null);
            }
            return devCache;
        })();
    }
    return devLoadPromise;
}
async function persistDevDb() {
    if (!devCache)
        return;
    const raw = JSON.stringify(devCache, null, 1);
    try {
        await fs.writeFile(DEV_DB_PATH, raw, "utf8");
        devFingerprint = fingerprint(raw);
    }
    catch {
        // read-only fs — dev store degrades to in-memory
    }
}
/** Revalidate the dev component-code cache against the committed file
 *  (the account-deletion path calls this alongside the voucher twin). */
export async function refreshDevComponentCodeStoreIfFileChanged() {
    if (!devCache) {
        await loadDevDb();
        return;
    }
    let raw = null;
    try {
        raw = await fs.readFile(DEV_DB_PATH, "utf8");
    }
    catch {
        raw = null;
    }
    if (fingerprint(raw) === devFingerprint)
        return;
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
    }
    catch {
        // torn read — keep the cache
    }
}
function liveRowFor(db, userId, component) {
    return db.codes
        .filter((c) => c.assignedUserId === userId &&
        c.component === component &&
        (c.status === "assigned" || c.status === "revealed" || c.status === "redeemed"))
        .sort((a, b) => (a.assignedAt ?? "").localeCompare(b.assignedAt ?? ""))[0];
}
class DevComponentCodeStore {
    async assign(userId, grantKey, component) {
        const db = await loadDevDb();
        // Synchronous critical section from here (single Node process).
        const existing = db.codes.find((c) => c.assignedOrderId === grantKey && c.component === component);
        if (existing)
            return existing.id;
        const stock = db.codes
            .filter((c) => c.component === component && c.status === "in_stock")
            .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))[0];
        if (!stock)
            return null;
        stock.status = "assigned";
        stock.assignedUserId = userId;
        stock.assignedOrderId = grantKey;
        stock.assignedAt = new Date().toISOString();
        const id = stock.id;
        await persistDevDb();
        return id;
    }
    async assignedFor(userId, component) {
        const db = await loadDevDb();
        const row = liveRowFor(db, userId, component);
        if (!row)
            return null;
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
    async revealedCodeFor(userId, component) {
        const db = await loadDevDb();
        const row = db.codes.find((c) => c.assignedUserId === userId &&
            c.component === component &&
            (c.status === "revealed" || c.status === "redeemed") &&
            c.revealedAt);
        return row
            ? { code: row.code, revealedAt: row.revealedAt, redeemedAt: row.redeemedAt }
            : null;
    }
    async reveal(userId, component) {
        const db = await loadDevDb();
        const row = liveRowFor(db, userId, component);
        if (!row)
            return null;
        if (row.status === "assigned") {
            row.status = "revealed";
            row.revealedAt = new Date().toISOString();
        }
        if (!row.revealedAt)
            return null;
        const out = { code: row.code, revealedAt: row.revealedAt };
        await persistDevDb();
        return out;
    }
    async releaseForOrder(grantKey) {
        const db = await loadDevDb();
        let released = 0;
        let voided = 0;
        for (const row of db.codes) {
            if (row.assignedOrderId !== grantKey)
                continue;
            if (row.status === "assigned") {
                row.status = "in_stock";
                row.assignedUserId = null;
                row.assignedOrderId = null;
                row.assignedAt = null;
                released++;
            }
            else if (row.status === "revealed") {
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
    async markRedeemed(rowId, orderRef, redeemedAt) {
        const db = await loadDevDb();
        const row = db.codes.find((c) => c.id === rowId);
        if (!row || row.status !== "revealed")
            return false;
        row.status = "redeemed";
        row.redeemedAt = redeemedAt;
        row.shopifyOrderRef = orderRef;
        await persistDevDb();
        return true;
    }
    async prepareForAccountDeletion(userIds, grantKeys) {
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
            }
            else if (row.status === "revealed" && heldByUser) {
                row.status = "voided";
                row.assignedUserId = null;
                voided++;
            }
            else if (row.status === "redeemed" && heldByUser) {
                row.assignedUserId = null;
                detachedDelivered++;
            }
        }
        await persistDevDb();
        return { released, voided, detachedDelivered };
    }
}
class ShopifyRedemptionProvider {
    shopDomain;
    accessToken;
    constructor(shopDomain, accessToken) {
        this.shopDomain = shopDomain;
        this.accessToken = accessToken;
    }
    async check(code) {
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
            if (!res.ok)
                return null;
            const json = (await res.json());
            const nodes = json.data?.codeDiscountNodeByCode?.codeDiscount?.codes?.nodes;
            if (!nodes || nodes.length === 0)
                return null;
            const used = nodes.some((n) => (n.asyncUsageCount ?? 0) > 0);
            return { redeemed: used, orderRef: null, redeemedAt: null };
        }
        catch {
            return null; // unknown — the state never moves on a guess
        }
    }
}
class DevStubRedemptionProvider {
    redeemedCodes;
    constructor(redeemedCodes) {
        this.redeemedCodes = redeemedCodes;
    }
    async check(code) {
        if (this.redeemedCodes.has(code)) {
            return { redeemed: true, orderRef: "DEV-STUB-ORDER", redeemedAt: new Date().toISOString() };
        }
        return { redeemed: false };
    }
}
function redemptionProvider() {
    if (!supabaseConfigured()) {
        const stub = process.env.PD_COMPONENT_REDEEMED_CODES;
        if (stub) {
            return new DevStubRedemptionProvider(new Set(stub.split(",").map((s) => s.trim())));
        }
        return null;
    }
    const domain = process.env.SHOPIFY_SHOP_DOMAIN;
    const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
    if (domain && token)
        return new ShopifyRedemptionProvider(domain, token);
    return null;
}
// ---------------------------------------------------------------------------
/**
 * Eager assignment at grant time (webhook path in lib/store.server.ts).
 * Best-effort: a failure or an empty pool never fails the grant — the
 * entitlement is the buyer's proof of purchase, and the library's lazy
 * assign-on-read draws the code on the buyer's next visit.
 */
export async function assignComponentCodeForGrant(userId, entitlement) {
    const component = componentForSlug(entitlement.productSlug);
    if (!component)
        return;
    try {
        const store = getComponentCodeStore();
        if (!store) {
            console.error("[component-codes] no inventory store configured — assignment deferred to library read");
            return;
        }
        const id = await store.assign(userId, grantKeyFor(entitlement), component);
        if (!id) {
            console.log(`[component-codes] no in-stock ${component} code for grant ${grantKeyFor(entitlement)} — buyer will see "being prepared" until a pool is loaded`);
        }
    }
    catch (e) {
        console.error(`[component-codes] assignment failed for user ${userId}: ${e instanceof Error ? e.message : String(e)}`);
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
export async function releaseComponentCodesForOrder(orderId) {
    try {
        const store = getComponentCodeStore();
        if (!store)
            return;
        const { released, voided } = await store.releaseForOrder(orderId);
        if (released > 0) {
            console.log(`[component-codes] ${released} unrevealed code(s) for order ${orderId} returned to inventory`);
        }
        if (voided > 0) {
            console.log(`[component-codes] ${voided} revealed-unredeemed code(s) for order ${orderId} VOIDED — deactivate on Shopify (ops sweep)`);
        }
    }
    catch (e) {
        console.error(`[component-codes] release failed for order ${orderId}: ${e instanceof Error ? e.message : String(e)}`);
    }
}
/**
 * Account-deletion prep, called by lib/account.server.ts BEFORE any user
 * row is deleted (component_codes.assigned_user_id references profiles
 * with no cascade). Throws on failure — deletion fails closed.
 */
export async function prepareComponentCodesForAccountDeletion(userIds, grantKeys) {
    const store = getComponentCodeStore();
    if (!store) {
        throw new Error("[component-codes] no inventory store configured — account deletion cannot proceed safely");
    }
    const outcome = await store.prepareForAccountDeletion(userIds, grantKeys);
    if (outcome.released > 0 || outcome.voided > 0 || outcome.detachedDelivered > 0) {
        console.log(`[component-codes] account deletion: ${outcome.released} unrevealed code(s) returned to inventory, ` +
            `${outcome.voided} revealed code(s) voided, ${outcome.detachedDelivered} redeemed code(s) detached (kept as delivery records)`);
    }
    return outcome;
}
/** Ops mark: the Refund Ops Runbook sweep confirmed (from the store's
 *  Orders view) that this buyer's code was redeemed — stamp it through
 *  the same single transition the provider sync uses. */
export async function markComponentRedeemedOps(userId, component, orderRef) {
    const store = getComponentCodeStore();
    if (!store)
        return false;
    const assigned = await store.assignedFor(userId, component);
    if (!assigned || assigned.status !== "revealed")
        return false;
    return store.markRedeemed(assigned.id, orderRef, new Date().toISOString());
}
/** Lazy assignment shared by the status read and the reveal: an entitled
 *  owner with no assignment yet draws one now. */
async function ensureAssigned(store, user, entitlements, component) {
    const existing = await store.assignedFor(user.id, component);
    if (existing)
        return existing;
    const ent = entitlements.find((e) => COMPONENT_SPECS[component].grantingSlugs.includes(e.productSlug) &&
        new Date(e.startsAt).getTime() <= Date.now() &&
        (!e.expiresAt || new Date(e.expiresAt).getTime() > Date.now()));
    if (!ent)
        return null;
    await store.assign(user.id, grantKeyFor(ent), component);
    return store.assignedFor(user.id, component);
}
function viewFor(component, assigned, revealed) {
    const spec = COMPONENT_SPECS[component];
    if (!assigned)
        return { state: "preparing", component };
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
export async function getComponentCodeState(user, entitlements, component) {
    if (!ownedComponents(entitlements).includes(component))
        return { state: "none", component };
    const store = getComponentCodeStore();
    if (!store)
        return { state: "preparing", component };
    let assigned = await ensureAssigned(store, user, entitlements, component);
    if (!assigned)
        return { state: "preparing", component };
    if (assigned.status === "revealed") {
        const provider = redemptionProvider();
        if (provider) {
            const revealed = await store.revealedCodeFor(user.id, component);
            if (revealed) {
                const checkRes = await provider.check(revealed.code);
                if (checkRes?.redeemed) {
                    await store.markRedeemed(assigned.id, checkRes.orderRef ?? null, checkRes.redeemedAt ?? new Date().toISOString());
                    assigned = await store.assignedFor(user.id, component);
                }
            }
        }
    }
    const revealed = assigned && (assigned.status === "revealed" || assigned.status === "redeemed")
        ? await store.revealedCodeFor(user.id, component)
        : null;
    return viewFor(component, assigned, revealed);
}
/** The states for every component the account owns (the library card). */
export async function getAllComponentCodeStates(user, entitlements) {
    const views = [];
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
export async function revealComponentCode(user, entitlements, component) {
    if (!ownedComponents(entitlements).includes(component))
        return { state: "none", component };
    const store = getComponentCodeStore();
    if (!store)
        return { state: "preparing", component };
    const assigned = await ensureAssigned(store, user, entitlements, component);
    if (!assigned)
        return { state: "preparing", component };
    if (assigned.status === "redeemed") {
        return getComponentCodeState(user, entitlements, component);
    }
    const revealed = await store.reveal(user.id, component);
    if (!revealed)
        return { state: "preparing", component };
    return {
        state: "revealed",
        component,
        code: revealed.code,
        revealedAt: revealed.revealedAt,
        amountCents: COMPONENT_SPECS[component].amountCents,
        expiresAt: assigned.expiresAt,
    };
}
