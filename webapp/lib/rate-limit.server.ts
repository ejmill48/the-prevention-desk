/**
 * Shared in-memory rate limiter (Inc238, Dec 26, 2026 — rate-limit
 * posture census cure). This is the estate's ONE request-rate limiter
 * mechanism, extracted from app/api/launch-list/route.ts (until now
 * the only IP limiter in the tree) so the gate and client-errors
 * routes ride the same Map/prune/evict/IP-read instead of accreting a
 * second bespoke Map. Launch-list behavior is preserved exactly:
 * same window math, same bounded map, same pretend-success answers
 * in the route.
 *
 * Semantics (launch-list's, unchanged): hit(key) records the attempt
 * FIRST, then answers whether the key is now over its limit inside
 * the window — so the (limit + 1)-th hit in a window is the first
 * refused one, and refused hits are recorded too (continued hammering
 * keeps the window full; it never earns an earlier reset).
 *
 * Bounds (INC238-QA-01 cure, Dec 27, 2026 — strict, read back via
 * trackedKeys()/trackedStamps(), never merely asserted):
 * - Tracked keys NEVER exceed maxTrackedKeys, at any instant. Room
 *   is made BEFORE a new key is inserted (stale keys pruned first,
 *   then oldest evicted), not after insertion. The Inc238 original
 *   pruned before inserting but only once size already exceeded the
 *   cap, so a configured cap of 3 actually tracked 4.
 * - Per-key timestamp state is bounded at limit + 1 stamps: only the
 *   newest limit + 1 are retained. That is decision-equivalent to
 *   retaining every stamp — a dropped stamp has at least limit + 1
 *   newer stamps behind it, so while it is still inside the window
 *   the key is already over limit on the retained stamps alone, and
 *   once it ages out it cannot affect any answer. A hot key
 *   hammering inside one window therefore cannot grow its array
 *   without bound; total retained stamps never exceed
 *   maxTrackedKeys * (limit + 1).
 * - Keys are truncated to 256 chars before storage (keys arrive from
 *   forwarding headers; retaining unbounded attacker-chosen strings
 *   is its own amplification). Truncation can only merge distinct
 *   over-long keys into one bucket, which fails toward limiting,
 *   never toward unlimited. Ordinary IP/"global" keys are untouched.
 * - A non-positive maxTrackedKeys stores nothing and refuses every
 *   hit: bounded at zero, failing toward limiting.
 *
 * Residuals, named honestly (carried from the launch-list original):
 * the counters live in process memory, so the limit is per-instance
 * — a multi-instance deploy multiplies every limit by the instance
 * count, and a restart resets them — and the key comes from the
 * platform's forwarding headers. A durable/shared-store limiter (or
 * platform rate limiting) is the relaunch shape decision; this
 * module is deliberately the single seam that decision would
 * replace, not three copies to hunt down.
 */

export interface RateLimiter {
  hit(key: string, now?: number): boolean;
  trackedKeys(): number;
  trackedStamps(): number;
}

export interface RateLimiterOptions {
  limit: number;
  windowMs: number;
  maxTrackedKeys?: number;
}

// LN-L1 hardening bound from the launch-list original (Oct 21, 2026):
// without a bound, one entry per distinct IP accumulates for the
// life of the instance.
const DEFAULT_MAX_TRACKED_KEYS = 10_000;

// INC238-QA-01: stored-key length bound (see header). 256 chars is
// far above any IP literal or the "global" key.
const MAX_KEY_CHARS = 256;

export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const limit = options.limit;
  const windowMs = options.windowMs;
  const maxTrackedKeys = options.maxTrackedKeys ?? DEFAULT_MAX_TRACKED_KEYS;
  // INC238-QA-01: per-key stamp bound. limit + 1 retained stamps
  // decide every future answer exactly as the full history would
  // (see header); at least 1 so a degenerate limit still records.
  const maxStampsPerKey = Math.max(1, limit + 1);
  const hits = new Map<string, number[]>();

  // Make room for ONE new key before it is inserted, so size never
  // exceeds maxTrackedKeys at any instant: stale keys (no stamp
  // inside the window) are pruned first, then oldest keys evicted
  // (an evicted key restarts, as in the Inc238 original).
  function makeRoom(now: number): void {
    if (hits.size < maxTrackedKeys) return;
    for (const [key, stamps] of hits) {
      if (!stamps.some((t) => now - t < windowMs)) hits.delete(key);
    }
    while (hits.size >= maxTrackedKeys) {
      const oldest = hits.keys().next().value;
      if (oldest === undefined) break;
      hits.delete(oldest);
    }
  }

  function hit(rawKey: string, now: number = Date.now()): boolean {
    if (maxTrackedKeys <= 0) return true;
    const key = rawKey.slice(0, MAX_KEY_CHARS);
    if (!hits.has(key)) makeRoom(now);
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    recent.push(now);
    // Retain only the newest maxStampsPerKey stamps. The refusal
    // answer is read from the untruncated count first, so the
    // (limit + 1)-th hit is refused exactly as before.
    const overLimit = recent.length > limit;
    hits.set(key, recent.slice(-maxStampsPerKey));
    return overLimit;
  }

  return {
    hit,
    trackedKeys: () => hits.size,
    trackedStamps: () => {
      let total = 0;
      for (const stamps of hits.values()) total += stamps.length;
      return total;
    },
  };
}

/**
 * The estate's one IP-signal read (extracted from launch-list):
 * first x-forwarded-for hop, else x-real-ip, else "unknown" — every
 * headerless caller shares the "unknown" bucket, which fails toward
 * limiting, never toward unlimited.
 */
export function clientIp(headers: Headers): string {
  return (
    (headers.get("x-forwarded-for") ?? "").split(",")[0].trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}
