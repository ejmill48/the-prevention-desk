import type { Metadata } from "next";
import Link from "next/link";

import BuyButton from "@/components/BuyButton";
import RefundShortForm from "@/components/RefundShortForm";
import DoorRow from "@/components/DoorRow";
import CertCover from "@/components/CertCover";
import { productBySlug } from "@/lib/products";

export const metadata: Metadata = {
  title: "Inside The Jump Bag — Fire Inspector II — The Prevention Desk",
  alternates: { canonical: "/kit/fi2" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/kit/fi2",
    locale: "en_US",
    title: "Inside The Jump Bag — Fire Inspector II — The Prevention Desk",
    description: "The full contents of the Fire Inspector II Jump Bag: the exact-edition books, the Tab & Find plan, the scheduling walkthrough, and the exam-day checklist.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Inside The Jump Bag — Fire Inspector II — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Inside The Jump Bag — Fire Inspector II — The Prevention Desk",
    description: "The full contents of the Fire Inspector II Jump Bag: the exact-edition books, the Tab & Find plan, the scheduling walkthrough, and the exam-day checklist.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Inside The Jump Bag — Fire Inspector II — The Prevention Desk" }],
  },
  description:
    "The full contents of the Fire Inspector II Jump Bag: the exact-edition books, the Tab & Find plan, the scheduling walkthrough, and the exam-day checklist.",
};

/**
 * The Jump Bag's concierge layer (FI-II) — the deliverable itself,
 * shown in full before purchase ("the Desk sells nothing you can't inspect
 * first") and delivered in the buyer's library on purchase. Mirrors the
 * static kit-fi2.html section for section. Amazon links are plain ISBN
 * searches until the Associates tag exists (launch sitting), exactly as
 * generated on the static side; the affiliate disclosure below runs
 * regardless.
 */
export default function KitFi2Page() {
  const kit = productBySlug("fi2-exam-room-kit")!;

  return (
    <>
      <section>      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/products">Products</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Fire Inspector II Jump Bag</span></li>
        </ol>
      </nav>

        <h1>🧰 Inside The Jump Bag — Fire Inspector II</h1>
        {/* Emblem placement P04 (Placement Design §2 map): the Jump Bag tile
            shares the FI-II cover — the production strike, full size. */}
        <CertCover slug="fi2" />
        <p style={{ maxWidth: 680 }}>
          The Jump Bag is the FI-II <b>Study Guide + Flashcards</b> and the <b>Exam System</b>, plus
          this concierge layer. Everything on this page lands in your library when you buy,
          right next to the packets — we show it in full here because the Desk sells nothing you
          can&apos;t inspect first.
        </p>
        <p style={{ maxWidth: 680 }}>
          <b>One desk, deep.</b> The Jump Bag takes a single exam — Exam 67 — all the way from
          bookshelf to exam room. Reaching for two inspector desks instead? The{" "}
          <Link href="/store/bundles#career-track">Career Track ($187)</Link> covers the FI-I + FI-II packets. The
          Kit is deeper; the Track is wider. <b>Exam booked? Kit. Still climbing? Track.</b>{" "}
          The Career Track is $187 for everyone — check it before the Kit.
        </p>
        {/* Q-8 Products Family Conform (Oct 29, 2026; N-2 carried
            from Q-7): the founding stack of record prints where
            founding prices print — this face sells the Kit at its
            founding price, so the stack stands ahead of its buy
            card, verbatim as on /pricing and /membership (label ·
            founding line · founder definition). Print conformance
            of an already-ruled stack — no price figure, tier, or
            term is created or changed here. */}
        <p style={{ maxWidth: 680, marginTop: 14, marginBottom: 0 }}>
          <b>First-Due Pricing</b>
        </p>
        <p style={{ maxWidth: 680, marginTop: 4 }}>
          <b>
            Founding prices — for the founders who join now and grow with us. When
            prices step up, founders keep theirs.
          </b>
        </p>
        <p style={{ maxWidth: 680, marginTop: 8, color: "var(--slate)" }}>
          A founder is a customer whose first completed purchase lands in the founding
          window. The window opens at launch and closes at the earlier of 30 calendar
          days after launch or the 150th completed order in the window. Founder status
          is permanent once earned.
        </p>
        <div className="card acc-fi2" style={{ maxWidth: 760 }}>
          <span className="status">Jump Bag</span>
          <div className="price">$179</div>
          <p>
            One-time purchase — yours permanently. Bundle-class item — one shelf price for
            everyone.
          </p>
          <div style={{ marginTop: 12 }}>
            <BuyButton product={kit} />
          </div>
          <p style={{ marginTop: 12 }}>
            Members drill the Kit&apos;s core mechanic free first: the{" "}
            <a href="/library/starter-10">Timed Code-Lookup Drills — Members Starter 10</a>{" "}
            are on the member shelf, with their door in your library. The Jump Bag is the whole
            system; the Starter 10 is its taste.
          </p>

        </div>
      </section>

      {/* DoorRow (Organization Pass, Oct 21, 2026): the kit's
          numbered rooms get named doors (P12 pattern). */}
      <DoorRow
        label="Inside the Kit"
        doors={[
          { href: "#books", label: "1 · The exact books" },
          { href: "#tab-find", label: "2 · The Tab & Find plan" },
          { href: "#scheduling", label: "3 · The scheduling walkthrough" },
          { href: "#exam-day", label: "4 · The exam-day checklist" },
          { href: "#kit", label: "The Jump Bag" },
        ]}
      />
      <section id="books">
        <h2>📚 1 · The exact books — and only the exact books</h2>
        <p style={{ maxWidth: 680 }}>
          Exam 67 is open book, and you sit it on the <b>2021 or 2024 IFC/IBC
          (candidate&apos;s choice)</b>. This Kit runs the 2021 route — everything the Desk
          teaches is keyed to the 2021 cycle — so the three books below are the 2021 editions.
          Bring a different edition and the section numbers your tabs point to won&apos;t be
          where you expect. These are the three books the Kit is built on:
        </p>
        <div className="cards">
          <div className="card">
            <span className="status">Exam reference</span>
            <h3>2021 International Fire Code® (IFC), softcover</h3>
            <p>
              International Code Council · ICC Store item <b>3400S21</b> · ISBN{" "}
              <b>978-1-60983-959-8</b> · ICC list price <b>$169</b> (checked Oct 17, 2026).
            </p>
            <p>
              <a
                className="btn alt"
                href="https://shop.iccsafe.org/international-codes/ifc-references/2021-international-fire-coder.html"
                rel="noopener noreferrer"
              >
                ICC Store — the publisher&apos;s page
              </a>
            </p>
            <p>
              <a href="https://www.amazon.com/s?k=9781609839598" rel="noopener noreferrer">Find it on Amazon</a>
            </p>
          </div>
          <div className="card">
            <span className="status">Exam reference</span>
            <h3>2021 International Building Code® (IBC), softcover</h3>
            <p>
              International Code Council · ICC Store item <b>3000S21</b> · ISBN{" "}
              <b>978-1-60983-955-0</b> · ICC list price <b>$203</b> (checked Oct 17, 2026).
            </p>
            <p>
              <a className="btn alt" href="https://shop.iccsafe.org/" rel="noopener noreferrer">
                ICC Store
              </a>
            </p>
            <p>
              <a href="https://www.amazon.com/s?k=9781609839550" rel="noopener noreferrer">Find it on Amazon</a>
            </p>
            <p style={{ color: "var(--slate)" }}>
              Street-price honesty: this book trades well under list in the wild — we&apos;ve seen
              it new for under $100. Price-check before you pay list. What matters is the edition
              and the ISBN, not where you buy it.
            </p>
          </div>
          <div className="card">
            <span className="status">Study text</span>
            <h3>Fire Inspection and Code Enforcement, 9th edition</h3>
            <p>
              IFSTA / Fire Protection Publications · IFSTA item <b>36913</b> · ISBN{" "}
              <b>978-0-87939-685-5</b> · <b>$80</b> at ifsta.org (checked Oct 17, 2026).
            </p>
            <p>
              <a
                className="btn alt"
                href="https://www.ifsta.org/shop/fire-inspection-and-code-enforcement-9th-edition/36913"
                rel="noopener noreferrer"
              >
                IFSTA store — the publisher&apos;s page
              </a>
            </p>
            <p>
              <a href="https://www.amazon.com/s?k=9780879396855" rel="noopener noreferrer">Find it on Amazon</a>
            </p>
            <p style={{ color: "var(--slate)" }}>
              The study text for the exam. Note: the book&apos;s own code references run to the
              newest I-Codes. Exam 67 itself is the candidate&apos;s choice of the 2021 or 2024
              editions; this Kit keys its work to the 2021 editions — which is why the Tab
              &amp; Find work below lives in the 2021 IFC/IBC.
            </p>
          </div>
        </div>
        <p style={{ maxWidth: 720 }}>
          <b>Link disclosure:</b> The Amazon links here are plain searches — they carry
          no affiliate tag and earn the Desk nothing. When the Desk&apos;s Amazon
          Associates tag is applied at launch, these links become affiliate links: a buy
          through one would earn a small commission at no extra cost to you. The ICC Store and IFSTA
          links are <b>not</b> affiliate links; they earn us nothing and are here because they are
          the publishers&apos; own stores. Prices above are the publishers&apos; list prices,
          checked October 17, 2026 — confirm the current price at the store before you buy. We
          don&apos;t state Amazon prices because they change constantly.
        </p>
        <p
          style={{
            maxWidth: 720,
            borderLeft: "4px solid var(--ember)",
            padding: "8px 12px",
          }}
        >
          <b>⚠️ Print is what goes into the room.</b> ICC&apos;s test-site rules require
          copyrighted, <b>bound printed</b> references — original binding, three-ring binder, or
          stapled. <b>Photocopies are prohibited.</b> Highlighting and handwritten ink notes are
          allowed; permanently attached tabs are allowed. A digital code subscription or ebook is
          a fine study tool, but it is <b>not</b> an exam-room reference — the only screen in the
          room is the exam&apos;s.
        </p>
      </section>

      <section id="tab-find">
        <h2>🔖 2 · The Tab &amp; Find plan</h2>
        <p style={{ maxWidth: 680 }}>
          Open book doesn&apos;t mean easy — it means the exam is a race to the right section. Two
          passes: <b>chapter tabs first</b> (top edge, every chapter, both code books), then the{" "}
          <b>high-yield section tabs</b> below (side edge). Permanently attached tabs only —
          that&apos;s an ICC rule, not a style choice.
        </p>
        <div className="cards">
          <div className="card">
            <h3>2021 IFC — section tabs</h3>
            <ul className="includes">
              <li>
                <b>Ch. 1 administration:</b> §104.3 right of entry · §105.5/§105.6 permits ·
                §108.2.2 inspections · §112.3 notices of violation · §113.2 stop work orders ·
                §114.2 unsafe buildings
              </li>
              <li>
                <b>§503</b> — fire apparatus access roads
              </li>
              <li>
                <b>Ch. 9:</b> §903 automatic sprinklers · §906 portable extinguishers (tab §906.1
                and §906.4 — the Class K rules live there) · §907 fire alarm and detection
              </li>
              <li>
                <b>Ch. 32</b> — high-piled combustible storage
              </li>
              <li>
                <b>§3504</b> — hot work, with <b>§3504.2.1</b> (the 30-minute fire watch)
              </li>
              <li>
                <b>§2303.2</b> — motor fuel-dispensing disconnect switches
              </li>
              <li>
                <b>§5704.3.2.2</b> — flammable-liquid storage cabinets
              </li>
              <li>
                <b>§5601.2 / §5608.2</b> — fireworks prohibitions and display rules
              </li>
            </ul>
          </div>
          <div className="card">
            <h3>2021 IBC — section tabs</h3>
            <ul className="includes">
              <li>
                <b>Ch. 3</b> — occupancy classifications
              </li>
              <li>
                <b>Table 508.4</b> — mixed-occupancy separations
              </li>
              <li>
                <b>§803.1.2</b> — interior finish classifications
              </li>
              <li>
                <b>Table 1004.5</b> — occupant load factors
              </li>
              <li>
                <b>§1005.3</b> — egress capacity (widths)
              </li>
              <li>
                <b>Table 1006.3.2</b> — stories and exits
              </li>
              <li>
                <b>§1010.2</b> — door operations, with <b>§1010.2.9</b> (panic hardware)
              </li>
              <li>
                <b>§1013.6.1</b> — exit-sign graphics
              </li>
            </ul>
          </div>
          <div className="card">
            <h3>IFSTA, 9th ed. — chapter tabs</h3>
            <p>Tab all 16 chapters; these carry the study weight:</p>
            <ul className="includes">
              <li>
                <b>Ch. 5</b> Occupancy Classifications · <b>Ch. 6</b> Means of Egress
              </li>
              <li>
                <b>Ch. 8</b> Fire Hazard Recognition · <b>Ch. 9</b> Hazardous Materials
              </li>
              <li>
                <b>Ch. 11</b> Water-Based Fire Suppression Systems
              </li>
              <li>
                <b>Ch. 13</b> Fire Detection and Alarm Systems
              </li>
              <li>
                <b>Ch. 16</b> Inspection Procedures
              </li>
            </ul>
          </div>
        </div>
        <p style={{ maxWidth: 680 }}>
          <b>Then drill it:</b> run a timed Exam System exam with the tabbed books open. Every
          miss earns either a new tab or an ink margin note — ink is allowed in the room. By exam
          day your books should look used, because in that room they are your second brain.
        </p>
      </section>

      <section id="scheduling">
        <h2>🗓️ 3 · The scheduling walkthrough — myICC → Pearson VUE / PRONTO</h2>
        <ol style={{ maxWidth: 680 }}>
          <li>
            <b>Hold the prerequisite.</b> Exam 67 requires a current Fire Inspector I
            certification — ICC checks it when you purchase.
          </li>
          <li>
            <b>Create your free myICC account</b> at my.iccsafe.org, using your legal name — it
            must match your government photo ID exactly.
          </li>
          <li>
            <b>Buy Exam 67 in the ICC Store — $320</b> (price verified on the official ICC Store
            product page, Oct 17, 2026). The purchase gives you <b>one year</b> to schedule and
            reschedule.
          </li>
          <li>
            <b>Schedule</b> at a Pearson VUE test center, or take it through ICC PRONTO online
            proctoring, available 24/7.
          </li>
          <li>
            <b>Save your confirmation</b> — and keep the exam-day checklist below with it.
          </li>
        </ol>
        <p>
          <a className="btn alt" href="https://shop.iccsafe.org/fire-inspector-ii.html" rel="noopener noreferrer">
            ICC Store — Exam 67
          </a>{" "}
          <a className="btn alt" href="https://www.pearsonvue.com/icc" rel="noopener noreferrer">
            Pearson VUE — ICC
          </a>{" "}
          <a className="btn alt" href="https://my.iccsafe.org/" rel="noopener noreferrer">
            myICC account
          </a>
        </p>
      </section>

      <section id="exam-day">
        <h2>✅ 4 · The exam-day checklist</h2>
        <p style={{ maxWidth: 680 }}>
          Built from ICC&apos;s published test-site rules — the same rules summarized in the
          print warning above:
        </p>
        <ul style={{ maxWidth: 680 }}>
          <li>
            <span aria-hidden="true">☐</span> Government-issued photo ID — the name matches your exam record <b>exactly</b>.
          </li>
          <li>
            <span aria-hidden="true">☐</span> Your three books, <b>bound print only</b> (original binding, three-ring binder, or
            stapled). No photocopies.
          </li>
          <li><span aria-hidden="true">☐</span> Ink notes and highlighting in the books: allowed. Permanently attached tabs: allowed.</li>
          <li>
            <span aria-hidden="true">☐</span> No electronics besides the exam device — phone and personal items stay outside the
            testing room.
          </li>
          <li><span aria-hidden="true">☐</span> Digital subscriptions and PDFs stay home: study tools, not room references.</li>
          <li>
            <span aria-hidden="true">☐</span> PRONTO candidates: run ICC&apos;s system check and read the online-proctor rules in
            myICC before your slot.
          </li>
        </ul>
        <p style={{ maxWidth: 680 }}>
          And the number that makes this checklist worth reading: if the day goes wrong,{" "}
          <b>the retake costs the same $320 again</b>. Preparation is how you pay the $320 once.
        </p>
      </section>

      <section id="kit">
        <div className="card acc-fi2" style={{ maxWidth: 760 }}>
          <h2>The Jump Bag — Fire Inspector II</h2>
          <div className="price">$179</div>
          <p>
            Study Guide + Flashcards · Exam System · this concierge layer — delivered in your
            account library. One-time purchase, yours permanently — one shelf price for
            everyone.
          </p>
          <div style={{ marginTop: 12 }}>
            <BuyButton product={kit} />
          </div>
          <RefundShortForm style={{ color: "var(--slate)", fontSize: 14, marginTop: 12 }} />
          <p className="cite" style={{ marginTop: 12 }}>
            <b>Licensed to you alone.</b> Your purchase is for one person&apos;s study — it lands
          in your account library for online study only. No downloads, no sharing, no shared
          logins. (Crew packs: one seat per person, as labeled.)
          </p>
        </div>
        <p style={{ marginTop: 22 }}>
          <Link href="/products">← Back to all products</Link>
        </p>
      </section>
    </>
  );
}
