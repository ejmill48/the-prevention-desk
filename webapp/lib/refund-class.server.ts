import { promises as fs } from "fs";
import path from "path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { newId } from "./store";
import {
  isRefundClass,
  type RefundClass,
  type RefundClassificationEvent,
} from "./refund-class";

/**
 * SERVER-ONLY — the F-5 refund-classification record (leg census
 * F-5, Oct 27, 2026; seat-ruled DELEGATED Oct 27, 2026). The pure
 * shapes + the panel computation live in lib/refund-class.ts; this
 * module is the persistence seam only.
 *
 * APPEND-ONLY, BY CONSTRUCTION. This module exports exactly four
 * operations — record (the human classification act), capture (the
 * inseparable write inside the refund-recording flow), list (read
 * the log), and snapshot (list + counts). There is NO update and
 * NO delete operation, here or in any caller: a classification is
 * never edited or removed; a correction is a later event for the
 * same order, and the effective class is the latest event's
 * (lib/refund-class.ts: effectiveClassifications). Migration 0053's
 * table carries the same posture (RLS on, no policies, service role
 * only — the discount_code_events discipline).
 *
 * THE WRITE POINTS — INSIDE THE ACT'S OWN FLOW (Money's
 * sharpening, Oct 27, 2026: the record is written BY the refund act
 * itself, not reconciled after). Two writers, one log:
 *   1. captureRefundClassification — called from INSIDE the
 *      estate's refund-recording flow: revokeForOrder's dispatcher
 *      (every webhook-recorded refund — order_refunded and
 *      subscription_payment_refunded both run through it) and
 *      closeDiscountBindingHold's refund closure (the human
 *      in-estate refund act). The capture classifies at capture:
 *      the class the act carries, or UNCLASSIFIED when it carries
 *      none (the webhook payload carries no class). Never skipped:
 *      if the flow records a refund, the log gains its event in the
 *      same call (fail-soft — a capture failure is logged and the
 *      refund stands; the unit still reads unclassified at
 *      computation, so the failure is visible, never silent).
 *   2. recordRefundClassification — Eric's classification act
 *      (refunds are his alone: Refund Ops Runbook, approval gate
 *      Oct 18, 2026): the human determination ordinary vs
 *      d4_removal, with his act's provenance (the LS refund
 *      reference / Finance Ledger line). In production it runs
 *      ops-side with the service role; on rigs, through the dev
 *      twin (app/api/dev/refund-class, behind the dev-routes
 *      fence). It lands as a later event and supersedes the capture.
 * A capture NEVER overwrites a standing human classification
 * (captureRefundClassification's rule, below). The paths that can
 * still bypass any write — manual Supabase acts, which have no code
 * path to sit inside — are enumerated as residual findings in the
 * build record; their units read UNCLASSIFIED on the panel.
 *
 * Persistence mirrors the estate's dual-mode pattern: with Supabase
 * configured, migration 0053's table through the service role;
 * without it, a dev JSON store (refund-classifications.json beside
 * the devdb — the discount register / observability convention).
 */

export interface RecordRefundClassificationInput {
  orderId: string;
  refundClass: RefundClass;
  /** Who recorded the classification — must carry the 'ops:' prefix
   *  (the act's provenance is the point of the record). */
  actor: string;
  /** The human act's reference: LS refund id and/or the Finance
   *  Ledger line (Refund Ops Runbook step 4's same-day log). */
  actRef?: string | null;
  note?: string | null;
}

export class RefundClassError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "RefundClassError";
    this.code = code;
  }
}

function assertRecordable(input: RecordRefundClassificationInput): void {
  if (!input.orderId || typeof input.orderId !== "string") {
    throw new RefundClassError("bad_order", "orderId is required");
  }
  if (!isRefundClass(input.refundClass)) {
    throw new RefundClassError(
      "bad_class",
      `class must be one of ordinary | d4_removal | unclassified`,
    );
  }
  if (!input.actor || !input.actor.startsWith("ops:")) {
    throw new RefundClassError(
      "bad_actor",
      "actor must carry the 'ops:' prefix (e.g. 'ops:eric') — the act's provenance is the record",
    );
  }
}

/* ------------------------------------------------------------------ */
/* Dev JSON store (refund-classifications.json beside the devdb)       */
/* ------------------------------------------------------------------ */

interface RefundClassDbShape {
  events: RefundClassificationEvent[];
}

function devStorePath(): string {
  return path.join(
    process.env.PD_DEVDB_DIR ?? process.cwd(),
    "refund-classifications.json",
  );
}

async function loadDevStore(): Promise<RefundClassDbShape> {
  try {
    const raw = await fs.readFile(devStorePath(), "utf8");
    const parsed = JSON.parse(raw) as Partial<RefundClassDbShape>;
    return { events: Array.isArray(parsed.events) ? parsed.events : [] };
  } catch {
    return { events: [] };
  }
}

async function saveDevStore(db: RefundClassDbShape): Promise<void> {
  await fs.writeFile(devStorePath(), JSON.stringify(db, null, 2), "utf8");
}

/* ------------------------------------------------------------------ */
/* Supabase face (migration 0053's refund_classifications)             */
/* ------------------------------------------------------------------ */

interface SbRefundClassRow {
  id: number | string;
  order_id: string;
  class: string;
  actor: string;
  act_ref: string | null;
  note: string | null;
  created_at: string;
}

function eventFromSb(row: SbRefundClassRow): RefundClassificationEvent {
  return {
    id: String(row.id),
    orderId: row.order_id,
    refundClass: row.class as RefundClass,
    actor: row.actor,
    actRef: row.act_ref,
    note: row.note,
    createdAt: row.created_at,
  };
}

/* ------------------------------------------------------------------ */
/* The four operations — record · capture · list · snapshot.           */
/* Nothing else exists: no update, no delete, anywhere in the build.   */
/* ------------------------------------------------------------------ */

/** The one append both writers share. Insert-only on both faces;
 *  there is deliberately no companion update/delete in this module. */
async function appendEvent(input: {
  orderId: string;
  refundClass: RefundClass;
  actor: string;
  actRef: string | null;
  note: string | null;
}): Promise<RefundClassificationEvent> {
  const createdAt = new Date().toISOString();
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) {
      throw new RefundClassError(
        "no_service_key",
        "refund classification not recorded — service key unset",
      );
    }
    const { data, error } = await supabaseAdmin()
      .from("refund_classifications")
      .insert({
        order_id: input.orderId,
        class: input.refundClass,
        actor: input.actor,
        act_ref: input.actRef,
        note: input.note,
      })
      .select("*")
      .single();
    if (error) {
      throw new RefundClassError(
        "insert_failed",
        `refund classification insert failed: ${error.message}`,
      );
    }
    return eventFromSb(data as SbRefundClassRow);
  }
  const db = await loadDevStore();
  const event: RefundClassificationEvent = {
    id: newId("rce"),
    orderId: input.orderId,
    refundClass: input.refundClass,
    actor: input.actor,
    actRef: input.actRef,
    note: input.note,
    createdAt,
  };
  db.events.push(event);
  await saveDevStore(db);
  return event;
}

/**
 * Eric's classification act: append ONE event carrying the human
 * determination (ordinary | d4_removal — or, deliberately,
 * unclassified) with the act's provenance. This is the ONLY writer
 * whose actor must carry the 'ops:' prefix; it always appends (a
 * human re-determination is itself an act of record — the effective
 * class is the latest event's).
 */
export async function recordRefundClassification(
  input: RecordRefundClassificationInput,
): Promise<RefundClassificationEvent> {
  assertRecordable(input);
  return appendEvent({
    orderId: input.orderId,
    refundClass: input.refundClass,
    actor: input.actor,
    actRef: input.actRef ?? null,
    note: input.note ?? null,
  });
}

export interface CaptureRefundClassificationInput {
  orderId: string;
  /** The class the act carries — "unclassified" when it carries
   *  none (every webhook capture). */
  refundClass: RefundClass;
  /** 'webhook' for the revoke-flow capture; the closure operator's
   *  'ops:<name>' for the hold-closure capture. */
  actor: string;
  actRef?: string | null;
  note?: string | null;
}

/**
 * The inseparable capture, called from inside the refund-recording
 * flow (revokeForOrder · closeDiscountBindingHold). Append rule —
 * the log gains an event ONLY when the capture has something to
 * guarantee or to say:
 *   · no event exists for the order → append (the guarantee: every
 *     recorded refund carries a class row from its own act).
 *   · events exist, the effective class is "unclassified", every
 *     standing event is a system capture (actor 'webhook'), and
 *     this capture carries a real class → append (the act's class
 *     supersedes its own capture — the hold-closure case where the
 *     webhook door landed first).
 *   · otherwise → append nothing: a redelivered webhook re-capture
 *     is a no-op, and a standing HUMAN classification is never
 *     overwritten by a capture.
 * Returns the appended event, or null when nothing was appended.
 * Throws on a malformed input or a store failure — CALLERS inside
 * the money chain wrap it fail-soft (the refund must stand even if
 * the classification write fails; the unit then reads unclassified
 * at computation and the gap stays visible).
 */
export async function captureRefundClassification(
  input: CaptureRefundClassificationInput,
): Promise<RefundClassificationEvent | null> {
  if (!input.orderId || typeof input.orderId !== "string") {
    throw new RefundClassError("bad_order", "orderId is required");
  }
  if (!isRefundClass(input.refundClass)) {
    throw new RefundClassError(
      "bad_class",
      `class must be one of ordinary | d4_removal | unclassified`,
    );
  }
  if (!input.actor) {
    throw new RefundClassError("bad_actor", "actor is required");
  }
  const existing = (await listRefundClassifications()).filter(
    (e) => e.orderId === input.orderId,
  );
  if (existing.length > 0) {
    const last = existing[existing.length - 1];
    const standingAreCaptures = existing.every((e) => e.actor === "webhook");
    const canSupersedeCapture =
      last.refundClass === "unclassified" &&
      standingAreCaptures &&
      input.refundClass !== "unclassified" &&
      input.actor !== "webhook";
    if (!canSupersedeCapture) return null;
  }
  return appendEvent({
    orderId: input.orderId,
    refundClass: input.refundClass,
    actor: input.actor,
    actRef: input.actRef ?? null,
    note: input.note ?? null,
  });
}

/** The whole log, in append order ((created_at, id) on the Supabase
 *  face; file order — which is append order — on the dev face). */
export async function listRefundClassifications(): Promise<
  RefundClassificationEvent[]
> {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return [];
    const { data, error } = await supabaseAdmin()
      .from("refund_classifications")
      .select("*")
      .order("created_at", { ascending: true })
      .order("id", { ascending: true });
    if (error) {
      console.error(
        `[refund-class] classification read failed: ${error.message}`,
      );
      return [];
    }
    return (data ?? []).map((row) => eventFromSb(row as SbRefundClassRow));
  }
  const db = await loadDevStore();
  return db.events;
}

/** Snapshot for ops reads: the log + per-class event counts. */
export async function refundClassificationSnapshot(): Promise<{
  events: RefundClassificationEvent[];
  counts: Record<RefundClass, number>;
}> {
  const events = await listRefundClassifications();
  const counts: Record<RefundClass, number> = {
    ordinary: 0,
    d4_removal: 0,
    unclassified: 0,
  };
  for (const event of events) counts[event.refundClass] += 1;
  return { events, counts };
}
