import type { Metadata } from "next";
import Link from "next/link";
import { money } from "@/lib/products";
import { RESERVATIONS, reservationCheckoutUrl } from "@/lib/reservations";

export const metadata: Metadata = {
  title: "Checkout — The Prevention Desk",
  alternates: { canonical: "/checkout" },
  description:
    "The Prevention Desk checkout. Founding reservations are open here; direct purchase runs from the pricing shelf and each packet's desk.",
};

/**
 * THE CHECKOUT DOOR (Checkout Wiring Fix, Nov 9, 2026 — Eric's
 * order on Slippy's served verification: "Fix"). Until this face
 * existed, /checkout 404'd while prices printed across the estate
 * with no deliberate door: a visitor following a price met a dead
 * end that read as broken. This face is the door in its gated
 * state — the standing posture stands whole (the site's own
 * checkout still rides the launch gate; this fix opens no
 * selling): it states the launch state honestly, carries the
 * founding-prices line of record, and routes every arrival to
 * the working paths — the price shelf, the product's own desk
 * (where its purchase control lives in its ruled states), and
 * the claim door for gift recipients. The Nov 12 checkpoint's
 * dry run exercises the rails in test mode from the products'
 * own controls (the purchase seam), not from this face. When
 * the Launch Sitting opens the store, this face seats the live
 * checkout in place of the gated state.
 *
 * THE LIVE FACE (the pulled-forward launch sequence, Nov 12,
 * 2026 — the seat's Q2 ruling in the Step-2 delta): the sitting
 * opened the store, and this face now seats the live checkout in
 * place of the gated state, on the estate's existing machinery
 * and no other:
 *  - FOUNDING RESERVATIONS render from lib/reservations: a line
 *    whose variant map resolves carries its live hosted checkout
 *    anchor; a line that does not resolve renders unavailable.
 *    reservationCheckoutUrl returns null rather than a dead URL
 *    (Sweep #2 L5-01), so no state of this face can mint one.
 *    The B-8 discipline (Eric's ruling, Nov 6, 2026) is kept:
 *    no close date as a term, no refund line (refunds are the
 *    terms', not this face's), no separate founding price list —
 *    each row prints the reservation line's own ruled deposit
 *    and full price from lib/reservations, the catalog price of
 *    record.
 *  - THE CATALOG's direct purchase stays where its machinery
 *    lives — the pricing shelf and each packet's desk, whose
 *    controls render lib/checkout's one decision (live anchor,
 *    account door, or the honest note). This face mints no
 *    catalog checkout URL: a slug the served map does not cover
 *    is stated here as unavailable-at-its-desk until its record
 *    seats, exactly the state its own control renders.
 */
export default function CheckoutPage() {
  return (
    /* Estate Conform Wave 2 (Nov 15, 2026): the commerce scope
       (.cmr in globals.css) carries the Station Palette for this
       face — dress only: the reservation rows, their figures,
       and every door stand exactly as built. */
    <main className="page cmr">
      <section>
        <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Checkout</h1>
        <p className="lede">
          The store is open. Founding reservations are taken on this page; direct purchases
          run from each packet&apos;s own desk, and every purchase lands on your free
          account automatically.
        </p>
      </section>
      <section className="cmr-band">
        <h2>Founding reservations</h2>
        <p>
          A founding reservation holds one packet at its founding price with a deposit
          today.
        </p>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {RESERVATIONS.map((line) => {
            const url = reservationCheckoutUrl(line.slug);
            return (
              <li
                key={line.slug}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 16,
                  padding: "10px 0",
                  borderBottom: "1px solid var(--line, #ddd)",
                }}
              >
                <span>
                  {line.name}
                  <br />
                  <span className="fine">
                    Deposit {money(line.depositCents / 100)} · Full price{" "}
                    {money(line.fullPriceCents / 100)}
                  </span>
                </span>
                {url ? (
                  <a className="btn" href={url}>
                    Reserve
                  </a>
                ) : (
                  <span className="checkout-note" role="note">
                    Unavailable
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section className="cmr-band">
        <h2>Direct purchase</h2>
        <p>
          The full shelf stands on the <Link href="/pricing">pricing page</Link>, and each
          packet&apos;s desk carries its own purchase control. Packets whose checkout
          records are still being seated are marked unavailable at their desks until they
          seat.
        </p>
        <p>
          <Link className="btn" href="/signup">
            Create your free account
          </Link>{" "}
          <Link className="btn alt" href="/pricing">
            See the founding prices
          </Link>
        </p>
        <p>
          Were you sent a gift? Your packet is claimed from the email we sent — or start at
          the <Link href="/claim">claim door</Link> and we&apos;ll walk you in.
        </p>
      </section>
    </main>
  );
}
