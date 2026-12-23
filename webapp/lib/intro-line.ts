import { productBySlug } from "./products";
import type { CertSlug } from "./types";

/**
 * THE INTRO LINE — THE SEAM'S STRUCTURE (Pathway Simplification,
 * adopted whole Nov 4, 2026 — Items 1–6; Money's ruling core +
 * P&D's fold + the Division's pricing-shapes section).
 *
 * The intro line is the ladder's Learn material as a TEACHING
 * object in its own right: the intro classes (I-1…I-9) per track,
 * distinct from the packet that tests the same ground. Its ruled
 * shape:
 *
 *  - Item 2, SHAPE B-1: the line is FREE INSIDE All-Access (no
 *    separate charge to a pass holder, ever) and carries a FEE
 *    outside it — one fee for the whole line of a track, not per
 *    class (Item 3).
 *  - Item 4: the outside fee CREDITS toward the same track's
 *    packet — the fee-paid learner buys that track's Guide or
 *    System at the shelf price minus the fee, once, per track.
 *    (The estate's standing shape: the fee credits in full toward the same track's packet — completion at shelf minus the fee, per track.)
 *  - Item 5: the line is INSIDE Training Division (the membership
 *    contains it, as it contains PLUS) and NOT inside PLUS (PLUS
 *    stays the Systems/testing membership and gains no teaching
 *    layer; TD members hold the line through TD).
 *  - Item 6, AS FLIPPED: inside All-Access the line enters at a
 *    STRAIGHT PRICE EQUAL TO ITS OUTSIDE FEE — a priced component
 *    of the pass for the conferred-sum print and the refund
 *    formula, never a no-price fiction.
 *  - Item 8: the line is NOT giftable. The giftable set stays
 *    packets and bundles (lib/gifts.ts unchanged — Q-B is NO).
 *
 * THE FEE IS RULED (Eric's tap, Nov 4, 2026): $29 PER TRACK,
 * WHOLE LINE — Money's filed figure adopted as presented, now a
 * price of record (the ruling core + the fee file + the Ladder
 * Structure of Record carry it). The priced limb therefore stands
 * BUILT in this pass: the catalog rows (lib/products.ts, one per
 * track at the fee), the fee record's amount, Item 4's completion
 * figures computed from the catalog, and Item 6's straight-price
 * component in the All-Access composition print (the pass's list
 * re-strike). THE STOP THAT REMAINS, BY NAME: no live checkout —
 * the LS storefront stands closed and selling waits on the launch
 * gates, so NO Lemon Squeezy product or variant maps to an intro
 * slug and no checkout URL can be minted for one (the Gauge /
 * module commerce posture: the compiled catalog carries the
 * product; its LS object is a launch-sitting act).
 */

/** The slug form the line's own grant carries. Since the fee
 *  ruling (Nov 4, 2026) a products row exists under this slug for
 *  every track, so an entitlement can bind to it (the products
 *  FK); no grant can be BOUGHT yet — no checkout path exists
 *  (the stop named in the header). */
export function introLineSlugFor(cert: CertSlug): string {
  return `intro-line-${cert}`;
}

/** THE FEE OF RECORD (Eric's tap, Nov 4, 2026): $29 per track,
 *  whole line — one fee for the track's whole intro line, never
 *  per class (Item 3's whole-line unit). The catalog rows carry
 *  this figure (lib/products.ts); Item 4's credit and Item 6's
 *  straight price both take it from here so the estate reconciles
 *  to one number. */
export const INTRO_LINE_FEE = 29;

/** The tracks the seam's shape covers — every packet track, in the
 *  estate's standing order. Which tracks' lines are AUTHORED is
 *  the authoring program's state (intros I-1…I-9 first), not the
 *  seam's: the seam is track-general so an authored line plugs
 *  into a standing shape instead of a new build per track. */
export const INTRO_LINE_TRACKS: readonly CertSlug[] = [
  "ff1",
  "ff2",
  "fi1",
  "fi2",
  "emt",
  "cfi",
];

/** The slugs whose holding confers a track's intro line WITHOUT
 *  the line's own grant: All-Access (Item 2 — free inside) and the
 *  Training Division membership (Item 5 — inside TD). PLUS slugs
 *  are deliberately absent (Item 5 — not inside PLUS): conference
 *  by PLUS would have to be written here to exist, and it is not. */
export function introLineConferredBySlug(slug: string): boolean {
  // BOOKS CONFORM (Dec 22, 2026): the Training Division
  // membership's conference is cleared with its record.
  return slug === "all-access";
}

/**
 * Does a holder of these product slugs hold `cert`'s intro line?
 * True when any held slug confers it (All-Access · Training
 * Division) or the line's own grant is held (the outside
 * purchase). Pure slug logic — the same shape the entitlement
 * layer's predicates take — so the serving layer adopts it
 * unchanged.
 */
export function introLineHeldBy(
  heldSlugs: ReadonlySet<string>,
  cert: CertSlug,
): boolean {
  if (heldSlugs.has(introLineSlugFor(cert))) return true;
  // THE CFI FENCE at the seam — LIFTED AT THE FLIP (Nov 9, 2026).
  // While the fence stood (priced-limb verification cure — Money's
  // condition, Nov 4, 2026), pass/membership conference did NOT
  // extend to the CFI track: the row stood data-only and fenced
  // with its track's packets (lib/products.ts isCfiSaleFenced),
  // exactly as All-Access conference held the CFI packets out
  // (lib/library.ts). The line's own grant always held it (above —
  // grants are not sales, the packets' owned-verdict rule). The
  // flip removed the carve-out in the same stroke as the fence
  // itself: conference now extends to the CFI track like every
  // other.
  for (const slug of heldSlugs) {
    if (introLineConferredBySlug(slug)) return true;
  }
  return false;
}

/**
 * Item 4's credit — the fee record an outside purchase writes.
 * Since the fee ruling it carries its AMOUNT: the fee of record
 * (INTRO_LINE_FEE), applied once per track toward that track's
 * Guide or System. No record of this shape can exist yet in the
 * estate — no fee can have been paid while checkout stands
 * closed — but the shape is complete so the serving layer adopts
 * it unchanged when selling opens.
 */
export interface IntroLineFeeRecord {
  cert: CertSlug;
  /** Always true on a real record — a record exists only where a
   *  fee was actually paid outside All-Access. */
  paidOutside: boolean;
  /** The fee paid, in whole dollars — the credit's amount. On a
   *  real record it is INTRO_LINE_FEE at the ruling of record. */
  amount: number;
}

/** The fee record for a track's outside purchase, at the fee of
 *  record. The priced limb's one constructor for the shape, so a
 *  record's amount can never drift from INTRO_LINE_FEE. */
export function introFeeRecordFor(cert: CertSlug): IntroLineFeeRecord {
  return { cert, paidOutside: true, amount: INTRO_LINE_FEE };
}

/** The packet kinds the Item 4 credit applies toward: the track's
 *  Guide or its System, at shelf price minus the fee. */
export const INTRO_CREDIT_TARGET_KINDS = ["guide", "system"] as const;

/** Item 4's rule over shapes: a paid outside fee on a track
 *  credits toward the SAME track's Guide or System — never across
 *  tracks, never toward a bundle (the bundle's arithmetic already
 *  stands on its own ruled form). */
export function introCreditApplies(
  fee: IntroLineFeeRecord,
  target: { cert: CertSlug; kind: string },
): boolean {
  return (
    fee.paidOutside &&
    fee.cert === target.cert &&
    (INTRO_CREDIT_TARGET_KINDS as readonly string[]).includes(target.kind)
  );
}

/**
 * Item 4's completion price, COMPUTED from the catalog of record
 * at run time — the target packet's shelf price minus the fee on
 * the record, never a stored literal: at the fee of record the
 * System completes at $99 − $29 = $70 and the Guide at
 * $59 − $29 = $30, the Gauge shape's own arithmetic ($29 + $70 =
 * the $99 shelf price) generalized one step, exactly as Item 4
 * adopted it. Returns null where the credit does not apply or
 * the packet does not exist.
 */
export function introCompletionPriceFor(
  fee: IntroLineFeeRecord,
  kind: (typeof INTRO_CREDIT_TARGET_KINDS)[number],
): number | null {
  if (!introCreditApplies(fee, { cert: fee.cert, kind })) return null;
  const packet = productBySlug(`${fee.cert}-${kind}`);
  if (!packet) return null;
  return packet.price - fee.amount;
}

/**
 * Item 6 (as flipped), as a basis — inside All-Access the line's
 * straight price EQUALS its outside fee. The basis is now
 * discharged at the fee of record: the pass's conferred-sum print
 * and the refund formula take the line at INTRO_LINE_FEE with no
 * second number to reconcile.
 */
export const INTRO_LINE_AA_STRAIGHT_PRICE_BASIS = "equal-to-outside-fee" as const;

/**
 * Item 6's component in the All-Access composition print: the
 * line's straight price inside the pass is the fee, counted once
 * per conferred track of the day — the count taken from the
 * All-Access confer set at the print's own pin (the conferred
 * packets' tracks today; the flip's set at the flip), so the
 * printed sum is the conferred sum of the day + this component,
 * computed at print, never stored. Money verifies the printed
 * result.
 */
export function introComponentInAllAccess(conferredTrackCount: number): number {
  return INTRO_LINE_FEE * conferredTrackCount;
}
