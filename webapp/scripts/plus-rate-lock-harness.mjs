/**
 * G-13 harness — exercises lib/plus-rate-lock.ts rules (design of record:
 * files/G-13 PLUS Founding-Rate Renewal - Mechanic Design - 2026-10-24.md).
 * Run: node scripts/plus-rate-lock-harness.mjs  (Node >= 22 type stripping)
 */
import {
  mintForOrder, spendableLock, consumeForOrder, voidForRefund, backfillLocks,
} from "../lib/plus-rate-lock.ts";

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log(`PASS ${name}`); }
  else { fail++; console.log(`FAIL ${name}`); }
}
const T = "2026-11-01T00:00:00Z";
const founding = { orderId: "o1", userId: "u1", termSlug: "plus-1yr", paidCents: 9900, paidAt: T };

// 1. Mint on a founding purchase.
const lock = mintForOrder(founding, [], "L1");
check("mint on founding purchase", !!lock && lock.lockedPriceCents === 9900 && lock.termSlug === "plus-1yr");

// 2. No mint at a non-founding price (post-rise purchase).
check("no mint at non-founding price", mintForOrder({ ...founding, orderId: "o2", paidCents: 11900 }, [], "L2") === null);

// 3. No second live lock for the same member+term.
check("no duplicate live lock", mintForOrder({ ...founding, orderId: "o3" }, [lock], "L3") === null);

// 4. A different term mints its own lock.
check("different term mints separately", !!mintForOrder({ ...founding, orderId: "o4", termSlug: "plus-3mo", paidCents: 3900 }, [lock], "L4"));

// 5. Eligibility: not spendable at the founding catalog price (no rise yet).
check("not spendable before a rise", spendableLock([lock], "u1", "plus-1yr", 9900) === undefined);

// 6. Eligibility: spendable after a rise, at the locked price.
const sp = spendableLock([lock], "u1", "plus-1yr", 11900);
check("spendable after a rise", !!sp && sp.lockedPriceCents === 9900);

// 7. A redemption order never mints.
const redemption = { orderId: "o5", userId: "u1", termSlug: "plus-1yr", paidCents: 9900, rateLockId: "L1", paidAt: "2027-01-01T00:00:00Z" };
check("redemption never mints", mintForOrder(redemption, [], "L5") === null);

// 8. Consume exactly once — the redemption consumes the lock.
const consumed = consumeForOrder(lock, redemption);
check("consume on redemption", !!consumed && consumed.consumedOrderId === "o5");

// 9. Duplicate webhook delivery is a no-op, not an error or double-consume.
const again = consumeForOrder(consumed, redemption);
check("duplicate delivery no-ops", !!again && again.consumedOrderId === "o5");

// 10. A consumed lock cannot be spent by a different order.
check("consumed lock rejects another order", consumeForOrder(consumed, { ...redemption, orderId: "o6" }) === null);

// 11. Wrong price / wrong member / wrong term redemptions are refused.
check("redemption at wrong price refused", consumeForOrder(lock, { ...redemption, orderId: "o7", paidCents: 11900 }) === null);
check("redemption by another member refused", consumeForOrder(lock, { ...redemption, orderId: "o8", userId: "u2" }) === null);

// 12. Refund of the minting order voids an unconsumed lock; a voided lock is unspendable.
const voided = voidForRefund(lock, "2026-12-01T00:00:00Z");
check("refund voids unconsumed lock", !!voided.voidedAt && spendableLock([voided], "u1", "plus-1yr", 11900) === undefined);

// 13. Refund after consumption leaves history intact.
check("refund after consume keeps record", voidForRefund(consumed, "2027-02-01T00:00:00Z").consumedOrderId === "o5");

// 14. Backfill mints from order history, skipping redemptions + non-founding.
const history = [
  { orderId: "b1", userId: "u9", termSlug: "plus-6mo", paidCents: 6500, paidAt: "2026-10-25T00:00:00Z" },
  { orderId: "b2", userId: "u9", termSlug: "plus-6mo", paidCents: 6500, rateLockId: "LX", paidAt: "2027-04-25T00:00:00Z" },
  { orderId: "b3", userId: "u8", termSlug: "plus-6mo", paidCents: 7900, paidAt: "2027-01-01T00:00:00Z" },
];
const minted = backfillLocks(history, [], (o) => `L-${o.orderId}`);
check("backfill mints exactly the founding non-redemption", minted.length === 1 && minted[0].userId === "u9" && minted[0].lockedPriceCents === 6500);

console.log(`\n${pass} passed / ${fail} failed`);
process.exit(fail ? 1 : 0);
