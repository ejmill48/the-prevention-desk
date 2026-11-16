import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import QotdSection, { QotdFallback } from "@/components/QotdSection";
import TrackCoin from "@/components/TrackCoin";
import CertCover, { coverFor } from "@/components/CertCover";
import TrackBand from "@/components/TrackBand";
import DoorRow from "@/components/DoorRow";
import PreTestSpot from "@/components/PreTestSpot";
import PathwayDevice from "@/components/PathwayDevice";
import HaztechDeck from "@/components/HaztechDeck";
import AcademyDoorTable from "@/components/AcademyDoorTable";
import { LAUNCH_WITHHELD_CERT_DESKS } from "@/lib/launch-state";
import { hazmatBankFor, hazmatDomainsFor } from "@/lib/questions";

/**
 * HazMat Technician desk — THE COMPLETION BUILD (the Door
 * Completeness Audit + the seat's ruling, Nov 11, 2026: "BUILD
 * THE COMPLETION — loader + route + face in the successor fold;
 * the door SERVES only when PLI verifies the stock and the held
 * item (haztech-050) resolves — machinery now, serving on
 * verification").
 *
 * The audit's finding, as it stood this morning: the Tranche 1
 * stock existed whole — the bank (40 items, PLI-verified at
 * banking, Nov 10, 2026) and the A2-04 deck (40 cards) — but the
 * bank had NO loader, the deck had NO consuming face, and no
 * route existed: banked parts, no door machinery. This build is
 * the machinery: the loader (lib/questions.ts), this route and
 * face, the practice face beside it, and the deck consumed
 * below in the Practice zone (the F-1 HazOps consumption is the
 * model).
 *
 * SERVING POSTURE — WITHHELD AT THE DOOR: while
 * "hazmat-technician" stands in LAUNCH_WITHHELD_CERT_DESKS
 * (lib/launch-state.ts), this face renders the honest withheld
 * face — the desk named, its state stated, doors out — and the
 * serving form below never renders, for any account class: no
 * bank count, no deck, no practice door crosses. The FINISH is
 * the ruling's two-part condition: PLI verifies the stock as
 * served through this machinery AND haztech-050 resolves (the
 * item stands held outside the bank; this build does not seat
 * it, touch it, or speak for it). Deleting the launch-state
 * entry when both stand is the serve act — the same act form
 * as the Lab faces' unhide.
 *
 * Posture otherwise follows the sibling desks' standing form
 * (Eric's ruling, Oct 17, 2026, as carried on Awareness +
 * Operations): no products exist for this desk — no prices, no
 * buy buttons; facts are chapter-level only (NFPA 470 Chapter
 * 11 lineage); the practice count, when the face serves, is the
 * loaded bank's own length, read from the bank, never
 * hardcoded.
 *
 * Two sibling elements deliberately do NOT seat here, named so
 * the absence reads as a decision: the HAZWOPER mapping note
 * (components/HazmatMappingNote) is Eric-passed verbatim for
 * the Awareness and Operations levels only — its text maps two
 * levels, and it does not print on a third desk it does not
 * cover; and the PathwayDevice carries no edge shade — the
 * estate's CSS holds pw-edge-hazaw / pw-edge-hazop and no
 * haztech edge exists, so the device renders its plain HazMat
 * placard form rather than an unstyled class.
 */
export const metadata: Metadata = {
  title: "HazMat Technician — The Prevention Desk",
  alternates: { canonical: "/cert/hazmat-technician" },
  openGraph: {
    title: "HazMat Technician — The Prevention Desk",
    description: "HazMat Technician under NFPA 470 — the offensive level: analyze the incident, plan the response, implement the plan, and control the release. What the credential is, who needs it, and how certification actually happens.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "HazMat Technician — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HazMat Technician — The Prevention Desk",
    description: "HazMat Technician under NFPA 470 — the offensive level: analyze the incident, plan the response, implement the plan, and control the release. What the credential is, who needs it, and how certification actually happens.",
    images: ["/og-image.png"],
  },
  description:
    "HazMat Technician under NFPA 470 — the offensive level: analyze the incident, plan the response, implement the plan, and control the release. What the credential is, who needs it, and how certification actually happens.",
};

const DESK = "hazmat-technician";

export default function HazmatTechnicianPage() {
  if (LAUNCH_WITHHELD_CERT_DESKS.has(DESK)) {
    return (
      <div className="crt">
        <div className="hero">
          <PathwayDevice pathway="hazmat" />
          <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
            NFPA 470 · Certification dashboard
          </p>
          <TrackBand desk="hazmat-technician">
            <h1>HazMat Technician</h1>
          </TrackBand>
        </div>
        <section>
          <p style={{ maxWidth: 720, color: "var(--slate)" }}>
            <strong>Still completing — opens when its verification lands and the held item resolves.</strong>
          </p>
          <DoorRow
            label="From here"
            doors={[
              { href: "/cert/hazmat", label: "Back to the HazMat chooser" },
              { href: "/cert/hazmat-operations", label: "HazMat Operations desk" },
              { href: "/cert/hazmat-awareness", label: "HazMat Awareness desk" },
            ]}
          />
          <p style={{ marginTop: 20 }}>
            <Link className="btn alt" href="/cert/hazmat-operations">
              The rung below — HazMat Operations →
            </Link>
          </p>
        </section>
      </div>
    );
  }

  const bank = hazmatBankFor(DESK);
  const domains = hazmatDomainsFor(DESK);
  const domainCount = (d: string) => bank.filter((q) => q.domain === d).length;

  return (
    /* Estate Conform Wave 1 · Face 2 (Nov 15, 2026): the standalone
       dashboard in the homepage language — the .crt scope in
       globals.css carries the Station Palette tokens for this face
       (bands · disclosure doors · cross-door strips), per CD's
       Estate Conform spec. Dress only: content, doors, figures
       and hrefs stand exactly as built. The withheld branch above
       carries the same scope, so the face's dress stands whichever
       form renders. */
    <div className="crt">
      <div className="hero">
        <PathwayDevice pathway="hazmat" />
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          NFPA 470 · Certification dashboard
        </p>
        <TrackBand desk="hazmat-technician">
          <h1>HazMat Technician</h1>
        </TrackBand>
        <p className="lede">
          The third HazMat rung: the level that goes to the source of the release —
          analyze the incident, plan the response, implement the plan, run the control
          functions, and terminate the incident.
        </p>
        {/* No adopted emblem cover and no coin of record exists for
            this desk, so the display slot renders nothing — never a
            substituted image (the S-4 form, inverted: where the
            siblings hold a coin, this desk holds its absence). */}
        {coverFor("hazmat-technician") ? <CertCover slug="hazmat-technician" /> : <TrackCoin slug="hazmat-technician" />}
      </div>

      <DoorRow
        label="On this dashboard"
        doors={[
          { href: "#exam", label: "The Exam" },
          { href: "#learn", label: "Learn" },
          { href: "#practice-zone", label: "Practice" },
          { href: "#help", label: "Help" },
          { href: "#next", label: "Next on your pathway" },
        ]}
      />
      <section id="exam" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>The Exam</h2>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>The facts</h3>
        <div className="strip" aria-label="Desk facts">
          <span>Governing standard: NFPA 470</span>
          <span>Lineage: Chapter 11</span>
          <span>The offensive level — analysis, planning, implementation, control</span>
          <span>Certification runs through your academy / state process</span>
        </div>
        <div className="cards" style={{ marginTop: 20 }}>
          <article className="card acc-haztech">
            <span className="status">The standard</span>
            <h3>NFPA 470 — Chapter 11</h3>
            <p>
              The Technician level is governed by NFPA 470, Chapter 11: the chapter that
              takes the responder from the incident&apos;s frame through hazard and
              response information, detection and monitoring, strategies and tactics,
              PPE, implementation, progress evaluation, and termination.
            </p>
          </article>
          <article className="card acc-haztech">
            <span className="status">The step up</span>
            <h3>From control at a distance to work at the source</h3>
            <p>
              Awareness recognizes and calls. Operations responds defensively and
              controls the problem from a safe distance. Technician goes to the source:
              analyze what the incident is doing, plan the response, and carry out the
              hands-on control work — product control, leak control, transfer — that
              stops the release.
            </p>
          </article>
        </div>
        <section id="certification" style={{ paddingTop: 0 }}>
          <p className="lede" style={{ maxWidth: 680 }}>
            HazMat Technician builds on Operations. Technician-level responders work at
            the source of a release or potential release: they collect and interpret
            hazard and response information, assess containers and predict behavior,
            develop the action plan, select and work in PPE, perform the control
            functions — and evaluate progress until the incident terminates.
          </p>
          <details className="word-plus crt-disclosure">
            <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
              <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>What the Technician bank covers</h3>{" "}
              <span className="wp-mark" aria-hidden="true">+</span>
            </summary>
            <p className="lede" style={{ maxWidth: 680 }}>
              The Technician question bank is built and loaded:{" "}
              <b>{bank.length} questions</b> written to NFPA 470 Chapter 11 — every one
              with a worked explanation and the citation behind the answer. Practice
              runs draw a fresh set from the bank, grade on the server, and walk every
              answer afterward. The bank stands in six domains:
            </p>
            <div className="cards" style={{ marginTop: 16 }}>
              {domains.map((d) => (
                <article className="card acc-haztech" key={d}>
                  <h3 style={{ fontSize: "1.05rem" }}>{d}</h3>
                  <p>
                    {domainCount(d)} of the bank&apos;s {bank.length} items.
                  </p>
                </article>
              ))}
            </div>
          </details>
        </section>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>Who needs it</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p className="lede" style={{ maxWidth: 680 }}>
            Responders assigned to stop the release — the members of a hazmat team and
            the firefighters a department sends to the source to plug, patch, overpack,
            and transfer product. It is the top rung of the HazMat ladder: the level
            Operations sets the scene up for.
          </p>
        </details>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>How certification actually happens</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p className="lede" style={{ maxWidth: 680 }}>
            Plainly: there is <b>no national HazMat ticket to book</b>. No testing
            company sells this seat, and there is no national exam to purchase. HazMat
            Technician certification happens through an academy, a state fire training
            system, or an IFSAC / Pro Board-accredited process — the same channel that
            runs your firefighter training. Your academy, department training officer,
            or state fire academy office has the schedule.
          </p>
        </details>
      </section>
      <section id="learn" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Learn</h2>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>The pathway</h3>
        <section style={{ paddingTop: 0 }}>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>The Tranche 1 deck — this desk&apos;s teaching seat</h3>
            <p>
              The bank&apos;s forty items as study cards, seated in the Practice zone
              below: stem on the face; the keyed answer, the explanation, and the
              citation on the back.
            </p>
            <p className="cite">
              The Lab&apos;s Technician Walk traverses the same chapter gate by gate on
              its own release — this desk&apos;s study forms stand here.
            </p>
          </div>
        </section>
        {/* The Academy's door table (Academy Seating Machinery
            build, Nov 12, 2026 — D6: the Academy seats behind
            this desk's Learn step): the eleven modules in chain
            order with each module's state for this member, on
            the HaztechDeck Suspense precedent below — the gate
            runs on the server, and a signed-out response carries
            the titles and form lines with zero lesson data. */}
        <section style={{ paddingTop: 0 }}>
          <Suspense
            fallback={
              <p className="lede">Hold on — checking your access; the Academy&apos;s table opens next.</p>
            }
          >
            <AcademyDoorTable />
          </Suspense>
        </section>
      </section>
      <section id="practice-zone" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Practice</h2>
        <section id="practice" style={{ paddingTop: 0 }}>
          <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>❓ Practice questions — the desk&apos;s bank, live</h3>
          <p style={{ marginTop: 14 }}>
            <Link className="btn" href="/cert/hazmat-technician/practice">
              Start a practice run
            </Link>{" "}
            — free with a Desk account.
          </p>
        </section>
        {/* The A2-04 deck consumption (the completion build, Nov 11,
            2026): the Tranche 1 deck seats beside the practice draw
            as the track's study surface, on the F-1 HazOps form —
            the gate runs on the server inside Suspense, and a
            signed-out response carries the deck's name + count and
            zero card data. */}
        <section id="subject-decks" style={{ paddingTop: 0 }}>
          <Suspense
            fallback={
              <p className="lede">Hold on — checking your access; the deck opens next.</p>
            }
          >
            <HaztechDeck />
          </Suspense>
        </section>
        {/* Pre-test spot (Eric's direction, Nov 2, 2026): a pre-test
            behind each certification door, alongside the material
            taught — placement only, still completing; the shared
            component carries the one form. It sits directly after
            this desk's bank section (#practice + decks). */}
        <PreTestSpot certShort="HazMat Technician" tight />
        <section style={{ paddingTop: 0 }}>
          <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>⏱ Ten minutes or less — a complete session</h3>
          <div className="cards" style={{ marginTop: 16 }}>
            <article className="card">
              <h3>❓ The Daily Size-Up — about 2 minutes</h3>
              <p>
                One question, the why, and the citation.{" "}
                <Link href="/qotd">Answer today&apos;s Daily Size-Up →</Link>
              </p>
            </article>
            <article className="card">
              <h3>🎮 The 10-question sprint — about 5 minutes</h3>
              <p>
                Ten questions from the Desk&apos;s banks in the Mini-Exam — a complete session
                between calls. The games live in the Desk app.{" "}
                <a href="/app/">Start the 10-question sprint — in the Desk app →</a>
              </p>
            </article>
            <article className="card">
              <h3>🃏 Due cards — your Second Look — a few minutes</h3>
              <p>
                The questions you missed, brought back until you own them.{" "}
                <Link href="/profile">Review your due cards →</Link>
              </p>
            </article>
          </div>
        </section>
      </section>
      <section id="help" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Help</h2>
        {/* Edition-checker door (Run #35, Oct 26, 2026): the checker's
            NAMED HOME is every cert desk. */}
        <Link className="crt-strip" href="/edition-checker">
          📅 Is this edition current? Check the edition your exam keys to →
        </Link>
        {/* Code Watch door (QA-06, Oct 26, 2026): the Watch's NAMED
            HOME rides the checker door's line on every cert desk. */}
        <Link className="crt-strip" href="/code-watch">
          📰 The Code Watch — exam and code changes, dated as they land →
        </Link>
        <section style={{ paddingTop: 0 }}>
          <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>Today at the Desk</h3>
          <Suspense fallback={<QotdFallback />}>
            <QotdSection />
          </Suspense>
        </section>
      </section>
      <section id="next" className="crt-band" style={{ paddingTop: 0 }}>
        <h2>Next on your pathway</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Technician is the top of the HazMat ladder — the ladder ends here, at the
          level the other two rungs set up. Behind it stands{" "}
          <Link href="/cert/hazmat-operations">HazMat Operations</Link>, the rung it
          builds on, and behind that,{" "}
          <Link href="/cert/hazmat-awareness">HazMat Awareness</Link>, where the ladder
          starts.
        </p>
      </section>
    </div>
  );
}
