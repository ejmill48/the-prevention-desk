import { randomInt } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { recordOpsError } from "./observability.server";
import { activeEntitlements, plusSavingsCents } from "./entitlements";
import { productBySlug } from "./products";
import { lsStoreId, variantMap } from "./checkout";
import { newId } from "./store";
import type { Entitlement } from "./types";
import type { PlusDiscountOrder } from "./entitlements";
import {
  archiveLsDiscount,
  createLsDiscount,
  fetchDiscountRedemptionCount,
  getLsDiscount,
  lsApiConfigured,
} from "./lemonsqueezy.server";

/**
 * SERVER-ONLY — the PLUS10 discount-code pool & binding register
 * (design of record: files/Discount Code Integrity - Pool and
 * Binding Register Design - 2026-10-26.md, adopted whole at the seat
 * Oct 26, 2026; standing spec: files/PLUS10 Rotating Codes -
 * Directive, Proof and Build Spec - 2026-10-26.md §Build).
 *
 * The model: a stock of pre-minted, unissued codes (state `pooled`,
 * each already created in Lemon Squeezy in the proven shape — 10% ·
 * percent · duration once · the 13 PLUS-scope variants ·
 * max_redemptions 1) is drawn from at issuance, so issuing a member
 * their code is a register write, never an LS call at grant time.
 * A code binds to ONE account, written ONCE at issuance and never
 * updated; it burns at redemption (reconciled by the webhook against
 * this register — lib/lemonsqueezy.server.ts supplies the redemption
 * read the payload lacks); rotation draws a FRESH pooled code for
 * the bound account while its PLUS term still has cap room.
 *
 * Persistence mirrors the estate's dual-mode pattern: with Supabase
 * configured, the register is migration 0038's tables through the
 * service role; without it, a dev JSON store (discount-codes.json
 * beside the devdb — the reviewer/observability convention). The
 * one-live-code invariant is the database's partial unique index in
 * production (discount_codes_one_live_per_account); the dev face
 * enforces the same invariant in the draw's single synchronous
 * section and surfaces it as the same named error.
 *
 * Fail posture: issuance NEVER fails a grant. A draw that finds an
 * empty pool writes an ops-visible record and returns null — the
 * term grants, no code is promised, and the member's next sign-in
 * retries the draw (ensureIssuedCodeFor, called from the reveal
 * surfaces' server loads: /api/plus-code and the /library gate).
 * The shared env code is never a fall-back (design §5.1).
 */

export const DISCOUNT_SCOPE = "plus10";
export const POOL_BATCH_SIZE = 50;
export const POOL_REFILL_TRIGGER = 10;

/** The 13 PLUS-scope variant slugs of record (standing spec: 6
 *  Guides + 6 Exam Systems + the Career Track). Every pooled code is
 *  minted limited to exactly these variants; a mint that cannot
 *  resolve all 13 ids from the configured variant map is a mint
 *  failure for that code (design OI-5: scope must be complete). */
export const PLUS10_SCOPE_SLUGS = [
  "ff1-guide", "emt-guide", "ff2-guide", "fi1-guide", "fi2-guide", "cfi-guide",
  "ff1-system", "emt-system", "ff2-system", "fi1-system", "fi2-system", "cfi-system",
  "career-track",
] as const;

export type DiscountCodeState = "pooled" | "issued" | "redeemed" | "expired" | "void";

export interface DiscountCodeRow {
  id: string;
  batchId: string;
  scope: string;
  code: string;
  lsDiscountId: string;
  state: DiscountCodeState;
  boundUserId: string | null;
  boundEmail: string | null;
  context: string | null;
  issuedAt: string | null;
  redeemedAt: string | null;
  redeemedOrderId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DiscountCodeBatchRow {
  id: string;
  scope: string;
  mintedBy: string;
  mintedCount: number;
  createdAt: string;
}

export interface DiscountCodeEventRow {
  id: string;
  codeId: string;
  event: string;
  actor: string;
  orderId: string | null;
  detail: Record<string, unknown> | null;
  createdAt: string;
}

export class DiscountRegisterError extends Error {
  readonly kind: "one_live_code_per_account" | "pool_empty" | "not_found" | "bad_state";
  constructor(kind: DiscountRegisterError["kind"], message: string) {
    super(message);
    this.kind = kind;
  }
}

/* ------------------------------------------------------------------ */
/* Code generation (design §1.2: PLUS10 + 8 CSPRNG alphanumerics)      */
/* ------------------------------------------------------------------ */

const CODE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function generateDiscountCode(): string {
  let suffix = "";
  for (let i = 0; i < 8; i++) suffix += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return `PLUS10${suffix}`;
}

/* ------------------------------------------------------------------ */
/* Dev JSON store (discount-codes.json beside the devdb)               */
/* ------------------------------------------------------------------ */

interface RegisterDbShape {
  batches: DiscountCodeBatchRow[];
  codes: DiscountCodeRow[];
  events: DiscountCodeEventRow[];
}

function registerFile(): string {
  return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), "discount-codes.json");
}

function emptyRegister(): RegisterDbShape {
  return { batches: [], codes: [], events: [] };
}

function parseRegister(raw: string): RegisterDbShape {
  const parsed = JSON.parse(raw) as Partial<RegisterDbShape>;
  return {
    batches: Array.isArray(parsed.batches) ? parsed.batches : [],
    codes: Array.isArray(parsed.codes) ? parsed.codes : [],
    events: Array.isArray(parsed.events) ? parsed.events : [],
  };
}

let devCache: RegisterDbShape | null = null;
let devCachePath: string | null = null;
let devCacheRaw: string | null = null;
let persistChain: Promise<void> = Promise.resolve();
let persistTmpSeq = 0;

async function loadRegister(): Promise<RegisterDbShape> {
  const filePath = registerFile();
  if (devCache && devCachePath === filePath) return devCache;
  try {
    devCacheRaw = await fs.readFile(filePath, "utf8");
    devCache = parseRegister(devCacheRaw);
  } catch {
    devCache = emptyRegister();
    devCacheRaw = null;
  }
  devCachePath = filePath;
  return devCache;
}

/** Revalidate the dev register cache against the committed file
 *  (the account-deletion path calls this first, the component-code
 *  store's V-2 discipline): a process whose file was replaced
 *  underneath it must anonymize the committed state, not its own
 *  stale cache. No-op in Supabase mode. */
export async function refreshDevRegisterIfFileChanged(): Promise<void> {
  if (supabaseConfigured()) return;
  const filePath = registerFile();
  let raw: string | null = null;
  try {
    raw = await fs.readFile(filePath, "utf8");
  } catch {
    raw = null;
  }
  if (devCache && devCachePath === filePath && raw === devCacheRaw) return;
  try {
    devCache = raw === null ? emptyRegister() : parseRegister(raw);
    devCacheRaw = raw;
    devCachePath = filePath;
  } catch {
    /* torn read — keep the cache */
  }
}

async function persistRegister(): Promise<void> {
  if (!devCache) throw new Error("discount register dev store not loaded");
  const filePath = registerFile();
  const snapshot = JSON.stringify(devCache, null, 1);
  devCacheRaw = snapshot;
  const tmpPath = `${filePath}.tmp-${process.pid}-${++persistTmpSeq}`;
  const write = persistChain.then(async () => {
    try {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(tmpPath, snapshot, "utf8");
      await fs.rename(tmpPath, filePath);
    } catch (e) {
      try {
        await fs.unlink(tmpPath);
      } catch {
        /* already gone */
      }
      throw e;
    }
  });
  persistChain = write.catch(() => undefined);
  return write;
}

/* ------------------------------------------------------------------ */
/* Supabase row mapping                                                */
/* ------------------------------------------------------------------ */

interface SbCodeRow {
  id: string;
  batch_id: string;
  scope: string;
  code: string;
  ls_discount_id: string;
  state: string;
  bound_user_id: string | null;
  bound_email: string | null;
  context: string | null;
  issued_at: string | null;
  redeemed_at: string | null;
  redeemed_order_id: string | null;
  created_at: string;
  updated_at: string;
}

function codeFromSb(row: SbCodeRow): DiscountCodeRow {
  return {
    id: row.id,
    batchId: row.batch_id,
    scope: row.scope,
    code: row.code,
    lsDiscountId: row.ls_discount_id,
    state: row.state as DiscountCodeState,
    boundUserId: row.bound_user_id,
    boundEmail: row.bound_email,
    context: row.context,
    issuedAt: row.issued_at,
    redeemedAt: row.redeemed_at,
    redeemedOrderId: row.redeemed_order_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function isUniqueViolation(error: { code?: string; message?: string } | null): boolean {
  return Boolean(error && (error.code === "23505" || /duplicate key|unique/i.test(error.message ?? "")));
}

/* ------------------------------------------------------------------ */
/* Reads                                                               */
/* ------------------------------------------------------------------ */

export async function poolCount(scope: string = DISCOUNT_SCOPE): Promise<number> {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return 0;
    const { count, error } = await supabaseAdmin()
      .from("discount_codes")
      .select("id", { count: "exact", head: true })
      .eq("scope", scope)
      .eq("state", "pooled");
    if (error) {
      console.error(`[discount-codes] pool count failed: ${error.message}`);
      return 0;
    }
    return count ?? 0;
  }
  const db = await loadRegister();
  return db.codes.filter((c) => c.scope === scope && c.state === "pooled").length;
}

export interface RegisterBurnDown {
  /** Codes the register counts as burned (state `redeemed`). */
  registerRedeemed: number;
  /** Redemptions LS counts against those same codes' discount
   *  objects (the §3.5 aggregate read-back). */
  lsRedemptions: number;
  /** Code strings where the two ledgers disagree: register-burned
   *  but LS counts no redemption, or register-live (pooled/issued)
   *  but LS counts one. THE divergence signal (audit S-3): a
   *  non-empty list is an ops finding, never an auto-repair. */
  divergent: string[];
  /** True when at least one LS read failed or drifted — the counts
   *  above are then partial and the check itself is the finding. */
  readsFailed: boolean;
}

/** Pool health for the ops surfaces: the pooled count, whether the
 *  refill trigger (design §1.3: pooled < 10) has fired, and the
 *  §3.5 AGGREGATE BURN-DOWN in its minimal form — the register's
 *  burn count set against LS's own redemption counts, per code,
 *  surfaced here (the ops reconciliation view the design names).
 *  Read-only: divergence is REPORTED, never bulk-repaired from
 *  this surface. `burnDown` is null when the LS API is not
 *  configured (the pre-sitting state — there is nothing to
 *  compare against). Refill remains an ops act; nothing mints. */
export async function registerHealth(scope: string = DISCOUNT_SCOPE): Promise<{
  pooled: number;
  refillDue: boolean;
  burnDown: RegisterBurnDown | null;
}> {
  const pooled = await poolCount(scope);
  let burnDown: RegisterBurnDown | null = null;
  if (lsApiConfigured()) {
    const snap = await registerSnapshot();
    const codes = snap.codes.filter(
      (c) => c.scope === scope && (c.state === "pooled" || c.state === "issued" || c.state === "redeemed"),
    );
    let registerRedeemed = 0;
    let lsRedemptions = 0;
    let readsFailed = false;
    const divergent: string[] = [];
    for (const code of codes) {
      if (code.state === "redeemed") registerRedeemed++;
      const read = await fetchDiscountRedemptionCount(code.lsDiscountId);
      if (read.state !== "read") {
        readsFailed = true;
        continue;
      }
      if (code.state === "redeemed") {
        lsRedemptions += read.count;
        if (read.count === 0) divergent.push(code.code);
      } else if (read.count > 0) {
        divergent.push(code.code);
      }
    }
    burnDown = { registerRedeemed, lsRedemptions, divergent, readsFailed };
  }
  return { pooled, refillDue: pooled < POOL_REFILL_TRIGGER, burnDown };
}

/** The account's ONE live (issued) code, or null. The read every
 *  member surface uses — keyed to the account, so one account's code
 *  can never render on another's surface. */
export async function issuedCodeFor(userId: string, scope: string = DISCOUNT_SCOPE): Promise<DiscountCodeRow | null> {
  if (!userId) return null;
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from("discount_codes")
      .select("*")
      .eq("scope", scope)
      .eq("bound_user_id", userId)
      .eq("state", "issued")
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error(`[discount-codes] issued read failed for ${userId}: ${error.message}`);
      return null;
    }
    return data ? codeFromSb(data as SbCodeRow) : null;
  }
  const db = await loadRegister();
  return db.codes.find((c) => c.scope === scope && c.boundUserId === userId && c.state === "issued") ?? null;
}

export async function codeByString(code: string, scope: string = DISCOUNT_SCOPE): Promise<DiscountCodeRow | null> {
  const target = (code ?? "").trim().toUpperCase();
  if (!target) return null;
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from("discount_codes")
      .select("*")
      .eq("scope", scope)
      .eq("code", target)
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error(`[discount-codes] code lookup failed: ${error.message}`);
      return null;
    }
    return data ? codeFromSb(data as SbCodeRow) : null;
  }
  const db = await loadRegister();
  return db.codes.find((c) => c.scope === scope && c.code === target) ?? null;
}

export async function registerSnapshot(): Promise<{
  batches: DiscountCodeBatchRow[];
  codes: DiscountCodeRow[];
  events: DiscountCodeEventRow[];
}> {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return { batches: [], codes: [], events: [] };
    const admin = supabaseAdmin();
    const [b, c, e] = await Promise.all([
      admin.from("discount_code_batches").select("*"),
      admin.from("discount_codes").select("*"),
      admin.from("discount_code_events").select("*"),
    ]);
    return {
      batches: (b.data ?? []).map((row) => {
        const r = row as { id: string; scope: string; minted_by: string; minted_count: number; created_at: string };
        return { id: r.id, scope: r.scope, mintedBy: r.minted_by, mintedCount: r.minted_count, createdAt: r.created_at };
      }),
      codes: (c.data ?? []).map((row) => codeFromSb(row as SbCodeRow)),
      events: (e.data ?? []).map((row) => {
        const r = row as { id: number | string; code_id: string; event: string; actor: string; order_id: string | null; detail: Record<string, unknown> | null; created_at: string };
        return { id: String(r.id), codeId: r.code_id, event: r.event, actor: r.actor, orderId: r.order_id, detail: r.detail, createdAt: r.created_at };
      }),
    };
  }
  const db = await loadRegister();
  return { batches: db.batches, codes: db.codes, events: db.events };
}

/* ------------------------------------------------------------------ */
/* Events (append-only — design §5.3)                                  */
/* ------------------------------------------------------------------ */

async function appendEvent(input: {
  codeId: string;
  event: string;
  actor: string;
  orderId?: string | null;
  detail?: Record<string, unknown> | null;
  db?: RegisterDbShape;
}): Promise<void> {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      console.error(`[discount-codes] event ${input.event} for code ${input.codeId} not recorded — service key unset`);
      return;
    }
    const { error } = await supabaseAdmin().from("discount_code_events").insert({
      code_id: input.codeId,
      event: input.event,
      actor: input.actor,
      order_id: input.orderId ?? null,
      detail: input.detail ?? null,
    });
    if (error) console.error(`[discount-codes] event insert failed (${input.event}): ${error.message}`);
    return;
  }
  const db = input.db ?? (await loadRegister());
  db.events.push({
    id: newId("dce"),
    codeId: input.codeId,
    event: input.event,
    actor: input.actor,
    orderId: input.orderId ?? null,
    detail: input.detail ?? null,
    createdAt: new Date().toISOString(),
  });
}

/* ------------------------------------------------------------------ */
/* Issuance — the pool draw (design §2.1)                              */
/* ------------------------------------------------------------------ */

export interface IssueInput {
  userId: string;
  email: string;
  context: string;
  actor: string;
  scope?: string;
}

/**
 * The raw draw: bind the OLDEST pooled row (FIFO on created_at) to
 * the account — bound_user_id / bound_email written ONCE, here, and
 * never updated anywhere (design invariant 1). Throws
 * DiscountRegisterError:
 *   - "one_live_code_per_account" when the account already holds a
 *     live code for the scope (the dev twin of the partial unique
 *     index; on the Supabase path the index's own violation is
 *     translated to the same named error);
 *   - "pool_empty" when no pooled row exists.
 * Callers who want idempotence use issueCodeIdempotent below.
 */
export async function drawAndIssue(input: IssueInput): Promise<DiscountCodeRow> {
  const scope = input.scope ?? DISCOUNT_SCOPE;
  const existing = await issuedCodeFor(input.userId, scope);
  if (existing) {
    throw new DiscountRegisterError(
      "one_live_code_per_account",
      `account ${input.userId} already holds live code ${existing.code} for scope ${scope}`,
    );
  }
  const now = new Date().toISOString();

  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      throw new DiscountRegisterError("pool_empty", "service key unset — no draw possible");
    }
    const admin = supabaseAdmin();
    // FIFO draw with a state-guarded claim: two draws racing for the
    // same pooled row resolve to one winner; the loser retries the
    // next-oldest row once.
    for (let attempt = 0; attempt < 2; attempt++) {
      const { data: pooled, error: readErr } = await admin
        .from("discount_codes")
        .select("*")
        .eq("scope", scope)
        .eq("state", "pooled")
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (readErr) throw new Error(`pool read failed: ${readErr.message}`);
      if (!pooled) throw new DiscountRegisterError("pool_empty", `no pooled codes for scope ${scope}`);
      const row = pooled as SbCodeRow;
      const { data: updated, error: updErr } = await admin
        .from("discount_codes")
        .update({
          state: "issued",
          bound_user_id: input.userId,
          bound_email: input.email.trim().toLowerCase(),
          context: input.context,
          issued_at: now,
          updated_at: now,
        })
        .eq("id", row.id)
        .eq("state", "pooled")
        .select("*")
        .maybeSingle();
      if (updErr) {
        if (isUniqueViolation(updErr)) {
          throw new DiscountRegisterError(
            "one_live_code_per_account",
            `account ${input.userId} already holds a live code for scope ${scope} (index discount_codes_one_live_per_account)`,
          );
        }
        throw new Error(`pool claim failed: ${updErr.message}`);
      }
      if (!updated) continue; // lost the race for this row — take the next
      const issued = codeFromSb(updated as SbCodeRow);
      await appendEvent({ codeId: issued.id, event: "bound", actor: input.actor, detail: { context: input.context } });
      return issued;
    }
    throw new DiscountRegisterError("pool_empty", `no pooled codes claimable for scope ${scope}`);
  }

  const db = await loadRegister();
  const pooled = db.codes
    .filter((c) => c.scope === scope && c.state === "pooled")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
  if (!pooled) throw new DiscountRegisterError("pool_empty", `no pooled codes for scope ${scope}`);
  pooled.state = "issued";
  pooled.boundUserId = input.userId;
  pooled.boundEmail = input.email.trim().toLowerCase();
  pooled.context = input.context;
  pooled.issuedAt = now;
  pooled.updatedAt = now;
  await appendEvent({ codeId: pooled.id, event: "bound", actor: input.actor, detail: { context: input.context }, db });
  await persistRegister();
  return pooled;
}

/** Idempotent issuance: the account's live code if one exists, else
 *  a fresh draw. Throws only pool_empty (and store errors). */
export async function issueCodeIdempotent(input: IssueInput): Promise<DiscountCodeRow> {
  const existing = await issuedCodeFor(input.userId, input.scope ?? DISCOUNT_SCOPE);
  if (existing) return existing;
  return drawAndIssue(input);
}

const failedDrawAttempts = new Map<string, number>();
const FAILED_DRAW_THROTTLE_MS = 5 * 60 * 1000;

async function notePoolEmpty(userId: string, context: string): Promise<void> {
  console.error(
    `[discount-codes] POOL EMPTY — no code issued to ${userId} (${context}); the grant stands, ` +
      `no code is promised, and the draw retries at the member's next sign-in (design §5.1).`,
  );
  await recordOpsError({
    scope: "discount-codes",
    operation: "pool-empty-draw",
    detail: `pool empty at issuance (${context}); term granted without a code; refill trigger ${POOL_REFILL_TRIGGER}`,
    userId,
  });
}

/**
 * Issuance at the PLUS term grant (the ruled trigger, design §4):
 * called from the grant path after a plus_term entitlement lands.
 * FAIL-SOFT by law — a register failure or an empty pool never
 * fails the term grant; the outcome is an ops-visible record and a
 * retry at the member's next sign-in.
 */
export async function issueOnTermGrant(input: {
  userId: string;
  email: string;
  productSlug: string;
}): Promise<DiscountCodeRow | null> {
  try {
    return await issueCodeIdempotent({
      userId: input.userId,
      email: input.email,
      context: `plus_term:${input.productSlug}`,
      actor: "webhook",
    });
  } catch (e) {
    if (e instanceof DiscountRegisterError && e.kind === "pool_empty") {
      await notePoolEmpty(input.userId, `plus_term:${input.productSlug}`);
      return null;
    }
    console.error(
      `[discount-codes] issuance at term grant failed for ${input.userId}: ${e instanceof Error ? e.message : String(e)} — grant stands; retry at next sign-in.`,
    );
    await recordOpsError({
      scope: "discount-codes",
      operation: "issue-on-term-grant",
      detail: e instanceof Error ? e.message : String(e),
      userId: input.userId,
    });
    return null;
  }
}

/**
 * The sign-in retry (design §5.1): called from the reveal surfaces'
 * server loads (/api/plus-code, the /library gate). If the account
 * actively holds PLUS and has no live code, draw one now. Returns
 * the account's live code (existing or freshly drawn), or null.
 * Failed draws are throttled per account per process so an empty
 * pool logs once, not per page load.
 */
export async function ensureIssuedCodeFor(input: {
  userId: string;
  email: string;
  entitlements: Entitlement[];
}): Promise<DiscountCodeRow | null> {
  const existing = await issuedCodeFor(input.userId);
  if (existing) {
    const hasActiveTerm = activeEntitlements(input.entitlements).some(
      (e) => productBySlug(e.productSlug)?.kind === "plus_term",
    );
    if (hasActiveTerm) return existing;
    // TERM-END EXPIRY (§3.4), lazily at this read — there is no
    // scheduler in the estate, so the reveal surfaces' server load
    // is the trigger: a live code whose term has ended expires
    // here (archived in LS where configured), and no new draw is
    // made. The reveal then answers null, exactly as for a
    // non-member, and the buy path charges shelf (L1-05).
    try {
      await expireIssuedFor({ userId: input.userId, actor: "system:term-end" });
    } catch (e) {
      console.error(
        `[discount-codes] term-end expiry failed for ${input.userId}: ${e instanceof Error ? e.message : String(e)} — reveal answers null regardless.`,
      );
    }
    return null;
  }
  const terms = activeEntitlements(input.entitlements).filter(
    (e) => productBySlug(e.productSlug)?.kind === "plus_term",
  );
  if (!terms.length) return null;
  const last = failedDrawAttempts.get(input.userId) ?? 0;
  if (Date.now() - last < FAILED_DRAW_THROTTLE_MS) return null;
  try {
    const term = terms.sort((a, b) => a.startsAt.localeCompare(b.startsAt))[terms.length - 1];
    return await drawAndIssue({
      userId: input.userId,
      email: input.email,
      context: `plus_term:${term.productSlug}`,
      actor: "system:sign-in-retry",
    });
  } catch (e) {
    failedDrawAttempts.set(input.userId, Date.now());
    if (e instanceof DiscountRegisterError && e.kind === "pool_empty") {
      await notePoolEmpty(input.userId, "sign-in retry");
    } else if (e instanceof DiscountRegisterError && e.kind === "one_live_code_per_account") {
      // A concurrent draw won between the read and the draw — the
      // account has its code; read it back.
      return issuedCodeFor(input.userId);
    } else {
      console.error(
        `[discount-codes] sign-in retry draw failed for ${input.userId}: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Burns + rotation (design §3.2–§3.4)                                 */
/* ------------------------------------------------------------------ */

/** Read one code row by id (the transition guard's fresh re-read). */
async function codeById(id: string): Promise<DiscountCodeRow | null> {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from("discount_codes")
      .select("*")
      .eq("id", id)
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error(`[discount-codes] code read failed for ${id}: ${error.message}`);
      return null;
    }
    return data ? codeFromSb(data as SbCodeRow) : null;
  }
  const db = await loadRegister();
  return db.codes.find((c) => c.id === id) ?? null;
}

/**
 * The register's ONLY row mutator — now STATE-GUARDED (audit S-2
 * cure, Oct 26, 2026). Every caller passes the state(s) it expects
 * the row to be in; the update is a compare-and-swap on that
 * expectation (`.eq("state", …)` / `.in("state", …)` in Supabase;
 * a live-row check in the dev face). A caller holding a STALE
 * snapshot loses cleanly: `applied: false` with the FRESH row, and
 * the caller re-classifies from the fresh state (already-done /
 * bad_state) instead of writing over a transition that already
 * landed. Two properties the pre-cure code lacked:
 *   - the update payload carries ONLY the fields present in
 *     `patch` (+ updated_at) — a stale snapshot's nulls can never
 *     be written back over a landed transition (the expiry race
 *     that erased redeemed_order_id);
 *   - the append-only event is appended by the caller ONLY when
 *     `applied` is true, so concurrent duplicate deliveries
 *     produce exactly ONE event for one transition.
 */
async function transitionCode(
  row: DiscountCodeRow,
  patch: Partial<DiscountCodeRow>,
  expectedStates?: DiscountCodeState[],
): Promise<{ row: DiscountCodeRow; applied: boolean }> {
  const now = new Date().toISOString();
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) throw new Error("service key unset — cannot transition code");
    const update: Record<string, unknown> = { updated_at: now };
    if (patch.state !== undefined) update.state = patch.state;
    if (patch.redeemedAt !== undefined) update.redeemed_at = patch.redeemedAt;
    if (patch.redeemedOrderId !== undefined) update.redeemed_order_id = patch.redeemedOrderId;
    let q = supabaseAdmin().from("discount_codes").update(update).eq("id", row.id);
    if (expectedStates?.length === 1) q = q.eq("state", expectedStates[0]);
    else if (expectedStates?.length) q = q.in("state", expectedStates);
    const { data, error } = await q.select("*").maybeSingle();
    if (error) throw new Error(`code transition failed: ${error.message}`);
    if (data) return { row: codeFromSb(data as SbCodeRow), applied: true };
    // No row matched: either the id is gone (a store error) or the
    // state guard refused a stale snapshot. Re-read so the caller
    // classifies from the LIVE state, never from its snapshot.
    const fresh = await codeById(row.id);
    if (!fresh) throw new DiscountRegisterError("not_found", `code row ${row.id} missing from register`);
    return { row: fresh, applied: false };
  }
  const db = await loadRegister();
  const live = db.codes.find((c) => c.id === row.id);
  if (!live) throw new DiscountRegisterError("not_found", `code row ${row.id} missing from dev register`);
  if (expectedStates?.length && !expectedStates.includes(live.state)) {
    return { row: live, applied: false };
  }
  Object.assign(live, patch, { updatedAt: now });
  await persistRegister();
  return { row: live, applied: true };
}

/**
 * The clean burn: the code was redeemed by its bound account on this
 * order. issued → redeemed with the order linked + a `redeemed`
 * event. IDEMPOTENT under LS redelivery: a code already redeemed
 * against THIS order is a no-op read ({ already: true }) — never a
 * second burn, never a second rotation.
 */
export async function burnRedeemed(input: {
  code: DiscountCodeRow;
  orderId: string;
  actor: string;
}): Promise<{ already: boolean }> {
  const row = input.code;
  if (row.state === "redeemed") {
    if (row.redeemedOrderId === input.orderId) return { already: true };
    throw new DiscountRegisterError(
      "bad_state",
      `code ${row.code} already redeemed against order ${row.redeemedOrderId}; cannot burn again for ${input.orderId}`,
    );
  }
  if (row.state !== "issued") {
    throw new DiscountRegisterError("bad_state", `code ${row.code} in state ${row.state} cannot burn as a clean redemption`);
  }
  // State-guarded (audit S-2): two concurrent duplicate deliveries
  // can both pass the snapshot checks above, but only ONE wins the
  // compare-and-swap; the loser re-classifies from the fresh row —
  // same order → already (no second `redeemed` event, no second
  // rotation); a different landed state → bad_state, recorded by
  // the caller's ops path.
  const t = await transitionCode(
    row,
    {
      state: "redeemed",
      redeemedAt: new Date().toISOString(),
      redeemedOrderId: input.orderId,
    },
    ["issued"],
  );
  if (!t.applied) {
    if (t.row.state === "redeemed" && t.row.redeemedOrderId === input.orderId) {
      return { already: true };
    }
    throw new DiscountRegisterError(
      "bad_state",
      `code ${row.code} transitioned to ${t.row.state} under this delivery; cannot burn as a clean redemption for ${input.orderId}`,
    );
  }
  await appendEvent({
    codeId: row.id,
    event: "redeemed",
    actor: input.actor,
    orderId: input.orderId,
    detail: { match: "bound_account" },
  });
  return { already: false };
}

/**
 * The mismatch burn (design §3.3): LS has spent the code (max 1)
 * whoever presented it, so the register records the burn — but the
 * order grants NOTHING (the caller records it held_discount_binding)
 * and a `held_binding` event carries both emails into the register's
 * ops detail (never a member surface). Covers bound-to-another AND
 * pooled-never-issued (boundEmail null). Idempotent per order.
 */
export async function burnMismatch(input: {
  code: DiscountCodeRow;
  orderId: string;
  buyerEmail: string;
  actor: string;
}): Promise<{ already: boolean }> {
  const row = input.code;
  if (row.state === "redeemed") {
    if (row.redeemedOrderId === input.orderId) return { already: true };
    throw new DiscountRegisterError(
      "bad_state",
      `code ${row.code} already redeemed against order ${row.redeemedOrderId}; cannot burn again for ${input.orderId}`,
    );
  }
  if (row.state !== "issued" && row.state !== "pooled") {
    throw new DiscountRegisterError("bad_state", `code ${row.code} in state ${row.state} cannot burn as a mismatch`);
  }
  const wasState = row.state;
  // State-guarded, like the clean burn (audit S-2): a concurrent
  // duplicate mismatch delivery loses the swap and re-classifies —
  // same order → already, so exactly ONE held_binding event (and
  // one holder rotation) ever lands for one order.
  const t = await transitionCode(
    row,
    {
      state: "redeemed",
      redeemedAt: new Date().toISOString(),
      redeemedOrderId: input.orderId,
    },
    ["issued", "pooled"],
  );
  if (!t.applied) {
    if (t.row.state === "redeemed" && t.row.redeemedOrderId === input.orderId) {
      return { already: true };
    }
    throw new DiscountRegisterError(
      "bad_state",
      `code ${row.code} transitioned to ${t.row.state} under this delivery; cannot burn as a mismatch for ${input.orderId}`,
    );
  }
  await appendEvent({
    codeId: row.id,
    event: "held_binding",
    actor: input.actor,
    orderId: input.orderId,
    detail: {
      bound_email: row.boundEmail,
      buyer_email: input.buyerEmail.trim().toLowerCase(),
      code_state_at_burn: wasState,
    },
  });
  return { already: false };
}

/** The fence's own cap-room test, reused for rotation (design §3.4):
 *  the account's latest active PLUS term and whether its cumulative
 *  PLUS10 savings inside the term window are still under the term
 *  price. Returns the term when a rotation draw is owed, else null. */
export function activeTermWithCapRoom(
  entitlements: Entitlement[],
  orders: PlusDiscountOrder[],
  now: Date = new Date(),
): { termSlug: string; savedCents: number; capCents: number } | null {
  const terms = activeEntitlements(entitlements, now)
    .filter((e) => productBySlug(e.productSlug)?.kind === "plus_term")
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const term = terms[terms.length - 1];
  if (!term) return null;
  const termProduct = productBySlug(term.productSlug);
  const capCents = Math.round((termProduct?.price ?? 0) * 100);
  let savedCents = 0;
  for (const o of orders) {
    if (o.status !== "paid" && o.status !== "active") continue;
    if (o.createdAt < term.startsAt) continue;
    if (term.expiresAt && o.createdAt >= term.expiresAt) continue;
    savedCents += plusSavingsCents(o.productSlug, o.amountCents);
  }
  if (savedCents >= capCents) return null;
  return { termSlug: term.productSlug, savedCents, capCents };
}

/**
 * Rotation (design §3.4): after a burn, draw the bound account a
 * fresh pooled code IF it still holds an active PLUS term with cap
 * room. Term ended or cap full → no draw. Fail-soft like issuance:
 * an empty pool is an ops record, not an error in the webhook.
 */
export async function rotateAfterBurn(input: {
  userId: string;
  email: string;
  entitlements: Entitlement[];
  orders: PlusDiscountOrder[];
  actor: string;
}): Promise<DiscountCodeRow | null> {
  const room = activeTermWithCapRoom(input.entitlements, input.orders);
  if (!room) return null;
  try {
    return await issueCodeIdempotent({
      userId: input.userId,
      email: input.email,
      context: `plus_term:${room.termSlug}`,
      actor: input.actor,
    });
  } catch (e) {
    if (e instanceof DiscountRegisterError && e.kind === "pool_empty") {
      await notePoolEmpty(input.userId, "rotation");
      return null;
    }
    console.error(
      `[discount-codes] rotation draw failed for ${input.userId}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return null;
  }
}

/**
 * Term end (design §1.5 / §3.4): the account's still-issued code —
 * if any — goes to `expired`, and its LS discount is archived (the
 * spec §4 end: nothing reusable survives the term). An ops/sweep
 * act; no scheduler calls this in the build — the rotation path
 * simply stops drawing once the term is gone.
 */
/**
 * Expire ONE issued code from a (possibly STALE) snapshot row —
 * the state guard is the whole point (audit S-2(b)): if the code
 * transitioned under the caller (the webhook burned it for a
 * redemption that raced the term-end read), the swap refuses, NO
 * `expired` event is appended, NO archive is attempted, and the
 * fresh row is returned untouched — its redeemed_at /
 * redeemed_order_id linkage (§5.3's audit trail) survives exactly
 * as the burn wrote it. Returns { row, applied }.
 */
export async function expireCodeSnapshot(input: {
  code: DiscountCodeRow;
  actor: string;
}): Promise<{ row: DiscountCodeRow; applied: boolean }> {
  const t = await transitionCode(input.code, { state: "expired" }, ["issued"]);
  if (!t.applied) return { row: t.row, applied: false };
  let archived = false;
  if (lsApiConfigured()) archived = await archiveLsDiscount(t.row.lsDiscountId);
  await appendEvent({
    codeId: t.row.id,
    event: "expired",
    actor: input.actor,
    detail: { ls_archived: archived },
  });
  return { row: t.row, applied: true };
}

export async function expireIssuedFor(input: {
  userId: string;
  actor: string;
}): Promise<DiscountCodeRow | null> {
  const row = await issuedCodeFor(input.userId);
  if (!row) return null;
  const t = await expireCodeSnapshot({ code: row, actor: input.actor });
  // A lost race returns the fresh row without expiring it — the
  // caller (the reveal read) answers null for the member either
  // way; the register keeps the landed transition's truth.
  return t.row;
}

/* ------------------------------------------------------------------ */
/* Void + hold closure (design §5.2 / §3.3 — audit S-4 cure)           */
/* ------------------------------------------------------------------ */

/** The code a given order burned, or null (the closure acts and
 *  the refund arm key off the order → code linkage the burns wrote). */
export async function codeByRedeemedOrder(orderId: string): Promise<DiscountCodeRow | null> {
  if (!orderId) return null;
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from("discount_codes")
      .select("*")
      .eq("redeemed_order_id", orderId)
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error(`[discount-codes] code-by-order read failed for ${orderId}: ${error.message}`);
      return null;
    }
    return data ? codeFromSb(data as SbCodeRow) : null;
  }
  const db = await loadRegister();
  return db.codes.find((c) => c.redeemedOrderId === orderId) ?? null;
}

async function eventsForCode(codeId: string): Promise<DiscountCodeEventRow[]> {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return [];
    const { data, error } = await supabaseAdmin()
      .from("discount_code_events")
      .select("*")
      .eq("code_id", codeId);
    if (error) {
      console.error(`[discount-codes] events read failed for code ${codeId}: ${error.message}`);
      return [];
    }
    return (data ?? []).map((row) => {
      const r = row as { id: number | string; code_id: string; event: string; actor: string; order_id: string | null; detail: Record<string, unknown> | null; created_at: string };
      return { id: String(r.id), codeId: r.code_id, event: r.event, actor: r.actor, orderId: r.order_id, detail: r.detail, createdAt: r.created_at };
    });
  }
  const db = await loadRegister();
  return db.events.filter((e) => e.codeId === codeId);
}

/**
 * The hold-closure paper trail (design §3.3: both closure doors are
 * "recorded as register events"). Appends `reconciled_grant` or
 * `reconciled_refund` for the code that this order's held_binding
 * event belongs to. IDEMPOTENT: a code+order already carrying a
 * reconciled_* event answers { already: true } and appends nothing;
 * an order with NO held_binding event (a clean redemption's refund
 * is not a hold closure) appends nothing either. This function
 * NEVER closes anything itself — it records the human act the
 * caller performed (the store's grant-by-hand, or the refund the
 * LS webhook reported). Closure remains Eric's act only.
 */
export async function appendReconciliationEvent(input: {
  orderId: string;
  outcome: "grant" | "refund";
  actor: string;
  detail?: Record<string, unknown> | null;
}): Promise<{ recorded: boolean; already?: boolean; reason?: string }> {
  const code = await codeByRedeemedOrder(input.orderId);
  if (!code) return { recorded: false, reason: "no_code_for_order" };
  const events = await eventsForCode(code.id);
  const held = events.some((e) => e.event === "held_binding" && e.orderId === input.orderId);
  if (!held) return { recorded: false, reason: "order_was_not_a_binding_hold" };
  const prior = events.some(
    (e) => (e.event === "reconciled_grant" || e.event === "reconciled_refund") && e.orderId === input.orderId,
  );
  if (prior) return { recorded: false, already: true };
  await appendEvent({
    codeId: code.id,
    event: input.outcome === "grant" ? "reconciled_grant" : "reconciled_refund",
    actor: input.actor,
    orderId: input.orderId,
    detail: input.detail ?? { closed_via: input.outcome === "grant" ? "grant_by_hand" : "refund" },
  });
  return { recorded: true };
}

/**
 * Void ONE live code (design §1.5 `void`: killed without redemption
 * — a leaked code, or one code out of a leaked batch). Only
 * pooled/issued rows can void; terminal rows answer already/bad
 * state honestly. The LS discount is archived in the same act
 * where the API is configured, and a `voided` event carries the
 * reason. State-guarded like every transition (audit S-2).
 */
export async function voidCode(input: {
  code: DiscountCodeRow;
  actor: string;
  reason: string;
}): Promise<{ already: boolean }> {
  const row = input.code;
  if (row.state === "void") return { already: true };
  if (row.state !== "pooled" && row.state !== "issued") {
    throw new DiscountRegisterError(
      "bad_state",
      `code ${row.code} in state ${row.state} cannot be voided (terminal states never leave)`,
    );
  }
  const t = await transitionCode(row, { state: "void" }, ["pooled", "issued"]);
  if (!t.applied) {
    if (t.row.state === "void") return { already: true };
    throw new DiscountRegisterError(
      "bad_state",
      `code ${row.code} transitioned to ${t.row.state} under this act; void refused`,
    );
  }
  let archived = false;
  if (lsApiConfigured()) archived = await archiveLsDiscount(t.row.lsDiscountId);
  await appendEvent({
    codeId: t.row.id,
    event: "voided",
    actor: input.actor,
    detail: { reason: input.reason, from_state: row.state, ls_archived: archived },
  });
  return { already: false };
}

/**
 * Batch voiding — the §5.2 wholesale-leak response: every POOLED
 * code in the batch is voided in the register + archived in LS,
 * each with its `voided` event, so a leaked batch dies as a unit
 * and a fresh batch is minted in its place (an ops act, §1.3).
 * Issued codes in the batch are NOT touched here — they are
 * members' live codes, voided one by one only with cause.
 */
export async function voidBatch(input: {
  batchId: string;
  actor: string;
  reason: string;
}): Promise<{ voided: number; alreadyVoid: number; failed: string[] }> {
  const snap = await registerSnapshot();
  const targets = snap.codes.filter((c) => c.batchId === input.batchId && c.state === "pooled");
  const alreadyVoid = snap.codes.filter((c) => c.batchId === input.batchId && c.state === "void").length;
  let voided = 0;
  const failed: string[] = [];
  for (const code of targets) {
    try {
      const r = await voidCode({ code, actor: input.actor, reason: input.reason });
      if (!r.already) voided++;
    } catch (e) {
      failed.push(`${code.code}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return { voided, alreadyVoid, failed };
}

/* ------------------------------------------------------------------ */
/* Account-deletion prep (audit S-1 cure)                              */
/* ------------------------------------------------------------------ */

function isMissingRegisterTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return /42P01|PGRST205|does not exist|schema cache/i.test(`${error.code ?? ""} ${error.message ?? ""}`);
}

/**
 * Account-deletion prep, called by lib/account.server.ts BEFORE the
 * identity delete (audit S-1: migration 0038's bound_user_id FK has
 * no cascade, and bindings live on terminal rows by design — without
 * this prep, every member who ever held a code would be unable to
 * delete their account the day 0038 applies; 0038 also carries an
 * ON DELETE SET NULL backstop, but anonymization is the flow's act,
 * not the FK's).
 *
 * What happens to the member's register footprint:
 *   - a still-ISSUED code is VOIDED (LS archive attempted) with a
 *     `voided` event — a live discount must not outlive its account;
 *   - EVERY bound row (issued / redeemed / expired / void) is
 *     anonymized in place: bound_user_id detached (null),
 *     bound_email scrubbed (null). The ROW survives — it is the
 *     code's ledger entry, and its batch/pool accounting must not
 *     lose a code — with no identity left on it.
 *   - the events ledger SURVIVES as an anonymized record: event
 *     rows are never deleted, but any email value in a scrubbed
 *     detail (the held_binding events' bound_email / buyer_email
 *     pair) that belongs to a deleting account is nulled. Only the
 *     deleting accounts' own emails are touched — a third party's
 *     email in the same detail is theirs, not this deletion's.
 * Throws on failure — deletion fails closed, like every prep step
 * in the flow. Pre-sitting tolerance: if 0038's tables do not exist
 * yet (Supabase answered 42P01 / schema-cache miss), there is no
 * register to prep and the step is a no-op.
 */
export async function prepareDiscountCodesForAccountDeletion(
  userIds: string[],
  emails: string[],
): Promise<{ anonymized: number; voidedLive: number; eventsScrubbed: number }> {
  const idSet = new Set(userIds.filter(Boolean));
  const emailSet = new Set(emails.map((e) => e.trim().toLowerCase()).filter(Boolean));
  const zero = { anonymized: 0, voidedLive: 0, eventsScrubbed: 0 };
  if (!idSet.size) return zero;
  const now = new Date().toISOString();

  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      throw new Error("[discount-codes] SUPABASE_SERVICE_ROLE_KEY unset — deletion prep cannot proceed safely");
    }
    const admin = supabaseAdmin();
    const { data: rows, error: readErr } = await admin
      .from("discount_codes")
      .select("*")
      .in("bound_user_id", [...idSet]);
    if (readErr) {
      if (isMissingRegisterTable(readErr)) return zero;
      throw new Error(`[discount-codes] deletion prep read failed: ${readErr.message}`);
    }
    let anonymized = 0;
    let voidedLive = 0;
    const codeIds: string[] = [];
    for (const raw of (rows ?? []) as SbCodeRow[]) {
      const row = codeFromSb(raw);
      codeIds.push(row.id);
      if (row.state === "issued") {
        const r = await voidCode({ code: row, actor: "system:account-deletion", reason: "account_deletion" });
        if (!r.already) voidedLive++;
      }
      const { error: updErr } = await admin
        .from("discount_codes")
        .update({ bound_user_id: null, bound_email: null, updated_at: now })
        .eq("id", row.id);
      if (updErr) throw new Error(`[discount-codes] deletion anonymize failed for code ${row.id}: ${updErr.message}`);
      anonymized++;
    }
    // Scrub the deleting accounts' emails out of event details:
    // events on their own codes, plus held_binding events anywhere
    // whose buyer_email is one of theirs.
    const scrub = async (eventRows: { id: number | string; detail: Record<string, unknown> | null }[]) => {
      let n = 0;
      for (const ev of eventRows) {
        const detail = ev.detail;
        if (!detail || typeof detail !== "object") continue;
        const next = { ...detail };
        let changed = false;
        for (const key of ["bound_email", "buyer_email"] as const) {
          const v = next[key];
          if (typeof v === "string" && emailSet.has(v.trim().toLowerCase())) {
            next[key] = null;
            changed = true;
          }
        }
        if (!changed) continue;
        const { error } = await admin
          .from("discount_code_events")
          .update({ detail: next })
          .eq("id", ev.id);
        if (error) throw new Error(`[discount-codes] deletion event scrub failed for event ${ev.id}: ${error.message}`);
        n++;
      }
      return n;
    };
    let eventsScrubbed = 0;
    if (codeIds.length) {
      const { data: ownEvents, error: evErr } = await admin
        .from("discount_code_events")
        .select("id, detail")
        .in("code_id", codeIds);
      if (evErr) {
        if (!isMissingRegisterTable(evErr)) {
          throw new Error(`[discount-codes] deletion event read failed: ${evErr.message}`);
        }
      } else {
        eventsScrubbed += await scrub((ownEvents ?? []) as { id: number | string; detail: Record<string, unknown> | null }[]);
      }
    }
    if (emailSet.size) {
      const { data: heldEvents, error: heldErr } = await admin
        .from("discount_code_events")
        .select("id, detail")
        .eq("event", "held_binding");
      if (heldErr) {
        if (!isMissingRegisterTable(heldErr)) {
          throw new Error(`[discount-codes] deletion held-event read failed: ${heldErr.message}`);
        }
      } else {
        eventsScrubbed += await scrub((heldEvents ?? []) as { id: number | string; detail: Record<string, unknown> | null }[]);
      }
    }
    return { anonymized, voidedLive, eventsScrubbed };
  }

  const db = await loadRegister();
  let anonymized = 0;
  let voidedLive = 0;
  let eventsScrubbed = 0;
  const ownCodeIds = new Set<string>();
  for (const row of db.codes) {
    if (!row.boundUserId || !idSet.has(row.boundUserId)) continue;
    ownCodeIds.add(row.id);
    if (row.state === "issued") {
      const r = await voidCode({ code: row, actor: "system:account-deletion", reason: "account_deletion" });
      if (!r.already) voidedLive++;
    }
    row.boundUserId = null;
    row.boundEmail = null;
    row.updatedAt = now;
    anonymized++;
  }
  for (const ev of db.events) {
    if (!ev.detail || typeof ev.detail !== "object") continue;
    const isOwn = ownCodeIds.has(ev.codeId);
    const isHeld = ev.event === "held_binding";
    if (!isOwn && !isHeld) continue;
    let changed = false;
    for (const key of ["bound_email", "buyer_email"] as const) {
      const v = ev.detail[key];
      if (typeof v === "string" && emailSet.has(v.trim().toLowerCase())) {
        ev.detail[key] = null;
        changed = true;
      }
    }
    if (changed) eventsScrubbed++;
  }
  if (anonymized || voidedLive || eventsScrubbed) await persistRegister();
  return { anonymized, voidedLive, eventsScrubbed };
}

/* ------------------------------------------------------------------ */
/* Mint (design §1.3 — an ops act; no automatic mint anywhere)         */
/* ------------------------------------------------------------------ */

export interface MintResult {
  batchId: string | null;
  created: number;
  failed: number;
  failures: string[];
}

/**
 * Mint one batch of pooled codes at the proven shape. Per code:
 * generate → LS create (13-variant scope resolved from the
 * configured variant map) → LS read-back verified against the
 * proven shape → only then is the code inserted into the pool with
 * a `minted` event. A code whose creation or read-back fails is
 * NEVER inserted (the register only ever holds codes LS confirmed).
 * Requires the LS API key + store id; family pools mint only after
 * that family's live variant IDs exist (the seat's sequencing).
 */
export async function mintBatch(input: {
  mintedBy: string;
  count?: number;
  scope?: string;
}): Promise<MintResult> {
  const scope = input.scope ?? DISCOUNT_SCOPE;
  const count = input.count ?? POOL_BATCH_SIZE;
  const failures: string[] = [];
  if (!lsApiConfigured()) return { batchId: null, created: 0, failed: count, failures: ["LEMONSQUEEZY_API_KEY unset"] };
  const storeId = lsStoreId();
  if (!storeId) return { batchId: null, created: 0, failed: count, failures: ["NEXT_PUBLIC_LS_STORE_ID unset"] };
  const map = variantMap();
  const variantIds = PLUS10_SCOPE_SLUGS.map((slug) => map[slug]).filter((v): v is string => Boolean(v));
  if (variantIds.length !== PLUS10_SCOPE_SLUGS.length) {
    return {
      batchId: null,
      created: 0,
      failed: count,
      failures: [`variant map incomplete: ${variantIds.length}/${PLUS10_SCOPE_SLUGS.length} PLUS-scope ids resolvable`],
    };
  }

  const batchId = newId("dcb");
  const now = new Date().toISOString();
  let created = 0;

  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      return { batchId: null, created: 0, failed: count, failures: ["SUPABASE_SERVICE_ROLE_KEY unset"] };
    }
    const { error } = await supabaseAdmin().from("discount_code_batches").insert({
      id: batchId,
      scope,
      minted_by: input.mintedBy,
      minted_count: 0,
    });
    if (error) return { batchId: null, created: 0, failed: count, failures: [`batch insert failed: ${error.message}`] };
  } else {
    const db = await loadRegister();
    db.batches.push({ id: batchId, scope, mintedBy: input.mintedBy, mintedCount: 0, createdAt: now });
    await persistRegister();
  }

  for (let i = 0; i < count; i++) {
    const code = generateDiscountCode();
    const made = await createLsDiscount({
      storeId,
      code,
      name: `PLUS10 member code (${scope})`,
      variantIds,
    });
    if (!made) {
      failures.push(`create failed for ${code}`);
      continue;
    }
    const readBack = await getLsDiscount(made.id);
    const shapeOk =
      readBack !== null &&
      readBack.code === code &&
      readBack.amount === 10 &&
      readBack.amountType === "percent" &&
      readBack.duration === "once" &&
      readBack.isLimitedToProducts &&
      readBack.isLimitedRedemptions &&
      readBack.maxRedemptions === 1;
    if (!shapeOk) {
      failures.push(`read-back mismatch for ${code} (ls ${made.id})`);
      continue;
    }
    try {
      if (supabaseConfigured()) {
        const { data, error } = await supabaseAdmin()
          .from("discount_codes")
          .insert({
            batch_id: batchId,
            scope,
            code,
            ls_discount_id: made.id,
            state: "pooled",
          })
          .select("*")
          .single();
        if (error) throw new Error(error.message);
        await appendEvent({ codeId: (data as SbCodeRow).id, event: "minted", actor: `ops:${input.mintedBy}` });
      } else {
        const db = await loadRegister();
        if (db.codes.some((c) => c.code === code || c.lsDiscountId === made.id)) {
          failures.push(`collision for ${code} — discarded, not stored twice`);
          continue;
        }
        const row: DiscountCodeRow = {
          id: newId("dc"),
          batchId,
          scope,
          code,
          lsDiscountId: made.id,
          state: "pooled",
          boundUserId: null,
          boundEmail: null,
          context: null,
          issuedAt: null,
          redeemedAt: null,
          redeemedOrderId: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        db.codes.push(row);
        await appendEvent({ codeId: row.id, event: "minted", actor: `ops:${input.mintedBy}`, db });
        await persistRegister();
      }
      created++;
    } catch (e) {
      failures.push(`register insert failed for ${code}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  // The batch row carries the count actually minted into the pool.
  if (supabaseConfigured()) {
    await supabaseAdmin().from("discount_code_batches").update({ minted_count: created }).eq("id", batchId);
  } else {
    const db = await loadRegister();
    const batch = db.batches.find((b) => b.id === batchId);
    if (batch) batch.mintedCount = created;
    await persistRegister();
  }
  return { batchId, created, failed: count - created, failures };
}

/**
 * DEV FACE ONLY: seed pooled rows whose ls_discount_id values are
 * named dev fixtures (`dev-fixture-<n>`) — the register-side stand-in
 * the build's harness proves issuance/rotation against, in place of
 * LS-minted codes (family pools wait for live variant IDs). Refuses
 * outright in Supabase mode: fixture rows may never enter the
 * production register.
 */
export async function seedPooledFixtures(input: {
  count: number;
  mintedBy: string;
  scope?: string;
}): Promise<{ batchId: string; codes: DiscountCodeRow[] }> {
  if (supabaseConfigured()) {
    throw new Error("seedPooledFixtures is dev-face only — refusing in Supabase mode");
  }
  const scope = input.scope ?? DISCOUNT_SCOPE;
  const db = await loadRegister();
  const batch: DiscountCodeBatchRow = {
    id: newId("dcb"),
    scope,
    mintedBy: `${input.mintedBy} (dev fixtures)`,
    mintedCount: input.count,
    createdAt: new Date().toISOString(),
  };
  db.batches.push(batch);
  const rows: DiscountCodeRow[] = [];
  const fixtureBase = db.codes.filter((c) => c.lsDiscountId.startsWith("dev-fixture-")).length;
  for (let i = 0; i < input.count; i++) {
    const row: DiscountCodeRow = {
      id: newId("dc"),
      batchId: batch.id,
      scope,
      code: generateDiscountCode(),
      lsDiscountId: `dev-fixture-${fixtureBase + i + 1}`,
      state: "pooled",
      boundUserId: null,
      boundEmail: null,
      context: null,
      issuedAt: null,
      redeemedAt: null,
      redeemedOrderId: null,
      createdAt: new Date(Date.now() + i).toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.codes.push(row);
    rows.push(row);
    await appendEvent({ codeId: row.id, event: "minted", actor: `ops:${input.mintedBy}`, detail: { fixture: true }, db });
  }
  await persistRegister();
  return { batchId: batch.id, codes: rows };
}
