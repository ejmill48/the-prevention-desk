import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy, Terms & Refunds — The Prevention Desk",
  description:
    "The short version of the Desk's privacy practices, the single-user license terms, and the full refund policy.",
};

/**
 * Legal — the webapp's own terms route (Fix Loop A, Oct 17, 2026; License
 * Enforcement spec Gap 4). Mirrors the static site's legal.html — the same
 * Terms of use, the same refund policy — so the license is stated on the
 * surface that actually delivers paid content. The static legal.html remains
 * the twin text; keep the two in step when either changes.
 */
export default function LegalPage() {
  return (
    <>
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>Privacy, Terms &amp; Refunds</h1>
        <p className="lede">
          The short version, in plain language — the same terms printed on the Desk&apos;s
          legal page everywhere it appears.
        </p>
        <p style={{ maxWidth: 680 }}>
          Accounts are for adults (18+). Kids Corner is free, needs no account, and collects
          no information from children.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Privacy — the short version</h2>
        <p>
          We collect your email address when you join the Desk List or buy a product, and we
          use it for exactly what the signup promised: study material, updates, and offers on
          our products. We never sell, rent, or share your address. Every marketing email
          carries an unsubscribe link, and unsubscribing works immediately. Purchases run
          through our checkout partner (a merchant of record), which handles your payment
          details — we never see your card number.
        </p>
        <p style={{ marginTop: 10 }}>
          Deleting your account: sign in and use Delete Account on your profile page — it
          removes your account and your learning data. If you can&apos;t sign in, email
          HereToHelp@thepreventiondesk.com and we&apos;ll delete it for you.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Terms of use</h2>
        <p>
          <b>Licensed to you alone.</b> Products are licensed for the buyer&apos;s own study
          use (crew packs: one seat per person, as labeled). Purchases are delivered to your
          account library for online study — there are no file downloads of paid products,
          and library items can&apos;t be copied or shared. Please don&apos;t redistribute or
          resell access — every pirated copy is taken from a small business run by working
          professionals. Accounts and library access found shared or redistributed may be
          revoked without refund beyond the standard policy.
        </p>
        <p>
          Study material is educational: it teaches the code, but your adopted code edition
          and your AHJ&apos;s amendments govern your work and your exam.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Refunds</h2>
        <p>
          Our products are delivered to your account library, in full, the moment you open
          them — so refunds work like this: if you bought a guide, exam system, or bundle and
          have not accessed it, email us within 14 days of purchase for a full refund. Once a
          product has been opened, the sale is final — you have the material, and it cannot
          be returned. Our storefront records purchases and access, and we check before
          issuing any refund. Bundles follow the same rule as a whole, with one named
          exception: the EMT Voucher Bundle includes a $104 NREMT exam voucher, and once
          the voucher code is revealed, that $104 portion is non-refundable — NREMT sells
          vouchers as final, non-refundable purchases, so there is no refund for us to
          pass on (the code never expires, so it stays yours for any future attempt). The
          remaining $125 of that bundle follows the standard rule above: a full refund
          within 14 days if the packet was never accessed. Crew packs: unused seats are
          refundable within the same 14-day window; seats that have been accessed are not.
        </p>
        <p>
          Prevention Desk PLUS memberships are prepaid for the term you choose (3, 6, or 12
          months) at a rate locked for that term, and are refundable within 14 days only if
          no member content has been accessed. PLUS is a one-time purchase — there is no
          auto-renewal and no renewal to cancel; access simply runs to the end of the
          paid term.
        </p>
        <p>
          Two exceptions always apply: if a file is broken or unusable, or you were charged
          twice by mistake, we will fix it or refund you in full regardless of access.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Affiliation</h2>
        <p>
          The Prevention Desk is an independent study-material business. It is not
          affiliated with, endorsed by, or sponsored by the International Code Council
          (ICC), the National Fire Protection Association (NFPA), or the National Registry of
          Emergency Medical Technicians (NREMT). Those names and their certification marks
          belong to their respective organizations. All practice questions here are original.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Corrections</h2>
        <p>
          If we publish an error, we fix the product and notify its owners. If you spot one
          first, email{" "}
          <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>{" "}
          — the fastest route.
        </p>
      </section>
    </>
  );
}
