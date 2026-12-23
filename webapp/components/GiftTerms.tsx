/**
 * The gift terms v2 whole, behind an expanding section (the standing
 * presentation rule — Eric, Nov 8, 2026: legal wording, refund terms,
 * and extra information live behind a link or an expanding section,
 * never listed out on the face). Source of record: the conformed
 * Gen 2 gift-terms print-state package (45,587 B, sha256 800bb7bb…,
 * Nov 8, 2026), §1 W-1–W-9 in their ruled form, plus the P-7
 * wrong-address rule as ruled Nov 8, 14:11 PST. The page carries
 * the terms whole; it does not print the general Terms text.
 *
 * Note on W-6: the refund sentences here follow the package's stated
 * content (§0 + W-6). The execution draft's verbatim lines 31–39
 * were not held in Slippy's lane (the draft file is not in the repo);
 * QA/PLI verifies the served terms against the execution draft at
 * V-10(b).
 */
export default function GiftTerms() {
  return (
    <details>
      <summary>Read the full gift terms</summary>
      <h2>The gift terms, whole</h2>
      <p>
        These are the gift terms, whole. Read them if you want to — they govern every gift.
      </p>
      <h3>What you can give</h3>
      <p>
        You&apos;re buying a gift of the study packet or bundle you choose, for someone else.
        Every packet and bundle can be gifted. PLUS and Training Division can&apos;t be gifted —
        they are term products, and no term product is in the gift lane. Merchandise can&apos;t be
        gifted, and departments don&apos;t use the gift lane — departments use the Departments
        &amp; Crews door.
      </p>
      <h3>What you pay</h3>
      <p>
        You pay the product&apos;s ruled price, shown at checkout for the packet or bundle you
        choose. A gift is never discounted. Your payment is processed by Lemon Squeezy. Any tax
        is charged at checkout.
      </p>
      <p>
        Guide $59 · System $109 per track · CFPS $79/$119 · Guides Bundle $95 · Systems Bundle
        $119 · Track $187 elsewhere ($197 on FF-I/EMT — Entry 6461, as the seat states it) ·
        All-Access $499 · Voucher Bundle $229.
      </p>
      <h3>The founding line</h3>
      <p>
        Founding prices — for the founders who join now and grow with us. When prices step up,
        founders keep theirs.
      </p>
      <p>This line is for the purchaser only — it does not carry to the recipient.</p>
      <h3>How the gift reaches them</h3>
      <p>The Desk emails the gift to the recipient.</p>
      <h3>Expiry</h3>
      <p>
        A gift that hasn&apos;t been redeemed expires 12 months after you buy it. When it
        expires, the purchase closes, and there is no refund after expiry.
      </p>
      <h3>Refunds</h3>
      <p>
        Full refund anytime before redemption: the full price paid, nothing kept back, as long
        as the gift has not expired. Ask by writing to HereToHelp@thepreventiondesk.com. No
        timeline is promised. Lemon Squeezy retains its fee, not deducted from the refund.
      </p>
      <p>
        Within 7 days of redemption, as long as the gift has not been accessed: a refund of
        the full price paid, minus the straight price of anything kept. “Accessed” means the
        first item attempted — answering the first practice question or attempting the first
        drill item in the gifted track. Signing in does not count; opening the guide does not
        count. Kept means zero only before redemption. At redemption, the purchaser&apos;s right
        ends, kept is the product, and the recipient stands under the ordinary 7-day
        never-accessed window running from redemption.
      </p>
      <p>
        Only the purchaser may cancel a gift before redemption. A cancelled gift&apos;s code no
        longer redeems.
      </p>
      <p>
        Closing an account does not close a gift: the code still redeems, and the 12-month
        expiry runs from purchase in either case.
      </p>
      <h3>If the email goes to the wrong address</h3>
      <p>
        If the gift&apos;s email goes to the wrong address, the gift re-sends to the corrected
        address on the giver&apos;s word, once — and the original code is voided.
      </p>
      <h3>The attestation</h3>
      <p>
        When you buy a gift, you tick a box that attests the gift is a personal gift for one
        person, for their own study — not a department purchase, not a resale — and that the
        Desk emails the gift to the recipient. You can&apos;t pay without ticking it. A false
        attestation voids the gift.
      </p>
      <h3>If an account closes</h3>
      <p>
        The gift stands. Closing an account does not close a gift (the code still redeems; the
        12-month expiry runs from purchase).
      </p>
      <h3>The rider&apos;s seven sentences</h3>
      <ol>
        <li>Expiry — a gift that hasn&apos;t been redeemed expires 12 months after you buy it.</li>
        <li>Delivery — the Desk emails the recipient.</li>
        <li>
          Kept — kept is zero only before redemption; at redemption the purchaser&apos;s right
          ends, kept is the product, and the recipient stands under the ordinary 7-day
          never-accessed window running from redemption.
        </li>
        <li>Giftable set — packets and bundles only.</li>
        <li>
          Price — the gift is the product&apos;s ruled price, shown at checkout, never
          discounted.
        </li>
        <li>
          The five open lines&apos; ruled sentences — the founding line, purchaser-facing only;
          “accessed” means the first item attempted; the refund mechanism, no timeline
          promised, revocation by the purchaser and by Eric as part of a refund or a voiding;
          the attestation, a short attestation checkbox at purchase; the account-closure
          disposition, the gift stands.
        </li>
        <li>
          The post-expiry boundary — the no-tail rule: when a gift expires, the purchase
          closes, and there is no refund after expiry.
        </li>
      </ol>
    </details>
  );
}
