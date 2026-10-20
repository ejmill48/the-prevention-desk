import { productBySlug } from "./products";
import type { CertSlug, Entitlement } from "./types";

/**
 * Pure entitlement logic — the same rules the Supabase RLS policies enforce in
 * production (see supabase/migrations/0001_init.sql). The label on an account
 * is ALWAYS computed from entitlements, never stored or hand-set.
 */

export function isActive(e: Entitlement, now: Date = new Date()): boolean {
  const t = now.getTime();
  if (new Date(e.startsAt).getTime() > t) return false;
  if (e.expiresAt && new Date(e.expiresAt).getTime() <= t) return false;
  return true;
}

export function activeEntitlements(list: Entitlement[], now: Date = new Date()): Entitlement[] {
  return list.filter((e) => isActive(e, now));
}

export function ownsProduct(list: Entitlement[], slug: string, now: Date = new Date()): boolean {
  return list.some((e) => e.productSlug === slug && isActive(e, now));
}

/** PLUS member: an unexpired PLUS term entitlement. */
export function isPlus(list: Entitlement[], now: Date = new Date()): boolean {
  return list.some((e) => {
    if (!isActive(e, now)) return false;
    return productBySlug(e.productSlug)?.kind === "plus_term";
  });
}

/** The account label: PAID MEMBER once the member owns anything paid
 *  (a PLUS term or any packet/bundle), otherwise FREE MEMBER. */
export function isPaidMember(list: Entitlement[], now: Date = new Date()): boolean {
  return activeEntitlements(list, now).length > 0;
}

export function memberLabel(list: Entitlement[], now: Date = new Date()): "FREE MEMBER" | "PAID MEMBER" {
  return isPaidMember(list, now) ? "PAID MEMBER" : "FREE MEMBER";
}

/** Paid Exam System access for a cert — mirrors the SQL policy: the cert's own
 *  system, the Systems Bundle, All-Access, the Career Track (FI-I/FI-II), or
 *  an active PLUS membership (the paid practice layer). */
export function canAccessSystem(list: Entitlement[], cert: CertSlug, now: Date = new Date()): boolean {
  if (isPlus(list, now)) return true;
  if (ownsProduct(list, `${cert}-system`, now)) return true;
  // The Guide-Owner System Upgrade IS the cert's Exam System, bought at the
  // owner price — an upgrade entitlement opens the system exactly as the
  // system entitlement does (Hunt #4 H4-01, Oct 19, 2026: the webhook granted
  // the upgrade slug verbatim and this predicate — and the mirrored RLS
  // policy — refused it, stranding paid buyers at a locked door; migration
  // 0013 carries the matching RLS clause). Eligibility to RECEIVE an upgrade
  // grant is a separate question, enforced at grant time (the ladder fence
  // in lib/store.server.ts) — this predicate only states what an
  // entitlement in hand means.
  if (ownsProduct(list, `${cert}-system-upgrade`, now)) return true;
  // The Exam Room Kits and the EMT Voucher Bundle include their cert's Exam
  // System (Packet Integration catch, Oct 17, 2026: the profile already
  // handed those buyers an "Open the Exam System" link this predicate —
  // and the mirrored 0002 RLS policy — refused to honor).
  if (ownsProduct(list, `${cert}-exam-room-kit`, now)) return true;
  if (cert === "emt" && ownsProduct(list, "emt-voucher-bundle", now)) return true;
  if (ownsProduct(list, "systems-bundle", now)) return true;
  if (ownsProduct(list, "all-access", now)) return true;
  if ((cert === "fi1" || cert === "fi2") && ownsProduct(list, "career-track", now)) return true;
  return false;
}

/** The Exam Sim is a PLUS feature (All-Access includes the practice layer). */
export function canAccessSim(list: Entitlement[], now: Date = new Date()): boolean {
  return isPlus(list, now) || ownsProduct(list, "all-access", now);
}

/**
 * The owner ladder (Hunt #4 H4-02): seven SKUs are priced for buyers who
 * already own a specific guide — six `{cert}-system-upgrade`s ($69, "add
 * this title's Exam System to the guide you own") and `fi2-guide-upgrade`
 * ($39, the FI-II guide at the FI-I guide owner's price). The map states,
 * per rung, the prerequisite product and the product the rung delivers.
 * "Owning" the prerequisite means holding it directly OR through a
 * covering bundle (a Guides Bundle owner owns the FI-I guide in every
 * sense the library recognizes — lib/library.ts coveringSlug decides).
 *
 * Enforcement lives at the two fences: the buy surface never offers a
 * rung to an account that fails the prerequisite (lib/library.ts
 * purchaseGate, drawn by components/BuyButton.tsx), and the grant path
 * refuses a ladder grant without it (lib/store.server.ts — the real
 * fence, since checkout URLs can circulate). This map is the single
 * statement both fences read.
 */
export interface LadderRung {
  /** Product slug the buyer must already own (directly or via a cover). */
  prerequisite: string;
  /** Product slug whose content the rung delivers. */
  delivers: string;
}

export const LADDER_RUNGS: Record<string, LadderRung> = {
  "ff1-system-upgrade": { prerequisite: "ff1-guide", delivers: "ff1-system" },
  "emt-system-upgrade": { prerequisite: "emt-guide", delivers: "emt-system" },
  "ff2-system-upgrade": { prerequisite: "ff2-guide", delivers: "ff2-system" },
  "fi1-system-upgrade": { prerequisite: "fi1-guide", delivers: "fi1-system" },
  "fi2-system-upgrade": { prerequisite: "fi2-guide", delivers: "fi2-system" },
  "cfi-system-upgrade": { prerequisite: "cfi-guide", delivers: "cfi-system" },
  "fi2-guide-upgrade": { prerequisite: "fi1-guide", delivers: "fi2-guide" },
};

/** The ladder rung a slug is, or null when the slug is not a ladder SKU. */
export function ladderRung(slug: string): LadderRung | null {
  return LADDER_RUNGS[slug] ?? null;
}

/** PLUS price for a packet while PLUS is active; otherwise the shelf price.
 *  Ladder/bundle items carry no plusPrice, so they never stack. */
export function priceFor(
  product: { price: number; plusPrice?: number },
  list: Entitlement[],
  now: Date = new Date(),
): number {
  if (product.plusPrice !== undefined && isPlus(list, now)) return product.plusPrice;
  return product.price;
}
