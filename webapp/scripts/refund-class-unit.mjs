#!/usr/bin/env node
/**
 * Refund-class unit battery — lib/refund-class.ts (the F-5 record:
 * Money 3a ordinary vs 3b D-4-removal separation for the §12-P3/P4
 * panel; D-5 Leg Census item F-5, Oct 27, 2026).
 *
 * Compiles the pure module standalone (mirroring
 * bundle-refunds-unit.mjs) and proves:
 *  1. A mixed fixture set prints the THREE lines distinctly
 *     (ordinary · d4_removal · unclassified), and the guardrail's
 *     numerator excludes BOTH the d4_removal and the unclassified
 *     refunds — only ordinary counts.
 *  2. The breach case: >10% ordinary AA refunds → breach; the
 *     D-4-heavy case: many refunds, all d4_removal → rate 0, no
 *     breach (the exclusion is the guardrail's whole point).
 *  3. A refunded order with NO classification event lands on the
 *     unclassified line — never as ordinary — and the guardrail
 *     reads PROVISIONAL (a floor) while any AA refund stands
 *     unclassified; an explicit 'unclassified' event behaves the
 *     same as no event.
 *  4. Corrections: a later event supersedes (effective class =
 *     latest), the multi-event order is counted visibly, and
 *     equal timestamps resolve by log position.
 *  5. Window + denominator discipline: the window is the order's
 *     purchase cohort (rolling 90d); out-of-window orders vanish
 *     and their events surface as stray (reconciliation line);
 *     disputed orders are excluded from units and NAMED; the
 *     denominator includes units whose refunds are d4/unclassified.
 *
 * No server, no network. Exit 1 on any failure.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

let passed = 0;
let failed = 0;
const failures = [];
function check(cond, label, detail = "") {
  if (cond) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    failures.push(label);
    console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

console.log("== Refund class unit: compiling lib/refund-class.ts standalone ==");
const outDir = mkdtempSync(path.join(tmpdir(), "pd-refund-class-"));
execFileSync(
  path.join(WEBAPP, "node_modules", ".bin", "tsc"),
  [
    path.join(WEBAPP, "lib", "refund-class.ts"),
    "--outDir", outDir,
    "--module", "commonjs",
    "--target", "es2022",
    "--skipLibCheck",
  ],
  { stdio: "pipe" },
);
const require = createRequire(import.meta.url);
const rc = require(path.join(outDir, "refund-class.js"));
check(typeof rc.computeRefundPanel === "function", "module compiles + exports computeRefundPanel");

const AS_OF = "2026-10-27T00:00:00.000Z";
const IN = "2026-10-20T00:00:00.000Z"; // in the 90d window
const IN2 = "2026-09-15T00:00:00.000Z"; // also in window
let seq = 0;
const order = (id, productSlug, status, createdAt = IN) => ({
  id, productSlug, status, amountCents: 49900, createdAt,
});
const event = (orderId, refundClass, createdAt = IN) => ({
  id: `rce_${++seq}`,
  orderId,
  refundClass,
  actor: "ops:eric",
  actRef: "ls:refund-fixture",
  note: null,
  createdAt,
});
const units = (prefix, slug, n, status = "paid") =>
  Array.from({ length: n }, (_, i) => order(`${prefix}${i}`, slug, status));

/* ---- 1. Mixed AA set: the three lines distinct, numerator clean -- */
console.log("== Mixed All-Access set ==");
{
  const orders = [
    ...units("AA-P", "all-access", 17),
    order("AA-R1", "all-access", "refunded"),
    order("AA-R2", "all-access", "refunded"),
    order("AA-R3", "all-access", "refunded"),
  ];
  const events = [event("AA-R1", "ordinary"), event("AA-R2", "d4_removal")];
  const panel = rc.computeRefundPanel({ orders, events, asOf: AS_OF });
  const aa = panel.products.find((p) => p.productSlug === "all-access");
  check(aa.units === 20, "units = 20 (17 paid + 3 refunded — refunded units stay in the denominator)", `got ${aa.units}`);
  check(aa.ordinaryRefunds === 1, "ordinary refunds = 1");
  check(aa.d4RemovalRefunds === 1, "d4_removal refunds = 1 (own line)");
  check(aa.unclassifiedRefunds === 1, "unclassified refunds = 1 (the no-event refund — own line, NOT ordinary)");
  check(Math.abs(aa.ordinaryRate - 0.05) < 1e-9, "ordinary rate = 1/20 = 5% (d4 + unclassified excluded from numerator)", `got ${aa.ordinaryRate}`);
  check(panel.guardrail.breach === false, "guardrail: no breach at 5%");
  check(panel.guardrail.provisional === true, "guardrail: PROVISIONAL while an AA refund stands unclassified");
  const aaLine = panel.lines.find((l) => l.startsWith("all-access:"));
  check(aaLine && aaLine.includes("D-4 removal refunds 1") && aaLine.includes("unclassified refunds 1"), "printed AA line carries all three counts distinctly");
  check(panel.lines.some((l) => l.startsWith("Unclassified refunds (all products): 1")), "printed unclassified summary line exists");
  check(panel.denominatorNote.includes("floor"), "denominator note states the floor treatment expressly");
}

/* ---- 2. Breach + D-4-heavy -------------------------------------- */
console.log("== Breach case / D-4-heavy case ==");
{
  const breachOrders = [
    ...units("B-P", "all-access", 8),
    order("B-R1", "all-access", "refunded"),
    order("B-R2", "all-access", "refunded"),
  ];
  const breachEvents = [event("B-R1", "ordinary"), event("B-R2", "ordinary")];
  const breach = rc.computeRefundPanel({ orders: breachOrders, events: breachEvents, asOf: AS_OF });
  check(breach.guardrail.breach === true, "2 ordinary / 10 units = 20% > 10% → BREACH");
  check(breach.guardrail.provisional === false, "no unclassified → not provisional");

  const d4Orders = [
    ...units("D-P", "all-access", 5),
    ...Array.from({ length: 5 }, (_, i) => order(`D-R${i}`, "all-access", "refunded")),
  ];
  const d4Events = d4Orders.filter((o) => o.status === "refunded").map((o) => event(o.id, "d4_removal"));
  const d4 = rc.computeRefundPanel({ orders: d4Orders, events: d4Events, asOf: AS_OF });
  const aa = d4.products.find((p) => p.productSlug === "all-access");
  check(aa.d4RemovalRefunds === 5 && aa.ordinaryRefunds === 0, "D-4-heavy: 5 refunds, all d4_removal");
  check(aa.ordinaryRate === 0 && d4.guardrail.breach === false, "D-4-heavy: ordinary rate 0% — a retirement wave is NOT a product failure");
}

/* ---- 3. Explicit unclassified event == no event ------------------ */
console.log("== Unclassified semantics ==");
{
  const orders = [...units("U-P", "fi1-guide", 3), order("U-R1", "fi1-guide", "refunded")];
  const explicit = rc.computeRefundPanel({ orders, events: [event("U-R1", "unclassified")], asOf: AS_OF });
  const none = rc.computeRefundPanel({ orders, events: [], asOf: AS_OF });
  const a = explicit.products.find((p) => p.productSlug === "fi1-guide");
  const b = none.products.find((p) => p.productSlug === "fi1-guide");
  check(a.unclassifiedRefunds === 1 && a.ordinaryRefunds === 0, "explicit 'unclassified' event → unclassified line");
  check(b.unclassifiedRefunds === 1 && b.ordinaryRefunds === 0, "no event at all → unclassified line (never silently ordinary)");
}

/* ---- 4. Corrections ---------------------------------------------- */
console.log("== Corrections (append-only supersede) ==");
{
  const eff = rc.effectiveClassifications([
    event("X1", "ordinary", "2026-10-20T01:00:00.000Z"),
    event("X1", "d4_removal", "2026-10-21T01:00:00.000Z"),
    event("X2", "ordinary", "2026-10-20T01:00:00.000Z"),
    event("X2", "unclassified", "2026-10-20T01:00:00.000Z"), // same ts — log position wins
  ]);
  check(eff.get("X1").refundClass === "d4_removal" && eff.get("X1").eventCount === 2, "latest event wins (ordinary → d4_removal), count = 2");
  check(eff.get("X2").refundClass === "unclassified", "equal timestamps: later log position wins");
  const orders = [...units("C-P", "fi1-guide", 4), order("X1", "fi1-guide", "refunded", IN2)];
  const events = [
    event("X1", "ordinary", "2026-10-20T01:00:00.000Z"),
    event("X1", "d4_removal", "2026-10-21T01:00:00.000Z"),
  ];
  const panel = rc.computeRefundPanel({ orders, events, asOf: AS_OF });
  const row = panel.products.find((p) => p.productSlug === "fi1-guide");
  check(row.d4RemovalRefunds === 1 && row.ordinaryRefunds === 0 && row.multiEventRefunds === 1, "panel reads the corrected class + counts the correction visibly");
}

/* ---- 5. Window, strays, disputed --------------------------------- */
console.log("== Window / stray / disputed discipline ==");
{
  const OLD = "2026-07-01T00:00:00.000Z"; // 118 days before asOf — outside
  const EDGE_IN = "2026-07-30T00:00:00.000Z"; // 89 days — inside
  const orders = [
    order("W-OLD", "emt-guide", "refunded", OLD),
    order("W-EDGE", "emt-guide", "refunded", EDGE_IN),
    order("W-DISP", "emt-guide", "disputed"),
    order("W-PAID-EVENT", "emt-guide", "paid"),
  ];
  const events = [
    event("W-OLD", "ordinary"),
    event("W-EDGE", "ordinary"),
    event("W-PAID-EVENT", "ordinary"), // classified but never refunded → stray
  ];
  const panel = rc.computeRefundPanel({ orders, events, asOf: AS_OF });
  const row = panel.products.find((p) => p.productSlug === "emt-guide");
  check(row.units === 2, "window: only the edge-in refund + the paid order count as units", `got ${row.units}`);
  check(row.ordinaryRefunds === 1, "window: the out-of-window refund counts nowhere");
  check(panel.strayClassificationEvents === 2, "stray events = 2 (out-of-window refund's + paid order's), printed as reconciliation");
  check(panel.excludedStatuses.disputed === 1, "disputed order excluded from units and NAMED");
  check(panel.lines.some((l) => l.includes("disputed ×1")), "printed line names the disputed exclusion");
  check(fs.existsSync(path.join(outDir, "refund-class.js")), "compiled artifact present (battery integrity)");
}

console.log(`\n== Refund class unit: ${passed} passed / ${failed} failed ==`);
if (failed > 0) {
  console.log(`FAILURES: ${failures.join(" · ")}`);
  process.exit(1);
}
