/**
 * The Training Division member seat line (Pricing Simplification
 * Move 7, adopted Oct 28, 2026: the TD 15% prints one line on the
 * Crew/Bureau faces). One shared line, verbatim as ruled, so every
 * face that prints it prints the same words: the membership, the
 * rate, the scope (seat purchases), and where it applies (at
 * checkout). Fact only — no banner, no repetition, no added terms;
 * the membership's own terms live on its own faces.
 *
 * It prints once on each face where department seats are presented
 * for purchase: the /products crew section, the /pricing Crew packs
 * section, and the /departments Crew Readiness section. The
 * discount itself is checkout's sole member-price mechanism (the
 * TD slot in lib/checkout's composition, proven at grant by
 * tdSeatDiscountFence in lib/entitlements) and composes only on
 * crew-kind products for the member-of-record account — the line
 * states that standing fact; it creates no discount, code, or buy
 * control.
 *
 * It does not print on the membership's own faces: the Training
 * Division tab's membership card states the 15% inside the
 * membership's composition prose (its definition, not a crew-face
 * print), and the tab's Seats & Students frame presents no seat
 * purchase — by its own printed design it doors to /departments,
 * which carries the line. Nor on faces with no seat purchase:
 * the homepage's door cards, the one-pager's price summary
 * (Money's Move 2 sheet-limb settlement keeps status-conditioned
 * commerce statements off the sheet), the founding-reservation
 * deposit instrument (founding prices, a separate rail), the gift
 * form (crew is not giftable), or the post-purchase faces
 * (/seat-assignment, the Bureau console).
 */
export const TD_MEMBER_SEAT_LINE =
  "Training Division members: 15% off seat purchases, applied at checkout.";
