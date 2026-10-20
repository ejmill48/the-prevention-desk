import Link from "next/link";
import type { Metadata } from "next";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import { PRODUCTS, money, productsForCert } from "@/lib/products";
import type { Product } from "@/lib/types";
import BuyButton from "@/components/BuyButton";
import ByobPicker, { type ByobPacket } from "@/components/ByobPicker";
import CrewCalculator from "@/components/CrewCalculator";
import SampleReport from "@/components/SampleReport";
import SampleAutopsy from "@/components/SampleAutopsy";
import AccuracyProof from "@/components/AccuracyProof";
import JoinFreeBand from "@/components/JoinFreeBand";
import CfiPipelineNote from "@/components/CfiPipelineNote";
import SprintWaitlistButton from "@/components/SprintWaitlistButton";

export const metadata: Metadata = {
  title: "Products — The Prevention Desk",
  description:
    "Study guides, exam systems, bundles, PLUS membership terms, crew packs, and the Sprint Challenge. Original questions, source citations, honest pricing.",
};

function ProductCard({ product, accent }: { product: Product; accent?: string }) {
  return (
    <article className={`card ${accent ?? ""}`}>
      <span className="status">{labelFor(product)}</span>
      <h3>{product.name}</h3>
      <p>{product.blurb}</p>
      <ul className="includes">
        {product.includes.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      <p>
        {product.list && <span className="listprice">{money(product.list)}</span>}
        <span className="price">{money(product.price)}</span>
        {product.list && (
          <>
            {" "}
            <span className="save">Save {money(product.list - product.price)}</span>
          </>
        )}
        {product.plusPrice && <span className="plusprice">PLUS members: {money(product.plusPrice)}</span>}
      </p>
      <div style={{ marginTop: 12 }}>
        {product.kind === "sprint" ? (
          <>
            <SprintWaitlistButton />
            <p className="cite" style={{ marginTop: 8 }}>
              First cohort forms at 10 seats — the Sprint is not on sale yet, and nobody is
              charged today. Joining records your Sprint interest on your account — that
              record is the waitlist. Cohort dates are announced to the Desk List first.
            </p>
          </>
        ) : (
          <BuyButton product={product} />
        )}
      </div>
      {product.slug === "fi2-exam-room-kit" && (
        <p style={{ marginTop: 10 }}>
          <Link href="/kit/fi2">See everything inside the Kit →</Link>
        </p>
      )}
      {product.slug === "fi2-exam-room-kit" && (
        <p className="cite" style={{ marginTop: 8 }}>
          Exam booked? Kit. Still climbing? Track. PLUS members: your Career Track price
          is $168.30 — check it before the Kit.
        </p>
      )}
      {product.deliveryNote && (
        <p className="cite" style={{ marginTop: 10 }}>
          {product.deliveryNote}
        </p>
      )}
      {product.refundNote && (
        <p className="cite" style={{ marginTop: 8 }}>
          {product.refundNote}
        </p>
      )}
    </article>
  );
}

function labelFor(p: Product): string {
  switch (p.kind) {
    case "packet":
      return p.slug.endsWith("upgrade") || p.slug === "fi2-guide-upgrade"
        ? "Owner ladder price"
        : "Training packet";
    case "bundle":
      return "Bundle";
    case "plus_term":
      return "PLUS — locked term, rate locked";
    case "crew":
      return "Crew pack";
    case "sprint":
      return "Quarterly cohort";
    case "tool":
      return "Career tool";
  }
}

export default function ProductsPage() {
  const bundles = PRODUCTS.filter(
    (p) => p.kind === "bundle" && !p.slug.startsWith("byob") && !p.gated,
  );
  const byobByCount: Record<number, Product> = Object.fromEntries(
    [2, 3, 4, 5, 6].map((n) => [n, PRODUCTS.find((p) => p.slug === `byob-${n}`)!]),
  );
  const byobPackets: ByobPacket[] = CERT_ORDER.flatMap((slug) =>
    PRODUCTS.filter(
      (p) => p.cert === slug && (p.slug === `${slug}-guide` || p.slug === `${slug}-system`),
    ).map((p) => ({
      slug: p.slug,
      certName: CERTS[slug].short,
      kindLabel: p.slug.endsWith("-guide") ? "Study Guide + Flashcards" : "Exam System",
      price: p.price,
    })),
  );
  const plusTerms = PRODUCTS.filter((p) => p.kind === "plus_term");
  const crewAndSprint = PRODUCTS.filter((p) => p.kind === "crew" || p.kind === "sprint");

  return (
    <>
      <section id="samples">
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>Products</h1>
        <p style={{ marginBottom: 10 }}>
          Approving this as an expense? <Link href="/one-pager">The one-pager</Link> puts the
          whole Desk — what it is, every price, the full refund policy — on a single printable
          page for an employer, training officer, or partner.
        </p>
        <p className="lede">
          Four shelves, stated plainly: free samples on every desk; training packets bought per
          title; bundles that never stack with owner or PLUS prices; and PLUS, the paid practice
          layer, sold in locked terms only. Everything is original, cited, and reviewed by
          working professionals.
        </p>
        <p style={{ maxWidth: 680, marginTop: 12 }}>
          We build the study desk we wished we&apos;d had: original, code-cited prep that
          teaches why every answer is right — so candidates don&apos;t just pass the exam, they
          show up better at the job they were hired to do.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card" style={{ borderLeft: "6px solid var(--ember)" }}>
          <span className="status">Terms, plainly</span>
          <h3 style={{ marginTop: 8 }}>📜 The deal, before the shelf</h3>
          <p>
            <b>Refunds:</b> full refund within 14 days if never accessed; once accessed, the
            sale is final — except a broken file or an accidental double charge, which we
            always fix or refund. One carve-out: on the EMT Voucher Bundle, once the voucher
            code is revealed its $104 is non-refundable (the remaining $125 follows the
            standard rule). <b>Seats:</b> every purchase is licensed to one person — crew
            packs are one seat per named person. <b>PLUS:</b> term-only, paid once, never
            auto-renews. The full policy lives on <Link href="/legal">the Legal page</Link>;
            questions go to <Link href="/help">Help &amp; Contact</Link>.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card" style={{ borderLeft: "6px solid var(--ember)" }}>
          <span className="status">Start here</span>
          <h3>🤔 Not sure where to start?</h3>
          <p>
            <b>Step 1:</b> Play the free 15-question sample on your certification page — two
            minutes, no account to play it. <b>Step 2:</b> Save it and read your diagnostic — it
            names your weakest domain. <b>Step 3:</b> Buy the one packet that fixes it: the Study
            Guide ($59) if you need the teaching, the Exam System ($99) if you learn by testing.
            Start with one packet, not the whole shelf.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <AccuracyProof evidence="inspector" />
      </section>

      <section style={{ paddingTop: 0 }}>
        <p className="eyebrow">Pathways</p>
        <h2>Where each desk sits</h2>
        <p className="lede" style={{ marginBottom: 20 }}>
          Buy for the rung you are on — the ladders show what comes before and after it.
        </p>
        <div className="cards">
          <article className="card acc-ff2">
            <span className="status">Firefighter pathway</span>
            <h3><span aria-hidden="true">🚒</span> The recruit stack</h3>
            <p>
              <Link href="/cert/ff1">Firefighter 1</Link> →{" "}
              <Link href="/cert/ff2">Firefighter 2</Link> →{" "}
              <Link href="/cert/driver-operator">Driver/Operator</Link>{" "}
              <span className="badge">Written bank in development</span> ⚒ — with the rungs academies expect
              alongside them: <Link href="/cert/hazmat-awareness">HazMat Awareness</Link>{" "}
              <span className="badge">Paid packets in development</span>,{" "}
              <Link href="/cert/hazmat-operations">HazMat Operations</Link>{" "}
              <span className="badge">Paid packets in development</span>, and{" "}
              <Link href="/cert/emt">NREMT EMT</Link>.
            </p>
            <p>Free sample · Guide $59 · System $99 on every live rung. ⚒ marks a hands-on practical exam — Driver/Operator&apos;s is a driving course and pumping evolutions.</p>
          </article>
          <article className="card acc-cfi">
            <span className="status">Inspector pathway</span>
            <h3><span aria-hidden="true">🔍</span> The prevention ladder</h3>
            <p>
              <Link href="/cert/fi1">ICC Fire Inspector 1</Link> →{" "}
              <Link href="/cert/fi2">ICC Fire Inspector 2</Link> →{" "}
              <Link href="/cert/cfi">NFPA Certified Fire Inspector</Link> — climbed in order by
              most candidates: Fire Inspector II requires Fire Inspector I certification, while
              the CFI (NFPA 1030) is a separate credential you can sit on a high-school diploma.
            </p>
            <p>Free sample · Guide $59 · System $99 on every live rung.</p>
          </article>
        </div>
      </section>

      {CERT_ORDER.map((slug) => (
        <section key={slug} style={{ paddingTop: 0 }}>
          <h2>
            {CERTS[slug].name}
          </h2>
          <CfiPipelineNote cert={slug} />
          {slug === "ff2" && (
            <p className="lede" style={{ maxWidth: 680, marginBottom: 16 }}>
              <b>This bank is growing:</b> 50 questions today, on the Desk&apos;s standing
              growth path — 150, then 300, 600, and 1,000 — thin spots first, and every
              added question passes the same citation check as the first 50 before it ships.
            </p>
          )}
          <div className="cards">
            {productsForCert(slug).map((p) => (
              <ProductCard key={p.slug} product={p} accent={`acc-${slug}`} />
            ))}
          </div>
          <SampleReport cert={slug} />
          <SampleAutopsy cert={slug} />
        </section>
      ))}

      <section id="plus" style={{ paddingTop: 0 }}>
        <h2>Prevention Desk PLUS</h2>
        <p className="lede" style={{ marginBottom: 18 }}>
          The practice layer: the 50-question Exam Sim — Fire Inspector II, at real Exam 67 pace — the full
          game suite, the
          puzzle and QOTD archives — plus 10% off Guides, Exam Systems, and the Career Track while you&apos;re a member. Terms
          only: pick a length, your rate is locked for the whole term. No monthly plan, no
          auto-renew surprises. Start with the 3-month term — one exam cycle
          for $39. Exam in the next few weeks? Skip PLUS — go straight to the System or
          Track for your desk.
        </p>
        <div className="cards">
          {plusTerms.map((p) => (
            <ProductCard key={p.slug} product={p} accent="acc-ff1" />
          ))}
        </div>
      </section>

      <section id="byob" style={{ paddingTop: 0 }}>
        <p className="eyebrow">Mix &amp; match</p>
        <h2>🧩 Build your own bundle</h2>
        <p className="lede" style={{ marginBottom: 6 }}>
          None of the fixed bundles fit? Pick your own — the more you pick, the more you
          save: <b>any 2 packets for $119 flat</b>, <b>any 3 for $169</b>,{" "}
          <b>any 4 for $219</b>, <b>any 5 for $269</b>, <b>any 6 for $319</b> — Study Guides
          and Exam Systems both count, any certifications. One pricing path per order:
          build-your-own doesn&apos;t stack with the fixed bundles, owner-upgrade prices,
          or PLUS packet prices.
        </p>
        <ByobPicker packets={byobPackets} byCount={byobByCount} />
      </section>



      <section style={{ paddingTop: 0 }}>
        <h2>Bundles &amp; the All-Access Pass</h2>
        <div className="cards">
          {bundles.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      <section id="career-tools" style={{ paddingTop: 0 }}>
        <h2>Career tools</h2>
        <p className="lede" style={{ marginBottom: 20 }}>
          Tools for the hiring process itself — not exam prep.
        </p>
        <div className="cards">
          {PRODUCTS.filter((p) => p.kind === "tool" && !p.gated).map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2 id="crew">Crews &amp; cohorts</h2>
        <p className="lede" style={{ marginBottom: 20 }}>
          One purchase covers the roster: each seat is one person&apos;s own Exam System access —
          any title — assigned by the pack owner, and unused seats refund under the same 14-day
          rule as everything else. The math: $69.00 a seat in the 5-pack, $58.90 a seat in the 10-pack,
          against $99 solo. Training eight? The 10-pack at $589 beats a 5-pack plus three singles
          ($642) — and the two spare seats cover the next hires. One purchase, one itemized
          receipt — a single line for the expense file. Crew 5 and Crew 10 sell right here
          through checkout; bigger rosters, Department All-Titles, Guide-only seats, and
          purchase-order or tax-exempt orders go through a quote instead — we acknowledge
          within 1 business day, send a written itemized quote within 2 business days (5 for
          All-Titles and PO paperwork), and hold the quoted price for 30 days, with quoted
          Exam System seats never worse than the 10-pack&apos;s $58.90 a seat. After any
          purchase, our team sets the pack up with you: you send the roster, seats are bound
          to named people, and seats activate when payment clears. Questions before you
          buy:{" "}
          <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>.
        </p>
        <CrewCalculator />
        <div className="cards">
          {crewAndSprint.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
        <div className="card" id="first-readers" style={{ marginBottom: 18 }}>
          <span className="status">Honest start</span>
          <h3>⭐ Why are there no reviews on this page?</h3>
          <p>
            Because nobody has bought anything yet — this desk is new. The only reviews you will
            ever see here come from real buyers and first readers, labeled as exactly that,
            published with permission. Our First Reader Program puts each new pack in front of a
            small group of working candidates before launch; their straight feedback — good or
            bad — becomes the first reviews, and their corrections ship in the product.
          </p>
        </div>
        <p className="cite" style={{ marginTop: 18 }}>
          <b>Licensed to you alone.</b> Your purchase is for one person&apos;s study — it lands
          in your account library for online study only. No downloads, no sharing, no shared
          logins. (Crew packs: one seat per person, as labeled.)
        </p>
        <p className="cite" style={{ marginTop: 10 }}>
          Refunds, plainly: full refund within 14 days if never
          accessed. Once accessed, the sale is final — you have the material. Broken file or
          accidental double charge? We fix it or refund it, always.
        </p>
        <div className="card" style={{ marginBottom: 18 }}>
          <span className="status">Requests</span>
          <h3>Want to see something added?</h3>
          <p>
            A packet, a desk, a crew size, a training resource we don&apos;t carry yet? Tell
            us. Requests go into the team&apos;s evolution backlog and are reviewed weekly —
            that backlog is where new desks come from.{" "}
            <a href="mailto:HereToHelp@thepreventiondesk.com?subject=Request%3A%20new%20material">
              Request material
            </a>
          </p>
        </div>
        <JoinFreeBand />
      </section>
    </>
  );
}
