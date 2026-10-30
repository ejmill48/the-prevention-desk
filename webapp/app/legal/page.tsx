import type { Metadata } from "next";
import DoorRow from "@/components/DoorRow";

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
 *
 * Site-Tree Migration (Oct 21, 2026): the About statement folded in below
 * is files/site/about.html's copy, carried VERBATIM (the inventory's H-6
 * rule for public-claims copy: verbatim or not at all — the experience
 * figures are the composed page's own). Route choice named in the
 * migration build record: a fold into this home/legal family rather than
 * a new /about URL — the webapp home already carries the mission text
 * verbatim, and the home page's hero seam is held by the film lane.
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

      {/* DoorRow (Organization Pass, Oct 21, 2026): the stacked documents get named doors;
          the tabbed switcher is a panel item (F-1), not this cure. */}
      <DoorRow
        label="Legal documents"
        doors={[
          { href: "#about", label: "About" },
          { href: "#privacy", label: "Privacy" },
          { href: "#terms", label: "Terms of use" },
          { href: "#refunds", label: "Refunds" },
          { href: "#affiliation", label: "Affiliation" },
          { href: "#corrections", label: "Corrections" },
        ]}
      />
      <section id="about" style={{ paddingTop: 0 }}>
        <h2>About The Prevention Desk</h2>
        <p style={{ maxWidth: 680 }}>
          The Prevention Desk is exam prep from the prevention side of the fire service. It was
          built by fire-service professionals — NFPA and ICC certified fire inspectors and
          instructors with more than 18 years in the fire service, including 14 years teaching
          the job. They came up through the ranks: Firefighter/EMT, Driver/Operator, Acting
          Captain, instructor — and they still work Operations as Firefighter/EMTs. They built
          it because the prep market offered candidates two bad choices: expensive reading
          companions with no real practice, and cheap dumps of recycled questions that teach
          nothing.
        </p>
        <p style={{ maxWidth: 680, marginTop: 10 }}>
          Every Prevention Desk product is written from the code up: original questions, honest
          explanations, and a source citation on every question where a code section or
          standard governs — the code section, the standard, or the clinical guideline
          it was written from. A handful of questions test inspection practice and
          terminology, where no code section governs; those carry no citation rather
          than one we couldn&apos;t stand behind. The goal isn&apos;t just a
          passing score — it&apos;s inspectors who know the code cold when they&apos;re standing
          in front of a building, not a test screen.
        </p>
        <p style={{ maxWidth: 680, marginTop: 10 }}>
          No dumps. No recycled questions. No guaranteed-pass promises. Just prep that makes you
          better at the job after you pass.
        </p>
        <h3 style={{ marginTop: 20 }}>Our mission</h3>
        <p style={{ maxWidth: 680 }}>
          The Prevention Desk helps the fire service train, advance, and learn — exam prep,
          hands-on training, and career support built by working professionals and grounded in
          the code — because training never stops, and looking out for each other is part of the
          job.
        </p>
      </section>

      <section id="privacy" style={{ paddingTop: 0 }}>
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

      <section id="terms" style={{ paddingTop: 0 }}>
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
        <p>
          <b>First-Due Pricing</b>
          <br />
          Founding prices — for the founders who join now and grow with us. When prices step
          up, founders keep theirs.
          <br />
          A founder is a customer whose first completed purchase lands in the founding
          window. The window opens at launch and closes at the earlier of 30 calendar days
          after launch or the 150th completed order in the window; founder status attaches
          to the customer and is permanent once earned. Founders keep the founding owner
          prices for as long as they remain customers, and may renew PLUS once at the
          founding rate for their term.
          Crew and Bureau seats bought in the window hold the founding seat rate for the
          initial term and the first renewal; from the second renewal those seats move to
          the then-current list price, with notice before the renewal invoices.
        </p>
      </section>

      <section id="refunds" style={{ paddingTop: 0 }}>
        <h2>Refunds</h2>
        <p>
          Our products are delivered to your account library, in full, the moment you open
          them — so every refund is figured by one rule: your refund is what you paid
          minus the straight purchase price of what you keep — never less than $0, and
          never more than you paid. If you bought a guide, exam system, or bundle and
          have not accessed it, email us within 7 days of purchase for a full refund —
          you keep nothing, so the whole price comes back. Anything you do keep is
          priced at what it costs bought straight, and that amount comes out of the
          refund: what you keep costs exactly what it costs bought straight, so no
          refund ever leaves it cheaper. Our storefront records purchases and access,
          and we check before issuing any refund. Bundles follow the same rule as a
          whole, with one named
          exception: the EMT Voucher Bundle includes a $104 NREMT exam voucher, and once
          the voucher code is revealed, that $104 portion is non-refundable — NREMT sells
          vouchers as final, non-refundable purchases, so there is no refund for us to
          pass on (the code never expires, so it stays yours for any future attempt). The
          remaining $125 of that bundle follows the standard rule above: a full refund
          within 7 days if the packet was never accessed. Crew packs: unused seats are
          refundable within the same 7-day window; seats that have been accessed are not.
          One fairness rule on crew refunds: if you refund part of a pack, the seats you
          keep are repriced to what they would have cost bought straight, and your refund
          is what you paid minus the repriced seats. Example: buy the 10-pack for $589,
          refund five unused seats, and the five you keep price at the 5-pack rate —
          $345 — so the refund is $244. Five seats cost $345 however you get there;
          nobody refunds their way into big-pack pricing on a smaller crew.
        </p>
        <p>
          Prevention Desk PLUS memberships are prepaid for the term you choose (3, 6, or 12
          months) at a rate locked for that term, and are refundable within 7 days only if
          no member content has been accessed. PLUS is a one-time purchase — there is no
          auto-renewal and no renewal to cancel; access simply runs to the end of the
          paid term.
        </p>
        <p>
          <b>Pass, or your access extends until you do.</b> PLUS is bought against an exam date,
          and exam dates move. If your paid term is ending and your exam is still ahead of
          you — or you have sat it and it did not go your way — your access extends once,
          free. Show us the booking or the score report: your term extends to your exam
          date plus 30 days, up to 90 extra days in all. The extension can be claimed
          once, and it is void if the booking it rests on is cancelled. An extension is
          time, not money: taking it does not use up or change any other right in this
          policy, and it never stacks with a refund or becomes a credit. This promise is
          personal to PLUS members — crew and department plans are not part of it.
        </p>
        <p>
          Owner-priced upgrades are priced for owners. If you refund the product that
          qualified you for an owner price, anything you keep that was bought at that
          owner price is repriced to its full price, and the difference comes out of the
          refund. Example: refund a Study Guide after adding its Exam System at the
          owner price, and the System reprices to $99 — the refund is the guide&apos;s
          $59 minus the difference between the owner price paid and $99. What you keep
          costs exactly what it costs bought straight.
        </p>
        <p>
          <b>If we retire a product and remove access to it.</b> Retiring a product is our
          decision, not yours — so its cost is ours, not yours. We will tell you in
          writing at least 90 days before access is removed, and before removal you can
          export your records: your results and progress are yours to take with you. When
          access is removed, we refund the full amount you paid for that product,
          automatically — you do not have to ask, and it does not matter whether you
          accessed it or how long ago you bought it. If the product came inside a bundle
          or All-Access, the refund is that product&apos;s straight purchase price, in full —
          the same straight price the formula above uses — and nothing else you keep is
          repriced because of it. This is the one refund the formula does not figure: the
          formula prices what you keep, and a product we remove is not something you keep.
        </p>
        <p>
          Two exceptions always apply: if a file is broken or unusable, or you were charged
          twice by mistake, we will fix it or refund you in full regardless of access.
        </p>
      </section>

      <section id="affiliation" style={{ paddingTop: 0 }}>
        <h2>Affiliation</h2>
        <p>
          The Prevention Desk is an independent study-material business. It is not
          affiliated with, endorsed by, or sponsored by the International Code Council
          (ICC), the National Fire Protection Association (NFPA), or the National Registry of
          Emergency Medical Technicians (NREMT). Those names and their certification marks
          belong to their respective organizations. All practice questions here are original.
        </p>
      </section>

      <section id="corrections" style={{ paddingTop: 0 }}>
        <h2>Corrections</h2>
        <p>
          If we publish an error, we fix the product and notify its owners. If you spot one
          first, email{" "}
          <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>{" "}
          — the fastest route.
        </p>
        {/* Dump-vs.-Desk door (Run #41, Oct 26, 2026): the comparison
            page's NAMED HOME is beside the corrections/trust surfaces;
            this section is that home — the page doors from here and
            doors back to #corrections. */}
        <p style={{ marginTop: 10 }}>
          How cited, current prep compares with a file of reproduced exam questions —
          the checkable facts, the exam bodies&apos; own rules, and this Desk&apos;s
          answers:{" "}
          <a className="doorlink" href="/dump-vs-desk">
            Exam dumps vs. the Desk →
          </a>
        </p>
        {/* Corrections log + policy doors (Proof-Artifact Wave 1,
            Artifact D, Oct 26, 2026): the public log's NAMED HOME is
            beside the corrections/trust surfaces — this section. The
            log renders from the corrections register of record; the
            policy page carries Annex A, passed Oct 25, 2026. */}
        <p style={{ marginTop: 10 }}>
          Every correction on the Desk&apos;s record, published — the date, the item,
          what was wrong, what changed:{" "}
          <a className="doorlink" href="/corrections">
            Corrections log →
          </a>{" "}
          The promises behind it:{" "}
          <a className="doorlink" href="/corrections-policy">
            Corrections policy →
          </a>
        </p>
      </section>
    </>
  );
}
