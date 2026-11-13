/**
 * Refund classification — the F-5 record (D-5 Funnel Dry-Run App-Side
 * Leg Census, Oct 27, 2026, leg 9 / item F-5; seat-ruled DELEGATED at
 * the seat Oct 27, 2026: "the D-4 exclusion is uncomputable without
 * it — the cure fires").
 *
 * THE PROBLEM THIS CLOSES. Money's refund definitions keep two lines
 * apart: ordinary refunds (definition 3a — they feed the D-5
 * falsification read, Site Statistics §12-P3/P4) and D-4 removal
 * refunds (definition 3b — a product the Desk retired and removed;
 * the D-4 clause of record, passed Oct 26, 2026: removal refunds post
 * on their own Books line and are EXCLUDED from the guardrail's
 * product-failure read). Before this module, NO estate data path
 * carried the distinction — the two lines were kept apart only by a
 * human pass in the Books, so the P4 guardrail (All-Access refund
 * rate >10% in any rolling 90 days, ordinary refunds only) could not
 * be computed from estate data alone.
 *
 * THE RECORD. An append-only classification log (migration 0053's
 * public.refund_classifications; dev face in
 * lib/refund-class.server.ts), one event per refund act, keyed by
 * order id, carrying the class + the act's provenance (actor ·
 * act_ref — the LS refund reference / Finance Ledger line — · time).
 * Events are never updated or deleted; a correction is a LATER event
 * for the same order, and the order's effective class is its latest
 * event's class (the discount register's reconciliation-event
 * posture, Discount Code Integrity design §5.3). A refunded order
 * with NO event — or whose latest event says so — is UNCLASSIFIED:
 * it prints as its own line on every panel and is NEVER silently
 * folded into the ordinary rate.
 *
 * WRITTEN BY THE ACT, NOT RECONCILED AFTER (Money's sharpening,
 * Oct 27, 2026 — the guardrail's computer binds this build): if any
 * refund act could occur without a class being written, the
 * guardrail would be uncomputable again. So the write sits INSIDE
 * the estate's refund-recording flow: every refund the estate
 * records through revokeForOrder (lib/store.server.ts — the single
 * dispatcher both webhook refund events, order_refunded and
 * subscription_payment_refunded, run through) captures a
 * classification event in the same call, UNCLASSIFIED by default
 * (the act's class is not carried by the webhook payload), never
 * skipped; the human hold-closure refund act
 * (closeDiscountBindingHold) captures inside its own flow the same
 * way, carrying the operator's class when the act states one.
 * Eric's classification — ordinary vs d4_removal, recorded with his
 * act's provenance (the LS refund reference / the Finance Ledger
 * line, Refund Ops Runbook step 4) — then lands as a later event
 * and supersedes the capture. A capture never overwrites a standing
 * human classification. The paths that can still bypass the write
 * are enumerated as residual findings in the build record (manual
 * Supabase acts have no code path to sit inside) — and even there
 * the failure is visible, never silent: the unit reads UNCLASSIFIED
 * and the panel flags itself provisional.
 *
 * THE READ INTERFACE (Money's terms, exact): the D-5 guardrail —
 * All-Access refund rate >10%, rolling 90 days, D-4 excluded —
 * computes its numerator ONLY from this record's classes. A refund
 * counts as ordinary iff this record's effective class for its
 * order is "ordinary"; "d4_removal" is excluded by class; every
 * other refunded unit is unclassified and prints as its own line.
 * Money's watch reads computeRefundPanel (below) over the orders
 * spine + this log (listRefundClassifications) — no other source.
 *
 * Pure module (no imports) so the unit battery compiles it
 * standalone, mirroring lib/bundle-refunds.ts.
 */

export type RefundClass = "ordinary" | "d4_removal" | "unclassified";

export const REFUND_CLASSES: readonly RefundClass[] = [
  "ordinary",
  "d4_removal",
  "unclassified",
];

export function isRefundClass(value: unknown): value is RefundClass {
  return (
    value === "ordinary" || value === "d4_removal" || value === "unclassified"
  );
}

/** One append-only classification event (migration 0053's row shape,
 *  camelCased at the server seam). `id` is the store's identity for
 *  the row (bigint identity in Postgres, `rce_…` on the dev face);
 *  ordering is (createdAt, log position) — see effectiveClassifications. */
export interface RefundClassificationEvent {
  id: string;
  orderId: string;
  refundClass: RefundClass;
  /** Who recorded the classification — 'ops:<name>' by discipline. */
  actor: string;
  /** The human act's reference: the LS refund id and/or the Finance
   *  Ledger line the act was logged on (Refund Ops Runbook step 4). */
  actRef: string | null;
  note: string | null;
  createdAt: string; // ISO
}

/** The order facts the panel computation reads — the estate's
 *  OrderRecord reduced to the fields P3/P4 touch (lib/types.ts). */
export interface RefundOrderFact {
  id: string; // processor order id
  productSlug: string | null;
  amountCents: number;
  status: string; // orders.status verbatim
  createdAt: string; // ISO — the purchase timestamp (the cohort key)
}

export interface EffectiveClassification {
  orderId: string;
  refundClass: RefundClass;
  /** How many events the order carries — printed, never hidden, so a
   *  corrected (multi-event) order is visible on the panel's face. */
  eventCount: number;
  lastEventId: string;
  lastActor: string;
  lastActRef: string | null;
  lastCreatedAt: string;
}

/**
 * Resolve every order's effective class from the append-only log.
 * The effective class is the LATEST event's class; "latest" is by
 * createdAt, with log position (the input array's order, which both
 * store faces return in append order) breaking exact-timestamp ties.
 * Orders absent from the returned map have no event at all — callers
 * must treat them as "unclassified" (see classifyRefundedOrders).
 */
export function effectiveClassifications(
  events: readonly RefundClassificationEvent[],
): Map<string, EffectiveClassification> {
  const byOrder = new Map<string, EffectiveClassification>();
  events.forEach((event) => {
    const prior = byOrder.get(event.orderId);
    if (prior && prior.lastCreatedAt > event.createdAt) return; // out-of-order guard
    byOrder.set(event.orderId, {
      orderId: event.orderId,
      refundClass: event.refundClass,
      eventCount: (prior?.eventCount ?? 0) + 1,
      lastEventId: event.id,
      lastActor: event.actor,
      lastActRef: event.actRef,
      lastCreatedAt: event.createdAt,
    });
  });
  return byOrder;
}

/** Statuses that count as a sold unit for the panel's denominators:
 *  the order completed and the money relationship is live or was
 *  refunded. `disputed` is a chargeback — a separate §4 leg, not a
 *  refund act — and held_* rows never completed; both are excluded
 *  and NAMED on the panel (see excludedStatuses in the output). */
export const UNIT_STATUSES: readonly string[] = ["paid", "refunded"];

export interface RefundPanelProductRow {
  productSlug: string;
  /** Sold units of the product inside the window (UNIT_STATUSES). */
  units: number;
  /** Refunded units by effective class — the three lines, always
   *  printed separately, never netted. */
  ordinaryRefunds: number;
  d4RemovalRefunds: number;
  unclassifiedRefunds: number;
  /** Refunded units whose order carries >1 classification event
   *  (a webhook capture + the human classification, or a correction
   *  — visible on the panel, per the log's discipline). */
  multiEventRefunds: number;
  /** Money 3a rate: ordinary refunds ÷ units. Null when units = 0. */
  ordinaryRate: number | null;
}

export interface RefundPanel {
  asOf: string;
  windowDays: number;
  windowStart: string;
  allAccessSlug: string;
  products: RefundPanelProductRow[];
  totals: Omit<RefundPanelProductRow, "productSlug">;
  /** The P4 standing guardrail, computed on the All-Access row:
   *  ordinary AA refund rate > 10% in the window → immediate review
   *  (Site Statistics §12-P4, from P3's AA row). */
  guardrail: {
    productSlug: string;
    threshold: 0.1;
    rate: number | null;
    /** True only when the rate is computable AND above threshold. */
    breach: boolean;
    /** True while any AA refund stands unclassified: the printed
     *  rate excludes those refunds from the numerator, so it is a
     *  floor — the panel must say so rather than read as settled. */
    provisional: boolean;
  };
  /** Classification events pointing at orders that are NOT refunded
   *  units in this window (not-yet-refunded, out-of-window, unknown
   *  id) — a reconciliation line, printed so a stray or early
   *  classification is visible instead of silently dropped. */
  strayClassificationEvents: number;
  /** Order statuses seen in the window that are neither units nor
   *  refunded (disputed · held_* · …), counted by status — named on
   *  the panel so the denominator's exclusions are explicit. */
  excludedStatuses: Record<string, number>;
  /** The denominator treatment, stated in words on every panel. */
  denominatorNote: string;
  /** The panel as printed lines — one rendering of record, so the
   *  dry run, the statistics surface, and any filing print the same
   *  words from the same figures. */
  lines: string[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

function pct(rate: number | null): string {
  return rate === null ? "n/a" : `${(rate * 100).toFixed(2)}%`;
}

/**
 * Compute the §12-P3/P4 refund panel over a rolling window.
 *
 * WINDOW + COHORT. The window is [asOf − windowDays, asOf] on the
 * ORDER's createdAt — the purchase cohort. Estate order data carries
 * no refund timestamp (the status flip is not dated), so refunds are
 * attributed to their order's cohort; the classification event's own
 * createdAt is the act's time of record for provenance, not the
 * windowing key. Stated here so no reader mistakes the basis.
 *
 * DENOMINATOR TREATMENT (printed on every panel): a product's rate
 * divides its ORDINARY refunds by ALL its units in the window —
 * including units whose refunds are d4_removal or unclassified.
 * D-4 removal refunds are excluded from the numerator BY RULE
 * (Money 3b); unclassified refunds are excluded from the numerator
 * because they are not known to be ordinary — and printed as their
 * own line, so while any stand unclassified the rate is a floor.
 */
export function computeRefundPanel(input: {
  orders: readonly RefundOrderFact[];
  events: readonly RefundClassificationEvent[];
  asOf: string;
  windowDays?: number;
  allAccessSlug?: string;
}): RefundPanel {
  const windowDays = input.windowDays ?? 90;
  const allAccessSlug = input.allAccessSlug ?? "all-access";
  const asOfMs = Date.parse(input.asOf);
  const startMs = asOfMs - windowDays * DAY_MS;
  const inWindow = (iso: string) => {
    const t = Date.parse(iso);
    return Number.isFinite(t) && t >= startMs && t <= asOfMs;
  };

  const effective = effectiveClassifications(input.events);
  const refundedIds = new Set<string>();

  const byProduct = new Map<string, RefundPanelProductRow>();
  const excludedStatuses: Record<string, number> = {};
  const rowFor = (slug: string): RefundPanelProductRow => {
    let row = byProduct.get(slug);
    if (!row) {
      row = {
        productSlug: slug,
        units: 0,
        ordinaryRefunds: 0,
        d4RemovalRefunds: 0,
        unclassifiedRefunds: 0,
        multiEventRefunds: 0,
        ordinaryRate: null,
      };
      byProduct.set(slug, row);
    }
    return row;
  };

  for (const order of input.orders) {
    if (!inWindow(order.createdAt)) continue;
    if (!UNIT_STATUSES.includes(order.status)) {
      excludedStatuses[order.status] =
        (excludedStatuses[order.status] ?? 0) + 1;
      continue;
    }
    const row = rowFor(order.productSlug ?? "(unmapped)");
    row.units += 1;
    if (order.status !== "refunded") continue;
    refundedIds.add(order.id);
    const eff = effective.get(order.id);
    const cls: RefundClass = eff?.refundClass ?? "unclassified";
    if (cls === "ordinary") row.ordinaryRefunds += 1;
    else if (cls === "d4_removal") row.d4RemovalRefunds += 1;
    else row.unclassifiedRefunds += 1;
    if ((eff?.eventCount ?? 0) > 1) row.multiEventRefunds += 1;
  }

  const products = [...byProduct.values()].sort((a, b) =>
    a.productSlug.localeCompare(b.productSlug),
  );
  for (const row of products) {
    row.ordinaryRate = row.units > 0 ? row.ordinaryRefunds / row.units : null;
  }

  const totals: RefundPanel["totals"] = {
    units: 0,
    ordinaryRefunds: 0,
    d4RemovalRefunds: 0,
    unclassifiedRefunds: 0,
    multiEventRefunds: 0,
    ordinaryRate: null,
  };
  for (const row of products) {
    totals.units += row.units;
    totals.ordinaryRefunds += row.ordinaryRefunds;
    totals.d4RemovalRefunds += row.d4RemovalRefunds;
    totals.unclassifiedRefunds += row.unclassifiedRefunds;
    totals.multiEventRefunds += row.multiEventRefunds;
  }
  totals.ordinaryRate =
    totals.units > 0 ? totals.ordinaryRefunds / totals.units : null;

  const aaRow = byProduct.get(allAccessSlug);
  const guardrail: RefundPanel["guardrail"] = {
    productSlug: allAccessSlug,
    threshold: 0.1,
    rate: aaRow?.ordinaryRate ?? null,
    breach:
      aaRow?.ordinaryRate !== null &&
      aaRow?.ordinaryRate !== undefined &&
      aaRow.ordinaryRate > 0.1,
    provisional: (aaRow?.unclassifiedRefunds ?? 0) > 0,
  };

  const strayClassificationEvents = input.events.filter(
    (e) => !refundedIds.has(e.orderId),
  ).length;

  const denominatorNote =
    "Denominator: all sold units of the product in the window, including " +
    "units whose refunds are classified d4_removal or unclassified. " +
    "d4_removal refunds are excluded from every numerator by rule " +
    "(Money definition 3b). Unclassified refunds are excluded from every " +
    "numerator because they are not known to be ordinary — while any " +
    "stand, each printed rate is a floor, not the full refund incidence.";

  const lines: string[] = [
    `Refund panel — rolling ${windowDays} days to ${input.asOf} (purchase-cohort window on the order date).`,
    denominatorNote,
  ];
  for (const row of products) {
    lines.push(
      `${row.productSlug}: units ${row.units} · ordinary refunds ` +
        `${row.ordinaryRefunds} (rate ${pct(row.ordinaryRate)}) · ` +
        `D-4 removal refunds ${row.d4RemovalRefunds} (excluded by rule) · ` +
        `unclassified refunds ${row.unclassifiedRefunds} (own line — never counted as ordinary)` +
        (row.multiEventRefunds > 0
          ? ` · ${row.multiEventRefunds} refund(s) carry >1 classification event (capture + classification, or a correction — each is in the log)`
          : ""),
    );
  }
  lines.push(
    `GUARDRAIL (${allAccessSlug}, P4): ordinary refund rate ${pct(guardrail.rate)} ` +
      `vs 10% threshold → ${guardrail.breach ? "BREACH — immediate review" : "no breach"}` +
      (guardrail.provisional
        ? " · PROVISIONAL — unclassified All-Access refunds stand; the rate is a floor until each is classified."
        : ""),
  );
  if (totals.unclassifiedRefunds > 0) {
    lines.push(
      `Unclassified refunds (all products): ${totals.unclassifiedRefunds} — printed as their own line; ` +
        "classify each at the refund act's record (lib/refund-class.server.ts) — never silently as ordinary.",
    );
  }
  if (strayClassificationEvents > 0) {
    lines.push(
      `Reconciliation: ${strayClassificationEvents} classification event(s) point at orders that are not refunded units in this window — visible here, counted nowhere.`,
    );
  }
  const excluded = Object.entries(excludedStatuses);
  if (excluded.length > 0) {
    lines.push(
      `Excluded from unit denominators by status: ${excluded
        .map(([s, n]) => `${s} ×${n}`)
        .join(" · ")} (disputes are a separate leg; held rows never completed).`,
    );
  }

  return {
    asOf: input.asOf,
    windowDays,
    windowStart: new Date(startMs).toISOString(),
    allAccessSlug,
    products,
    totals,
    guardrail,
    strayClassificationEvents,
    excludedStatuses,
    denominatorNote,
    lines,
  };
}
