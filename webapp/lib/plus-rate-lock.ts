/**
 * G-13 — PLUS founding-rate renewal locks (RULED, Eric, Oct 24, 2026).
 *
 * The promise: a PLUS member may renew ONCE at the founding rate if PLUS
 * prices ever rise. This module is the mechanic's pure logic — mint,
 * eligibility, consume, void, backfill — with no I/O, so the harness in
 * scripts/plus-rate-lock-harness.mjs can exercise every rule.
 *
 * Design of record: files/G-13 PLUS Founding-Rate Renewal - Mechanic
 * Design - 2026-10-24.md. DORMANT until PLUS_RATE_LOCK_ENABLED=1 and
 * Eric passes the mechanic; NO customer copy prints the promise before
 * that pass. "Once" is structural: a redemption order never mints.
 */

export const RATE_LOCK_ENABLED = process.env.PLUS_RATE_LOCK_ENABLED === "1";

/** Founding prices in cents, by PLUS term slug (lib/products.ts). */
export const FOUNDING_PRICE_CENTS: Record<string, number> = {
  "plus-3mo": 3900,
  "plus-6mo": 6500,
  "plus-1yr": 9900,
};

export interface RateLock {
  id: string;
  userId: string;
  termSlug: string;
  lockedPriceCents: number;
  mintedOrderId: string;
  mintedAt: string;
  consumedOrderId: string | null;
  consumedAt: string | null;
  voidedAt: string | null;
  voidReason: string | null;
}

export interface PaidPlusOrder {
  orderId: string;
  userId: string;
  termSlug: string;
  paidCents: number;
  /** Set when this order itself spent a lock — redemptions never mint. */
  rateLockId?: string | null;
  paidAt: string;
}

export function isFoundingPrice(termSlug: string, paidCents: number): boolean {
  return FOUNDING_PRICE_CENTS[termSlug] === paidCents;
}

export function liveLockFor(locks: RateLock[], userId: string, termSlug: string): RateLock | undefined {
  return locks.find(
    (l) => l.userId === userId && l.termSlug === termSlug && !l.consumedOrderId && !l.voidedAt,
  );
}

/**
 * Decide the lock effect of a paid PLUS order. Returns the lock to create,
 * or null. Pure: the caller persists.
 */
export function mintForOrder(
  order: PaidPlusOrder,
  locks: RateLock[],
  newId: string,
): RateLock | null {
  if (order.rateLockId) return null; // a redemption never mints — "once" is structural
  if (!isFoundingPrice(order.termSlug, order.paidCents)) return null;
  if (liveLockFor(locks, order.userId, order.termSlug)) return null; // one live lock per member+term
  return {
    id: newId,
    userId: order.userId,
    termSlug: order.termSlug,
    lockedPriceCents: order.paidCents,
    mintedOrderId: order.orderId,
    mintedAt: order.paidAt,
    consumedOrderId: null,
    consumedAt: null,
    voidedAt: null,
    voidReason: null,
  };
}

/** A lock is spendable only when the catalog has risen above it. */
export function spendableLock(
  locks: RateLock[],
  userId: string,
  termSlug: string,
  catalogPriceCents: number,
): RateLock | undefined {
  const lock = liveLockFor(locks, userId, termSlug);
  if (!lock) return undefined;
  return catalogPriceCents > lock.lockedPriceCents ? lock : undefined;
}

/**
 * Consume a lock for a redemption order. Idempotent: returns the lock
 * unchanged when it was already consumed by THIS order (webhook
 * redelivery), and null when the lock is not consumable by this order.
 */
export function consumeForOrder(
  lock: RateLock,
  order: PaidPlusOrder,
): RateLock | null {
  if (lock.voidedAt) return null;
  if (lock.consumedOrderId === order.orderId) return lock; // redelivery no-op
  if (lock.consumedOrderId) return null;
  if (order.rateLockId !== lock.id) return null;
  if (order.userId !== lock.userId || order.termSlug !== lock.termSlug) return null;
  if (order.paidCents !== lock.lockedPriceCents) return null;
  return { ...lock, consumedOrderId: order.orderId, consumedAt: order.paidAt };
}

/** Refund of the minting order voids an unconsumed lock. */
export function voidForRefund(lock: RateLock, at: string): RateLock {
  if (lock.consumedOrderId || lock.voidedAt) return lock;
  return { ...lock, voidedAt: at, voidReason: "minting order refunded" };
}

/**
 * Enablement backfill: mint locks from paid-order history (founding
 * purchases between launch and the flag flip), skipping redemptions and
 * members already holding a live lock for the term. Deterministic order.
 */
export function backfillLocks(
  orders: PaidPlusOrder[],
  existing: RateLock[],
  idFor: (order: PaidPlusOrder) => string,
): RateLock[] {
  const locks = [...existing];
  const minted: RateLock[] = [];
  for (const order of [...orders].sort((a, b) => a.paidAt.localeCompare(b.paidAt))) {
    const lock = mintForOrder(order, locks, idFor(order));
    if (lock) {
      locks.push(lock);
      minted.push(lock);
    }
  }
  return minted;
}
