import type { Metadata } from "next";
import Link from "next/link";
import GiftForm from "@/components/GiftForm";
import GiftTerms from "@/components/GiftTerms";

export const metadata: Metadata = {
  title: "Give a Gift — The Prevention Desk",
  alternates: { canonical: "/gift" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/gift",
    locale: "en_US",
    title: "Give a Gift — The Prevention Desk",
    description: "Give a Prevention Desk packet or bundle to another firefighter. Full price, named for one person, delivered into their own account.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Give a Gift — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Give a Gift — The Prevention Desk",
    description: "Give a Prevention Desk packet or bundle to another firefighter. Full price, named for one person, delivered into their own account.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Give a Gift — The Prevention Desk" }],
  },
  description:
    "Give a Prevention Desk packet or bundle to another firefighter. Full price, named for one person, delivered into their own account.",
};

/**
 * The gift door (the narrow gift exception — lib/gifts.ts; Eric,
 * Oct 24, 2026). The page copy is CD's v2 §A whole, passed by
 * Eric at the seat (Nov 7, 2026) and swapped in per the swap
 * pack of record: headline · sub · the three how-it-works
 * lines · the terms block (no refund mention anywhere, per
 * the v2 ruling — the refund policy stands as ruled law; it
 * simply isn't messaged here) · the close. The terms block
 * renders under the word-and-plus collapse ("Gift terms +";
 * Eric's pattern ruling + CD's pattern form §8, Nov 7, 2026) —
 * its text verbatim inside the expanded state. The machinery
 * (full price · named recipient · born in their account ·
 * never transferable after) stands in lib/gifts.ts and the
 * form below; department seat products and the Run Pack
 * aren't giftable (lib/gifts.ts names why) and don't appear
 * in the picker.
 *
 * Nov 8, 2026 (the /gift composition): the conformed Gen 2
 * gift-terms package's terms WHOLE (components/GiftTerms,
 * Slippy's v2 build from the package of record, sha256
 * 800bb7bb…) seats below the form behind its own expanding
 * section, under the standing presentation rule — the terms
 * whole behind the section, the face's short block above
 * standing as the summary form (the RefundShortForm pattern).
 * This face's passed copy (headline · lede · how-it-works ·
 * close) stands whole; the S-1 attestation rides the form.
 */
export default function GiftPage() {
  return (
    <div className="page">
      <section>
      <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Give the packet. We&apos;ll deliver it.</h1>
      <p className="lede">
        Pick a packet or bundle, name who it&apos;s for, write a note — we email it to them
        the moment you buy.
      </p>
      <p>
        <strong>How it works</strong>
      </p>
      <ol>
        <li>Choose any packet or bundle and name your recipient.</li>
        <li>Add your own message — it rides inside their email.</li>
        <li>
          They claim it from the email: one tap with an account, or a minute to make one.
        </li>
      </ol>
      <details className="word-plus">
        <summary>
          <span className="wp-word">Gift terms</span>{" "}
          <span className="wp-mark" aria-hidden="true">
            +
          </span>
        </summary>
        <span className="wp-body">
          Good for 12 months from purchase. Once they claim it, it&apos;s theirs — every clock
          runs from the day they redeem. Packets and bundles only; we don&apos;t sell gift
          cards.
        </span>
      </details>
      <p>
        Somebody&apos;s about to walk in readier because of you. <strong>Time to train.</strong>
      </p>
      <GiftForm />
      {/* Checkout Wiring Fix (Nov 9, 2026), the claim door's
          reciprocal seat: a giver reads here how the recipient
          claims — the same door the recipient lands on. */}
      <p>
        Receiving instead? A gift is claimed with the email it was sent to — the{" "}
        <Link href="/claim">claim door</Link> walks the recipient in.
      </p>
      <GiftTerms />
    </section>
    </div>
  );
}
