import type { Metadata } from "next";
import Link from "next/link";
import GiftForm from "@/components/GiftForm";
import GiftTerms from "@/components/GiftTerms";

export const metadata: Metadata = {
  title: "Give a Gift — The Prevention Desk",
  alternates: { canonical: "/gift" },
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
 *
 * Nov 11, 2026 (V-11 conversion, QA's charge on P&D's
 * definition of record): the GF-1 block (Money's text of
 * record — files/Gift Terms Block - GF-1 - Money -
 * 2026-11-04.md) seats verbatim in the main flow below,
 * after the law forms (the steps + the summary Gift terms
 * line) and before the close and the form, under its own
 * heading "How gifting works" — prose and inline bold as
 * written, with Money's B-1 combination sentence standing
 * as the block's closing line. The "rider's seven
 * sentences" summary that stood inside GiftTerms retires
 * in the same act: the block supersedes the summary, and
 * every point the summary stated stands in full in the
 * terms whole (census in the GF-1 build record).
 */
export default function GiftPage() {
  return (
    /* Estate Conform Wave 2 (Nov 15, 2026): the commerce scope
       (.cmr in globals.css) — dress only: the form, the GF-1
       block, and GiftTerms stand exactly as built; the face's
       own word-plus summary takes the boxed disclosure dress,
       its text untouched. */
    <main className="page cmr">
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
      <details className="word-plus cmr-disclosure">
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
      {/* GF-1 block — Money's text of record (Nov 4, 2026),
          seated verbatim per CD's placement (after the law
          forms, before the form, under its own heading);
          Money's B-1 combination sentence closes the block.
          V-11's harness proves these bytes against the
          filings of record. */}
      <p>
        <strong>How gifting works</strong>
      </p>
      <p>
        You buy at the full price and name the recipient. The gift waits for them under
        their email, and when they redeem it, the access opens in an account that is
        theirs — recipients redeem into accounts they create themselves.
      </p>
      <p>
        Any time limit on what you gift runs from when they redeem it, not from when
        you buy it. If a gift is never redeemed, it expires{" "}
        <strong>12 months from purchase</strong>.
      </p>
      <p>
        Changed your mind? An unredeemed gift is{" "}
        <strong>refundable anytime before redemption</strong>. Once it is redeemed, it
        belongs to the recipient and cannot be transferred.
      </p>
      <p>Nothing you gift ever auto-renews.</p>
      <p>
        <strong>
          An unredeemed gift is refundable anytime before redemption, and if it is
          never redeemed, it expires 12 months from purchase.
        </strong>
      </p>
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
    </main>
  );
}
