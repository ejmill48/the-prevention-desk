import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase.js";
import { newId } from "./store.js";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server.js";
/** Field caps (characters). Exported so the client-errors route and
 *  its audit assert against the same numbers the seam enforces. */
export const OBS_CAPS = {
    message: 2000,
    stack: 8000,
    route: 512,
    short: 128, // buildId / digest / eventId / orderRef / tier
    event: 128, // auth event / webhook eventType / outcome / mode / scope / operation
    reason: 1000,
    detail: 4000,
};
const CLIENT_SOURCES = ["boundary", "window", "unhandledrejection", "global"];
const AUTH_OUTCOMES = ["success", "failure", "refused"];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function cap(value, max) {
    if (typeof value !== "string")
        return null;
    const trimmed = value.trim();
    if (!trimmed)
        return null;
    return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}
function capCount(value) {
    return typeof value === "number" && Number.isFinite(value)
        ? Math.max(0, Math.floor(value))
        : 0;
}
/** Pathname only — a route that arrives carrying a query string or a
 *  hash could carry member content in it, so both are stripped here
 *  even when a caller forgot to. */
function capRoute(value) {
    const raw = cap(value, OBS_CAPS.route * 2);
    if (!raw)
        return null;
    const clean = raw.split(/[?#]/)[0] ?? "";
    if (!clean)
        return null;
    return clean.length > OBS_CAPS.route ? clean.slice(0, OBS_CAPS.route) : clean;
}
/** Postgres uuid columns reject non-UUID strings outright. Dev ids
 *  ("srv_…", battery ids) are kept verbatim in the dev store; on the
 *  Supabase path a non-UUID id is recorded as null rather than losing
 *  the whole event to an insert error. */
function uuidOrNull(value) {
    return value && UUID_RE.test(value) ? value : null;
}
/**
 * Validate + normalize an untrusted client-error report body (the
 * POST /api/client-errors payload). Returns null for anything
 * malformed: non-object body, missing/empty message, or a source
 * outside the allowlist. Oversize fields are TRUNCATED to OBS_CAPS,
 * never rejected; unknown fields are dropped (allowlist only);
 * route is reduced to its pathname.
 */
export function parseClientErrorReport(body) {
    if (typeof body !== "object" || body === null || Array.isArray(body))
        return null;
    const b = body;
    const message = cap(b.message, OBS_CAPS.message);
    if (!message)
        return null;
    if (typeof b.source !== "string" || !CLIENT_SOURCES.includes(b.source))
        return null;
    return {
        message,
        stack: cap(b.stack, OBS_CAPS.stack),
        route: capRoute(b.route),
        buildId: cap(b.buildId, OBS_CAPS.short),
        digest: cap(b.digest, OBS_CAPS.short),
        source: b.source,
    };
}
function emptyDb() {
    return { clientErrors: [], authEvents: [], deletionAudit: [], webhookEvents: [], opsErrors: [] };
}
function parseDb(raw) {
    const parsed = JSON.parse(raw);
    return {
        clientErrors: Array.isArray(parsed.clientErrors) ? parsed.clientErrors : [],
        authEvents: Array.isArray(parsed.authEvents) ? parsed.authEvents : [],
        deletionAudit: Array.isArray(parsed.deletionAudit) ? parsed.deletionAudit : [],
        webhookEvents: Array.isArray(parsed.webhookEvents) ? parsed.webhookEvents : [],
        opsErrors: Array.isArray(parsed.opsErrors) ? parsed.opsErrors : [],
    };
}
/** Resolved per call (PD_DEVDB_DIR convention from lib/store.server.ts;
 *  PD_OBSERVABILITY_PATH is the explicit override the audit battery
 *  uses to point recording at an isolated — or unwritable — path). */
function observabilityPath() {
    const override = process.env.PD_OBSERVABILITY_PATH;
    if (override)
        return override;
    return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb-observability.json");
}
let devCache = null;
let devCachePath = null;
let persistChain = Promise.resolve();
let persistTmpSeq = 0;
async function loadDevDb() {
    const filePath = observabilityPath();
    if (devCache && devCachePath === filePath)
        return devCache;
    try {
        const raw = await fs.readFile(filePath, "utf8");
        devCache = parseDb(raw);
    }
    catch {
        devCache = emptyDb();
    }
    devCachePath = filePath;
    return devCache;
}
/** Atomic publish (the tutor store's discipline): snapshot now, write
 *  a temp file, rename over the target, serialized on a chain so
 *  concurrent records can never regress the file to an older state.
 *  Throws on failure — the record wrappers catch and report false. */
async function persistDevDb() {
    if (!devCache)
        throw new Error("observability dev store not loaded");
    const filePath = observabilityPath();
    const snapshot = JSON.stringify(devCache, null, 1);
    const tmpPath = `${filePath}.tmp-${process.pid}-${++persistTmpSeq}`;
    const write = persistChain.then(async () => {
        try {
            await fs.writeFile(tmpPath, snapshot, "utf8");
            await fs.rename(tmpPath, filePath);
        }
        catch (e) {
            try {
                await fs.unlink(tmpPath);
            }
            catch {
                /* already gone */
            }
            throw e;
        }
    });
    persistChain = write.catch(() => undefined);
    return write;
}
async function appendDev(kind, row) {
    const db = await loadDevDb();
    db[kind].push(row);
    await persistDevDb();
}
async function insertRow(table, row, context) {
    if (!supabaseAdminConfigured()) {
        console.error(`[observability] ${context}: Supabase configured but SUPABASE_SERVICE_ROLE_KEY unset — record not persisted.`);
        return false;
    }
    const { error } = (await supabaseAdmin().from(table).insert(row));
    if (error) {
        console.error(`[observability] ${context}: insert into ${table} failed: ${error.message}`);
        return false;
    }
    return true;
}
/* ------------------------------------------------------------------ */
/* The record seam — none of these ever throw                          */
/* ------------------------------------------------------------------ */
export async function recordClientError(rec) {
    try {
        const message = cap(rec?.message, OBS_CAPS.message);
        if (!message) {
            console.error("[observability] recordClientError: empty message — record dropped.");
            return false;
        }
        if (!CLIENT_SOURCES.includes(rec.source)) {
            console.error(`[observability] recordClientError: unknown source "${String(rec.source)}" — record dropped.`);
            return false;
        }
        const row = {
            message,
            stack: cap(rec.stack, OBS_CAPS.stack),
            route: capRoute(rec.route),
            buildId: cap(rec.buildId, OBS_CAPS.short),
            digest: cap(rec.digest, OBS_CAPS.short),
            source: rec.source,
        };
        if (!supabaseConfigured()) {
            await appendDev("clientErrors", {
                ...row,
                id: newId("cerr"),
                createdAt: new Date().toISOString(),
            });
            return true;
        }
        return insertRow("client_errors", {
            message: row.message,
            stack: row.stack,
            route: row.route,
            build_id: row.buildId,
            digest: row.digest,
            source: row.source,
        }, "recordClientError");
    }
    catch (e) {
        console.error(`[observability] recordClientError failed: ${e instanceof Error ? e.message : String(e)}`);
        return false;
    }
}
export async function recordAuthEvent(rec) {
    try {
        const event = cap(rec?.event, OBS_CAPS.event);
        if (!event) {
            console.error("[observability] recordAuthEvent: empty event — record dropped.");
            return false;
        }
        if (!AUTH_OUTCOMES.includes(rec.outcome)) {
            console.error(`[observability] recordAuthEvent: unknown outcome "${String(rec.outcome)}" — record dropped.`);
            return false;
        }
        const userId = typeof rec.userId === "string" && rec.userId ? rec.userId : null;
        const row = {
            event,
            userId,
            outcome: rec.outcome,
            reason: cap(rec.reason, OBS_CAPS.reason),
            tier: cap(rec.tier, OBS_CAPS.short),
        };
        if (!supabaseConfigured()) {
            await appendDev("authEvents", {
                ...row,
                id: newId("auth"),
                createdAt: new Date().toISOString(),
            });
            return true;
        }
        return insertRow("auth_events", {
            event: row.event,
            user_id: uuidOrNull(row.userId),
            outcome: row.outcome,
            reason: row.reason,
            tier: row.tier,
        }, "recordAuthEvent");
    }
    catch (e) {
        console.error(`[observability] recordAuthEvent failed: ${e instanceof Error ? e.message : String(e)}`);
        return false;
    }
}
export async function recordDeletionAudit(rec) {
    try {
        const mode = cap(rec?.mode, OBS_CAPS.event);
        if (!mode) {
            console.error("[observability] recordDeletionAudit: empty mode — record dropped.");
            return false;
        }
        // Counters ONLY. This record deliberately has no user id / email
        // field to accept — identity can never reach the audit row.
        const row = {
            mode,
            ordersRetainedAnonymized: capCount(rec.ordersRetainedAnonymized),
            vouchersReleased: capCount(rec.vouchersReleased),
            vouchersRevealedDetached: capCount(rec.vouchersRevealedDetached),
        };
        if (!supabaseConfigured()) {
            await appendDev("deletionAudit", {
                ...row,
                id: newId("del"),
                createdAt: new Date().toISOString(),
            });
            return true;
        }
        return insertRow("deletion_audit", {
            mode: row.mode,
            orders_retained_anonymized: row.ordersRetainedAnonymized,
            vouchers_released: row.vouchersReleased,
            vouchers_revealed_detached: row.vouchersRevealedDetached,
        }, "recordDeletionAudit");
    }
    catch (e) {
        console.error(`[observability] recordDeletionAudit failed: ${e instanceof Error ? e.message : String(e)}`);
        return false;
    }
}
export async function recordWebhookEvent(rec) {
    try {
        const eventType = cap(rec?.eventType, OBS_CAPS.event);
        const outcome = cap(rec?.outcome, OBS_CAPS.event);
        if (!eventType || !outcome) {
            console.error("[observability] recordWebhookEvent: empty eventType/outcome — record dropped.");
            return false;
        }
        // Scrubbed by design: only the fields below exist. A raw payload
        // is never accepted by this signature, so none can be stored.
        const row = {
            eventId: cap(rec.eventId, OBS_CAPS.short),
            eventType,
            orderRef: cap(rec.orderRef, OBS_CAPS.short),
            outcome,
            reason: cap(rec.reason, OBS_CAPS.reason),
        };
        if (!supabaseConfigured()) {
            await appendDev("webhookEvents", {
                ...row,
                id: newId("whk"),
                createdAt: new Date().toISOString(),
            });
            return true;
        }
        return insertRow("webhook_events", {
            event_id: row.eventId,
            event_type: row.eventType,
            order_ref: row.orderRef,
            outcome: row.outcome,
            reason: row.reason,
        }, "recordWebhookEvent");
    }
    catch (e) {
        console.error(`[observability] recordWebhookEvent failed: ${e instanceof Error ? e.message : String(e)}`);
        return false;
    }
}
export async function recordOpsError(rec) {
    try {
        const scope = cap(rec?.scope, OBS_CAPS.event);
        const operation = cap(rec?.operation, OBS_CAPS.event);
        const detail = cap(rec?.detail, OBS_CAPS.detail);
        if (!scope || !operation || !detail) {
            console.error("[observability] recordOpsError: empty scope/operation/detail — record dropped.");
            return false;
        }
        const userId = typeof rec.userId === "string" && rec.userId ? rec.userId : null;
        const row = { scope, operation, detail, userId };
        if (!supabaseConfigured()) {
            await appendDev("opsErrors", {
                ...row,
                id: newId("ops"),
                createdAt: new Date().toISOString(),
            });
            return true;
        }
        return insertRow("ops_errors", {
            scope: row.scope,
            operation: row.operation,
            detail: row.detail,
            user_id: uuidOrNull(row.userId),
        }, "recordOpsError");
    }
    catch (e) {
        console.error(`[observability] recordOpsError failed: ${e instanceof Error ? e.message : String(e)}`);
        return false;
    }
}
