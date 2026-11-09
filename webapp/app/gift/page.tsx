import type { Metadata } from "next";
import GiftForm from "@/components/GiftForm";
import GiftTerms from "@/components/GiftTerms";

export const metadata: Metadata = {
  title: "Give a Gift — The Prevention Desk",
  alternates: { canonical: "/gift" },
  description:
    "Give a Prevention Desk guide, system, or bundle to another firefighter. Full price, named for one person, emailed to the recipient by the Desk.",
};

/**
 * The gift door (the narrow gift exception — lib/gifts.ts; Eric,
 * Oct 24, 2026; the gift lock, Nov 5, 2026; the ruled delivery,
 * Nov 7, 2026). The rules are stated on the surface in buyer
 * language: full price · named for one person · emailed to the
 * recipient by the Desk · access begins at redemption. The gift
 * terms v2 whole live behind the expanding section below
 * (GiftTerms) under the standing presentation rule — legal wording,
 * refund terms, and extra information behind a link or an expanding
 * section, never listed out on the face (Eric, Nov 8, 2026).
 * Department seat products and the Run Pack aren't giftable
 * (lib/gifts.ts names why) and don't appear in the picker.
 */
export default function GiftPage() {
  return (
    <main className="page">
      <section>
      <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Give it to the next firefighter</h1>
      <p className="lede">
        Know someone studying for the same exam you just passed — or the one you&apos;re about to?
        Give them the packet. A gift here is simple, and it stays simple:
      </p>
      <ul>
        <li>
          <strong>Full price, always.</strong> No member pricing, no discount codes — a gift is
          a gift.
        </li>
        <li>
          <strong>Emailed to them.</strong> You tell us who it&apos;s for and their email; the
          Desk emails the gift to the recipient.
        </li>
        <li>
          <strong>Theirs when they redeem it.</strong> Access begins at redemption, not when
          you buy it — and closing an account never closes a gift. You don&apos;t get a copy
          yourself — if you want one too, that&apos;s a regular purchase.
        </li>
      </ul>
      <GiftForm />
      <GiftTerms />
    </section>
    </main>
  );
}
