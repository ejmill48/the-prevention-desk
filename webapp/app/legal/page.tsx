import type { Metadata } from "next";
import DoorRow from "@/components/DoorRow";
import LegalDoorSync from "@/components/LegalDoorSync";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { GATE_COOKIE } from "@/lib/gate";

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
 *
 * DOORS CONFORM (Nov 12, 2026 — Eric's sweep order; CD's pattern
 * instrument, Part I §3, THE DISCLOSURE STACK): the stacked
 * sections below are now a menu of instrument doors — one native
 * details per instrument in the roomdoor form (the Training
 * Division conform's species): the instrument's own h2 as the
 * headline, one gist line, the WHOLE text behind the door, the
 * doors grouped under one name so one opens at a time. STRUCTURE
 * ONLY: no word of any instrument's text is edited, condensed,
 * or summarized by this conform — every clause stands verbatim
 * behind its door, and the build record carries the clause
 * census (served text before == after). The DoorRow above stays
 * the menu; LegalDoorSync opens the door a fragment names.
 */
function InstrumentDoor({
  id,
  headline,
  gist,
  children,
}: {
  id: string;
  headline: string;
  gist: string;
  children: ReactNode;
}) {
  return (
    <details id={id} className="roomdoor legaldoor" name="legal-instruments">
      <summary>
        <h2>{headline}</h2>
        <p className="roomdoor-topics">{gist}</p>
        <span className="roomdoor-chevron" aria-hidden="true">
          ↓
        </span>
      </summary>
      <div className="roomdoor-body">{children}</div>
    </details>
  );
}

function LegalPageFace() {
  return (
    <div className="cnt">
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
          { href: "#edition-control", label: "Edition control" },
        ]}
      />
      <LegalDoorSync />
      <section style={{ paddingTop: 0 }} aria-label="The legal documents, whole">
      <InstrumentDoor
        id="about"
        headline="About The Prevention Desk"
        gist="What the Desk is, who built it, and the mission."
      >
        <p style={{ maxWidth: 680 }}>
          The Prevention Desk is exam prep from the prevention side of the fire service. It was
          built by a fire-service professional — an NFPA and ICC certified fire inspector and
          instructor with more than 18 years in the fire service, including 14 years teaching
          the job. He came up through the ranks: Firefighter/EMT, Driver/Operator, Acting
          Captain, instructor — and still works Operations as a Firefighter/EMT. He built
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
          the code — and looking out for each other is part of the
          job.
        </p>
      </InstrumentDoor>

      <InstrumentDoor
        id="privacy"
        headline="Privacy — the short version"
        gist="What we collect, what we never do with it, and how to delete your account."
      >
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
      </InstrumentDoor>

      <InstrumentDoor
        id="terms"
        headline="Terms of use"
        gist="The agreement for everything you buy or use here — the license, and the founding prices."
      >
        {/* PADDLE OPTION A (Nov 11, 2026 — Eric's ruling via the
            seat): the Terms name the proprietor — the document's
            party line, seated once, here at the head of the terms.
            No other section of this page moves with it. */}
        <p>
          The Prevention Desk is operated by <b>Eric James Miller</b>, sole proprietor.
          These terms are the agreement between you and the Desk for everything you buy
          or use here.
        </p>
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
      </InstrumentDoor>

      <InstrumentDoor
        id="refunds"
        headline="Refunds"
        gist="One case, one formula — a purchase never accessed — and the promises that stand outside it."
      >
        <p>
          Refunds exist in one case: a purchase that was never accessed. If you bought a
          guide, exam system, or bundle and have not downloaded or accessed it, email us
          within 7 days of purchase for a refund. Once a product has been downloaded or
          accessed, the sale is final — no refund applies, whatever the formula below
          would figure. Inside that never-accessed case, every refund is figured by one
          rule: your refund is what you paid minus the straight purchase price of what
          you keep — never less than $0, and never more than you paid. When nothing was
          accessed, you keep nothing, so the whole price comes back. Anything you do keep
          is priced at what it costs bought straight, and that amount comes out of the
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
          refundable within the same 7-day window; seats that have been accessed are not,
          and once a seat is accessed the sale of that seat is final. One fairness rule
          on crew refunds, inside that same never-accessed case: if you refund part of a
          pack, the seats you keep are repriced to what they would have cost bought
          straight, and your refund is what you paid minus the repriced seats. Example:
          buy the 10-pack for $589, refund five unused seats, and the five you keep price
          at the 5-pack rate — $345 — so the refund is $244. Five seats cost $345 however
          you get there; nobody refunds their way into big-pack pricing on a smaller crew.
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
          Owner-priced upgrades are priced for owners. This limb lives inside the same
          never-accessed case: if you refund the product that qualified you for an owner
          price — a refund that exists only while the qualifying product was never
          accessed — anything you keep that was bought at that owner price is repriced
          to its full price, and the difference comes out of the refund. Example: refund
          a Study Guide you never accessed after adding its Exam System at the owner
          price, and the System reprices to its full price ($99 — $109 on Firefighter I
          and EMT) — the refund is the guide&apos;s $59
          minus the difference between the owner price paid and that full price. What you keep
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
          the same straight price the never-accessed formula uses — and nothing else you
          keep is repriced because of it. This refund stands outside that formula
          entirely: the formula prices what you keep inside the never-accessed case, and
          a product we remove is not something you keep.
        </p>
        <p>
          Two exceptions always apply: if a file is broken or unusable, or you were charged
          twice by mistake, we will fix it or refund you in full regardless of access.
        </p>
      </InstrumentDoor>

      <InstrumentDoor
        id="affiliation"
        headline="Affiliation"
        gist="Independent — not affiliated with, endorsed by, or sponsored by the ICC, NFPA, or NREMT."
      >
        <p>
          The Prevention Desk is an independent study-material business. It is not
          affiliated with, endorsed by, or sponsored by the International Code Council
          (ICC), the National Fire Protection Association (NFPA), or the National Registry of
          Emergency Medical Technicians (NREMT). Those names and their certification marks
          belong to their respective organizations. All practice questions here are original.
        </p>
      </InstrumentDoor>

      {/* Correction & Challenge Policy — ADOPTED WHOLE (Eric, Nov 3, 2026,
          20:25 PST, options tap): the policy text in this section is the
          adopted text VERBATIM (files/Research Innovation Growth
          Division - DRAFT Policy - Correction and Challenge -
          2026-11-03.md, ADOPTED WHOLE block — adopted as drafted with
          the D6 conform, the vocabulary mapping standing, and both
          categories NAMED into "What counts as a content error" at
          adoption). This slot is the adoption's own carriage (the next
          composition's register, by name) — expressly NOT a solo policy
          touch and not a member of the Sitting's named policy-touch
          set; no other section of this page moves with it. It
          supersedes this section's former short corrections paragraph
          (email-as-route); the section's door paragraphs below stand
          unchanged. */}
      <InstrumentDoor
        id="corrections"
        headline="Correction & Challenge Policy"
        gist="What counts as a content error, how to report one, and the public Corrections Register."
      >
        <p>
          The Prevention Desk teaches to published standards and textbooks. If something we
          teach is wrong, we want to know — and we want the fix on the public record.
        </p>
        <h3 style={{ marginTop: 20 }}>What counts as a content error</h3>
        <ul>
          <li>
            A question whose keyed answer is wrong, or whose explanation teaches something
            the source does not say
          </li>
          <li>
            A citation that points to the wrong section, the wrong edition, or a source
            that does not carry the claim
          </li>
          <li>
            Material that teaches a superseded edition of a standard as if it were current
          </li>
          <li>
            A broken or wrong reference — a link, page, or section that does not lead where
            the material says it leads
          </li>
          <li>
            An accessibility barrier — something in the material that keeps a learner from
            reaching or using it
          </li>
          <li>
            An integrity concern — something that compromises the material itself, such as
            content that is copied, misattributed, or not what it claims to be
          </li>
        </ul>
        <p style={{ marginTop: 10 }}>
          Disagreement with a teaching approach is not a content error, but it is still
          worth sending — challenges that do not sustain as errors are logged with the
          reason, and the log is public.
        </p>
        <h3 style={{ marginTop: 20 }}>How to report</h3>
        <p>
          Use <strong>Report a Content Error</strong> (in the product, and on the
          Corrections page). Tell us:
        </p>
        <ul>
          <li>The product and, if you can, the specific item</li>
          <li>What you believe is wrong</li>
          <li>The source you are reading from, if you have one</li>
          <li>An email address — so we can send you the outcome of the check</li>
        </ul>
        <p style={{ marginTop: 10 }}>You do not need to be a member to report an error.</p>
        <h3 style={{ marginTop: 20 }}>What happens to a report</h3>
        <p>
          <strong>A report opens a check. It never changes content by itself.</strong>
        </p>
        <p style={{ marginTop: 10 }}>
          Every report is checked against the source of record — the standard, textbook,
          or document the material is keyed to — by someone other than the person who
          wrote the material. There are three outcomes:
        </p>
        <ul>
          <li>
            <strong>Corrected</strong> — the source confirms the error. The material is
            fixed, and the correction is entered in the Corrections Register.
          </li>
          <li>
            <strong>Clarified</strong> — the material was accurate but misleading. The
            explanation is improved, and the clarification is entered in the Register.
          </li>
          <li>
            <strong>Not sustained</strong> — the source supports the material as written.
            The report and the reason are logged.
          </li>
        </ul>
        <p style={{ marginTop: 10 }}>
          <strong>Whatever the outcome, you will hear it.</strong> Every reporter gets one
          short note with the outcome of the check — including when the outcome is no
          change — with the reason in plain language.
        </p>
        <p style={{ marginTop: 10 }}>
          If a confirmed error appeared in something you studied or were scored on, say so
          in your report. Confirmed errors are corrected for everyone, and the Register
          shows what changed and when.
        </p>
        <h3 style={{ marginTop: 20 }}>The Corrections Register</h3>
        <p>
          The Register is public, on the Corrections page, beside the Challenge Log. Every
          confirmed correction and clarification is appended with its date and its reason.{" "}
          <strong>Entries are never erased and originals are never quietly rewritten</strong>{" "}
          — if a Register entry itself is ever corrected, the correction is appended below
          it, with its own date and reason.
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
            Corrections →
          </a>{" "}
          The promises behind it:{" "}
          <a className="doorlink" href="/corrections-policy">
            Corrections policy →
          </a>
        </p>
      </InstrumentDoor>

      {/* Edition-Control & Update Policy — ADOPTED WHOLE (Eric, Nov 4,
          2026): the policy text in this section is the adopted text
          VERBATIM (files/Research Innovation Growth Division - DRAFT
          Policy - Edition Control and Updates - 2026-11-03.md, ADOPTED
          — Policy of Record: the QA-verified draft adopted with A7's
          dated-note form as the whole retention position at §4, A4 at
          §2 — re-verified or held, no grace period — and the FI-I
          edition-tab model at §5). Decision (3) is a build fence: no
          public notice cadence is adopted — the policy's silence on
          cadence is deliberate policy, per Eric's verbatim inscription
          in the source's adoption block, and no cadence language is
          added here. Placement: /legal, beside the Correction &
          Challenge Policy, as proposed at drafting; the source's
          adoption block and closing colophon do not print — only the
          policy body slots. No other section of this page moves
          with it. */}
      <InstrumentDoor
        id="edition-control"
        headline="Edition-Control & Update Policy"
        gist="Every product names the edition it teaches to — and what happens when that basis moves."
      >
        <p>
          Fire service exams test to named editions of named standards. Training that does
          not say which edition it teaches to is training you cannot trust at the exam door.
          Ours says.
        </p>
        <h3 style={{ marginTop: 20 }}>1. Every product names its basis</h3>
        <p>Each Prevention Desk product states, on its face:</p>
        <ul>
          <li>
            The standard or text it teaches to, <strong>with its edition</strong> (for
            example: NFPA 1010 (2024) · NFPA 1030 (2024) · IFSTA{" "}
            <em>Essentials of Fire Fighting</em>, 8th edition · the ICC code cycle named on
            the product)
          </li>
          <li>The date of the product&apos;s last content review against that basis</li>
        </ul>
        <p style={{ marginTop: 10 }}>
          If a product&apos;s basis changes, its face changes with it. A product never
          silently changes the edition it teaches to under the same name.
        </p>
        <h3 style={{ marginTop: 20 }}>2. What triggers an update</h3>
        <ul>
          <li>
            A governing standard or text publishes a new edition, and the exam basis moves
            to it
          </li>
          <li>An error is confirmed through the Correction &amp; Challenge process</li>
          <li>
            The publisher or issuing body corrects or withdraws source material we rely on
          </li>
        </ul>
        <p style={{ marginTop: 10 }}>
          When an edition changes, every question that cites the superseded edition is
          re-verified against the new edition — or held out of service — before it is
          served as current. There is no grace period.
        </p>
        <h3 style={{ marginTop: 20 }}>3. How updates land</h3>
        <p>
          Updated material goes through the same verification as new material before it
          replaces what members study. Confirmed corrections are entered in the public
          Corrections Register with their date and reason; the Register entry names the
          edition the correction applies to.
        </p>
        <h3 style={{ marginTop: 20 }}>4. Superseded editions</h3>
        <p>
          When a product moves to a new edition of its basis, the superseded version is
          labeled with the edition it taught to. Material is never re-labeled as
          current-edition teaching when it is not. Corrections appear as a dated note on
          the item corrected; superseded versions are not kept as a readable archive.
        </p>
        <h3 style={{ marginTop: 20 }}>5. Exam cycles</h3>
        <p>
          Where an exam is offered against more than one edition or code cycle, the product
          names which one it prepares you for. Preparing for a specific sitting means
          preparing to that sitting&apos;s basis — check the product&apos;s face against
          your exam&apos;s published basis before you study. Where a product presents two
          editions side-by-side — as our Fire Inspector I material does, 2021 and 2024
          under your own edition tab — each is labeled, the choice is yours, and the
          edition named on the product&apos;s face is the default.
        </p>
      </InstrumentDoor>
      </section>
    </div>
  );
}

/* B-0b GATE WRAPPER (Eric's ruling, Nov 8, 2026): this face
   stood publicly readable while the estate is gated — the
   platform served its prerendered file to cookie-less visitors
   without the proxy running (Gap Hunt B-0). The wrapper puts
   the whole face behind a request-time child that reads the
   gate cookie, so the response is per-request, is marked
   private / no-store by the proxy's cure mark, and the gate
   stands in front of the face. The face's content is
   unchanged. */
async function LegalPageGate() {
  await connection();
  (await cookies()).get(GATE_COOKIE);
  return <LegalPageFace />;
}

export default function LegalPage() {
  return (
    <Suspense fallback={<p className="lede">Hold on…</p>}>
      <LegalPageGate />
    </Suspense>
  );
}
