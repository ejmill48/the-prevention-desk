import type { Metadata } from "next";
import GiftForm from "@/components/GiftForm";

export const metadata: Metadata = {
  title: "Give a Gift — The Prevention Desk",
  alternates: { canonical: "/gift" },
  description:
    "Give a Prevention Desk guide, system, bundle, or PLUS term to another firefighter. Full price, named for one person, delivered into their own account.",
};

/**
 * The gift door (the narrow gift exception — lib/gifts.ts; Eric,
 * Oct 24, 2026). The rules are stated on the surface in buyer
 * language, because a gift is a promise about someone else's
 * account: full price · named recipient · born in their account ·
 * never transferable after. Department seat products and the Run
 * Pack aren't giftable (lib/gifts.ts names why) and don't appear
 * in the picker.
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
          <strong>Named for one person.</strong> You tell us who it&apos;s for; it lands in
          their account — if they don&apos;t have one yet, it waits for the email you named and
          attaches the moment they sign up.
        </li>
        <li>
          <strong>Theirs from birth.</strong> The access is created in the recipient&apos;s
          account and can&apos;t be moved to anyone else afterward. You don&apos;t get a copy
          yourself — if you want one too, that&apos;s a regular purchase.
        </li>
      </ul>
      <GiftForm />
    </section>
    </main>
  );
}
