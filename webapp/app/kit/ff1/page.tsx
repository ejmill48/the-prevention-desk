import type { Metadata } from "next";
import Link from "next/link";

import BuyButton from "@/components/BuyButton";
import RefundShortForm from "@/components/RefundShortForm";
import DoorRow from "@/components/DoorRow";
import CertCover from "@/components/CertCover";
import { productBySlug } from "@/lib/products";

export const metadata: Metadata = {
  title: "Inside The Jump Bag — Firefighter I — The Prevention Desk",
  alternates: { canonical: "/kit/ff1" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/kit/ff1",
    locale: "en_US",
    title: "Inside The Jump Bag — Firefighter I — The Prevention Desk",
    description: "The full contents of the Firefighter I Jump Bag: the exact-edition materials, the Find-your-testing-authority walkthrough, the JPR study map, and the written + skills-day checklist.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Inside The Jump Bag — Firefighter I — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Inside The Jump Bag — Firefighter I — The Prevention Desk",
    description: "The full contents of the Firefighter I Jump Bag: the exact-edition materials, the Find-your-testing-authority walkthrough, the JPR study map, and the written + skills-day checklist.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Inside The Jump Bag — Firefighter I — The Prevention Desk" }],
  },
  description:
    "The full contents of the Firefighter I Jump Bag: the exact-edition materials, the Find-your-testing-authority walkthrough, the JPR study map, and the written + skills-day checklist.",
};

/**
 * The Jump Bag's concierge layer (FF-I) — the deliverable itself,
 * shown in full before purchase ("the Desk sells nothing you can't inspect
 * first") and delivered in the buyer's library on purchase. Mirrors the
 * static kit-ff1.html section for section. The Amazon link is a title
 * search until the Associates tag exists (launch sitting), exactly as
 * generated on the static side; the affiliate disclosure below runs
 * regardless. No prices or fees are printed for the materials or the
 * testing: none were verified for this desk, and academy/state fees are
 * set locally.
 */
export default function KitFf1Page() {
  const kit = productBySlug("ff1-exam-room-kit")!;

  return (
    <>
      <section>      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/products">Products</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Firefighter I Jump Bag</span></li>
        </ol>
      </nav>

        <h1>🧰 Inside The Jump Bag — Firefighter I</h1>
        {/* Emblem placement P04 (Placement Design §2 map): the Jump Bag tile
            shares the FF-I cover — "The Curb," full size. */}
        <CertCover slug="ff1" />
        <p style={{ maxWidth: 680 }}>
          The Jump Bag is the FF-I <b>Study Guide + Flashcards</b> and the <b>Exam System</b>, plus
          this concierge layer. Everything on this page lands in your library when you buy,
          right next to the packets — we show it in full here because the Desk sells nothing you
          can&apos;t inspect first.
        </p>
        <p style={{ maxWidth: 680 }}>
          <b>One desk, deep.</b> The Jump Bag takes a single credential — Firefighter I — all the way
          from bookshelf to test day: the written exam and the skills stations. Reaching for the
          whole shelf instead? <Link href="/store/all-access#all-access">All-Access ($499)</Link> covers every desk.
          The Jump Bag is deeper on this one; the Pass is wider.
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
        <div className="card acc-ff1" style={{ maxWidth: 760 }}>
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
          { href: "#materials", label: "1 · The exact materials" },
          { href: "#authority", label: "2 · Find your testing authority" },
          { href: "#study-map", label: "3 · The JPR study map" },
          { href: "#test-day", label: "4 · Test day" },
          { href: "#kit", label: "The Jump Bag" },
        ]}
      />
      <section id="materials">
        <h2>📚 1 · The exact materials — edition is the whole point</h2>
        <p style={{ maxWidth: 680 }}>
          Firefighter I is taught from one academy text and one standard — and the standard has
          two layers, so this page names both. Washington certifies Firefighter I to{" "}
          <b>NFPA 1010 (2024), Chapter 6</b> — the standard that consolidated the firefighter
          standards, NFPA 1001 among them, and the one the current academy text is written to.
          Its published skills packet still prints the old 1001 numbering — the packet, not the
          basis you will be tested against. This Kit is built for the basis you will actually
          sit: its study map pairs every Chapter 6 area with the Essentials topics and with
          Washington&apos;s packet, so the edition question never steers you wrong.
        </p>
        <div className="cards">
          <div className="card">
            <span className="status">The academy text</span>
            <h3>Essentials of Fire Fighting, 8th edition</h3>
            <p>
              IFSTA / Fire Protection Publications — the standard academy textbook, written to
              the NFPA 1010 (2024) Chapter 6 (Firefighter I) and Chapter 7 (Firefighter II) job
              performance requirements. <b>Edition check:</b> the 7th edition teaches NFPA 1001
              (2019) — the predecessor standard, so it is not a dead book; the 8th edition is
              the current text, written to the standard Washington certifies to,
              NFPA 1010 (2024). If a listing doesn&apos;t say 8th edition, it isn&apos;t the
              current text.
            </p>
            <p>
              <a className="btn alt" href="https://www.ifsta.org/" rel="noopener noreferrer">
                IFSTA — the publisher&apos;s store
              </a>
            </p>
            <p>
              <a href="https://www.amazon.com/s?k=Essentials+of+Fire+Fighting+8th+edition+IFSTA" rel="noopener noreferrer">
                Find it on Amazon
              </a>
            </p>
            <p style={{ color: "var(--slate)" }}>
              We don&apos;t print a price: it moves between sellers and formats, and many
              academies bundle the book into tuition. What matters is the edition — check the
              publisher&apos;s store for the current figure.
            </p>
          </div>
          <div className="card">
            <span className="status">The standard itself</span>
            <h3>NFPA 1010 (2024), Chapter 6</h3>
            <p>
              The job performance requirements in NFPA&apos;s consolidated successor standard —
              the list this Desk&apos;s bank is organized by, area for area. Washington&apos;s
              certification is keyed to NFPA 1010 (2024); its skills packet still prints the
              predecessor&apos;s numbering — the packet card below is the document your skills
              stations are built from. NFPA posts its
              standards for free read-only viewing on its site; an hour with Chapter 6 tells you
              exactly what &quot;ready&quot; means.
            </p>
            <p>
              <a className="btn alt" href="https://www.nfpa.org/" rel="noopener noreferrer">
                NFPA — read the standard online
              </a>
            </p>
          </div>
          <div className="card">
            <span className="status">Your program&apos;s packet</span>
            <h3>Your academy&apos;s own skills sheets</h3>
            <p>
              Most academies and state programs hand you JPR checklists or a skills packet of
              their own — the exact stations, in the exact order, with the exact pass marks. If
              your program&apos;s packet names a different text edition or adds state content,{" "}
              <b>that packet outranks any list, including this one</b>. Bring it to your study
              sessions and study against it.
            </p>
          </div>
        </div>
        <p style={{ maxWidth: 720 }}>
          <b>Link disclosure:</b> The Amazon link on this page is a plain search today — it
          carries no affiliate tag and earns the Desk nothing. When the Desk&apos;s Amazon
          Associates tag is applied at launch, that link becomes an affiliate link: a buy
          through it would earn a small commission at no extra cost to you, and this
          disclosure will say so plainly. The IFSTA and NFPA
          links are <b>not</b> affiliate links; they earn us nothing and are here because they
          are the publishers&apos; own sites.
        </p>
        <p
          style={{
            maxWidth: 720,
            borderLeft: "4px solid var(--ember)",
            padding: "8px 12px",
          }}
        >
          <b>No book goes into the room with you.</b> Unlike the open-book ICC inspector exams,
          Firefighter I testing follows your academy&apos;s rules — most written exams are closed
          book, and the skills stations are hands, not pages. The book work happens here, before
          test day; §4 below is how the day itself runs.
        </p>
      </section>

      <section id="authority">
        <h2>🧭 2 · Find your testing authority — there is no national ticket</h2>
        <p style={{ maxWidth: 680 }}>
          <b>Read this first, because it saves you money:</b> there is{" "}
          <b>no national Firefighter I exam, ticket, or testing company</b>. Nobody — not us, not
          anyone — can sell you a seat at &quot;the FF-I exam,&quot; because it doesn&apos;t
          exist as a single exam. Firefighter I certification is issued through your state and
          academy system. Anyone offering to sell you a national FF-I ticket is selling something
          that isn&apos;t real.
        </p>
        <ol style={{ maxWidth: 680 }}>
          <li>
            <b>Your state fire marshal&apos;s office / state fire academy</b> accredits the
            programs, sets the testing rules, and records your certification. That office is your
            testing authority — find it first (your state&apos;s fire marshal or fire training
            academy pages carry the program list).
          </li>
          <li>
            <b>Two doors in:</b> an approved academy or college fire program, or a department
            hiring process that runs its own academy. Enrollment is the entry — there is no
            walk-in registration.
          </li>
          <li>
            <b>IFSAC / Pro Board:</b> many states certify through one of these accreditation
            systems, and the seal matters if you later move your certification across state
            lines. Ask which seal your program issues.
          </li>
          <li>
            <b>Ask your authority five questions</b> before you study a page: (1) Which standard
            and edition — NFPA 1010 Chapter 6, or still NFPA 1001 (2019)? (2) What does the
            written exam look like — length, format, who writes it? (3) Which skills stations
            will I be tested on? (4) What are the retake rules if a station or the written goes
            wrong? (5) Does my certification carry an IFSAC or Pro Board seal?
          </li>
          <li>
            <b>Dates and fees are local</b> — set by your academy and state, which is why this
            page prints none. Your program&apos;s office has the real numbers; anything printed
            here would be a guess wearing a uniform.
          </li>
        </ol>
      </section>

      <section id="study-map">
        <h2>🗺️ 3 · The JPR study map — Essentials topics ↔ NFPA 1010 Chapter 6 ↔ this bank</h2>
        <p style={{ maxWidth: 680 }}>
          Thirteen areas, one map. The left column is the NFPA 1010 Chapter 6 area and how many
          of this bank&apos;s questions drill it; the right is where it lives in{" "}
          <i>Essentials of Fire Fighting</i> (8th ed.). Match by chapter title in your copy&apos;s
          table of contents — the 8th edition reorganized its chapters, and IFSTA keys each
          chapter to the JPRs it covers. The workflow: take an Exam System run, read the
          weak-spot report, open the mapped Essentials topics for your weakest area, then
          re-run.
        </p>
        <div className="cards">
          <div className="card">
            <h3>Area 1 — Organization &amp; Communication</h3>
            <p>
              Essentials: the fire service orientation and fire department communications topics
              — the department, the incident command system, and how the radio stays disciplined.
            </p>
          </div>
          <div className="card">
            <h3>Area 2 — Fire Behavior</h3>
            <p>Essentials: fire dynamics / fire behavior — how fire starts, grows, and moves through a compartment.</p>
          </div>
          <div className="card">
            <h3>Area 3 — Building Construction</h3>
            <p>Essentials: building construction — the five types, structural members, and what fire does to each.</p>
          </div>
          <div className="card">
            <h3>Area 4 — PPE &amp; SCBA</h3>
            <p>Essentials: firefighter personal protective equipment, including SCBA — donning, limitations, and air discipline.</p>
          </div>
          <div className="card">
            <h3>Area 5 — Ladders</h3>
            <p>Essentials: ground ladders — carries, raises, placement, and climbing.</p>
          </div>
          <div className="card">
            <h3>Area 6 — Hose, Water Supply &amp; Fire Streams</h3>
            <p>
              Essentials: water supply, fire hose, and hose operations &amp; streams — the biggest
              single block of the bank, because it is the biggest block of the job.
            </p>
          </div>
          <div className="card">
            <h3>Area 7 — Ventilation</h3>
            <p>Essentials: tactical ventilation — horizontal, vertical, and mechanical, coordinated with the attack.</p>
          </div>
          <div className="card">
            <h3>Area 8 — Search &amp; Rescue</h3>
            <p>Essentials: structural search and rescue — primary and secondary searches, victim removal, and rescuer survival.</p>
          </div>
          <div className="card">
            <h3>Area 9 — Fire Suppression, Overhaul &amp; Salvage</h3>
            <p>Essentials: fire suppression / fire control, plus overhaul, property conservation (salvage), and scene preservation.</p>
          </div>
          <div className="card">
            <h3>Area 10 — Forcible Entry Basics</h3>
            <p>Essentials: forcible entry — tools, doors, locks, and through-the-lock technique.</p>
          </div>
          <div className="card">
            <h3>Area 11 — Ropes &amp; Knots</h3>
            <p>Essentials: ropes and knots — the working knots, hoisting, and rope care.</p>
          </div>
          <div className="card">
            <h3>Area 12 — Hazardous Materials Awareness Interface</h3>
            <p>Essentials: the hazardous materials awareness topics — recognizing the incident, protecting yourself, isolating, and notifying.</p>
          </div>
          <div className="card">
            <h3>Area 13 — Fire &amp; Life-Safety Basics</h3>
            <p>Essentials: fire prevention and public education (community risk reduction) and portable fire extinguishers.</p>
          </div>
        </div>
      </section>

      <section id="test-day">
        <h2>✅ 4 · Test day — the written exam and the skills stations</h2>
        <p style={{ maxWidth: 680 }}>
          Two different tests on (usually) two different days, both run by your academy. The
          pattern below holds at most programs — <b>your academy&apos;s own instructions outrank
          this list</b>, and §2&apos;s five questions get you their version.
        </p>
        <div className="cards">
          <div className="card">
            <h3>📝 The written exam</h3>
            <ul>
              <li><span aria-hidden="true">☐</span> Photo ID and your academy registration — the name must match the roster exactly.</li>
              <li><span aria-hidden="true">☐</span> Arrive early; written exams start on academy time, not yours.</li>
              <li><span aria-hidden="true">☐</span> Closed book unless your program says otherwise — nothing goes in but you (see §1).</li>
              <li><span aria-hidden="true">☐</span> Work the paper the way the Exam System trained you: answer, mark the uncertain ones, come back — never leave a blank.</li>
              <li><span aria-hidden="true">☐</span> Know your program&apos;s retake rule before you sit (§2, question 4) — it changes how a bad morning feels.</li>
            </ul>
          </div>
          <div className="card">
            <h3>🧑‍🚒 The skills stations</h3>
            <ul>
              <li><span aria-hidden="true">☐</span> Full issued PPE, inspected the night before: coat, pants, hood, gloves, helmet, boots — and your SCBA facepiece seal checked.</li>
              <li><span aria-hidden="true">☐</span> PASS device on and working; radio discipline the way your academy taught it.</li>
              <li><span aria-hidden="true">☐</span> The stations are the JPR list performed live — ladders, hose, search, forcible entry, SCBA. Verbalize as you work if your evaluators expect it; many do.</li>
              <li><span aria-hidden="true">☐</span> Water, food, and rest the night before are test equipment. Skills are graded on hands that shake less when you slept.</li>
              <li><span aria-hidden="true">☐</span> A failed station is usually retestable — ask the rule (§2) before test day, not after a bad station.</li>
            </ul>
          </div>
        </div>
        <p style={{ maxWidth: 680 }}>
          And the number that makes this Kit worth it: the Desk&apos;s half of the day — the
          written side — is the half you can rehearse to reflexes before you ever walk in. A
          full Firefighter I bank, timed runs, and a weak-spot report that names the area to drill
          next.
        </p>
      </section>

      <section id="kit">
        <div className="card acc-ff1" style={{ maxWidth: 760 }}>
          <h2>The Jump Bag — Firefighter I</h2>
          <div className="price">$179</div>
          <p>
            Study Guide + Flashcards · Exam System · this concierge layer — delivered in your
            account library. One-time purchase, yours permanently — one shelf price for
            everyone.
          </p>
          <div style={{ marginTop: 12 }}>
            <BuyButton product={kit} />
          </div>
          <RefundShortForm style={{ color: "var(--slate)", fontSize: 14 }} />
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
