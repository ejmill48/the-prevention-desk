import type { Metadata } from "next";
import Link from "next/link";

/**
 * About — composed Oct 30, 2026 on Eric's J-8 ruling (CEO seat,
 * 22:33 PDT): the face is ASSEMBLED from the standing pieces only —
 * the /one-pager story + the /legal formal side — and no new public
 * claims enter the compose. Every prose block below is carried
 * VERBATIM from its home of record (the block map + trace stands in
 * files/About - Compose Record - 2026-10-30.md):
 *   - "What it is" + "How it works"  ← app/one-pager/page.tsx
 *   - the story + "Our mission"      ← app/legal/page.tsx §#about
 *     (itself the about.html statement of record, verbatim there)
 * The formal side is DOORED to /legal's anchors, never re-printed —
 * /legal stays the formal text's only home. Headings and door
 * labels are furniture; where a heading prints, it is the standing
 * heading of the block it titles.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "About The Prevention Desk",
  description:
    "The Prevention Desk is exam prep from the prevention side of the fire service — built by professionals, written from the code up: original questions, honest explanations, and a source citation on every code question.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/about",
    locale: "en_US",
    title: "About The Prevention Desk",
    description:
      "The Prevention Desk is exam prep from the prevention side of the fire service — built by professionals, written from the code up: original questions, honest explanations, and a source citation on every code question.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "About The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About The Prevention Desk",
    description:
      "The Prevention Desk is exam prep from the prevention side of the fire service — built by professionals, written from the code up: original questions, honest explanations, and a source citation on every code question.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "About The Prevention Desk" }],
  },
};

export default function AboutPage() {
  return (
    <section className="cnt">
      <p className="eyebrow">About</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>About The Prevention Desk</h1>
      <p className="lede" style={{ marginBottom: 20 }}>
        What the Desk is, who built it, and where the formal terms live.
      </p>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2>What it is</h2>
        <p>
          Original exam-preparation materials for fire-service certifications — ICC Fire
          Inspector I &amp; II, NFPA Certified Fire Inspector, Firefighter I &amp; II, and the
          NREMT EMT cognitive exam — built by a fire-service professional (an NFPA and ICC certified
          fire inspector and instructor, more than 18 years in the fire service, 14 years teaching it).
          No exam dumps, no recycled questions, no
          guaranteed-pass claims. Firefighter prep is built on the IFSTA Essentials teaching line, keyed to the NFPA job performance requirements. Inspector prep is keyed to ICC &amp; NFPA. Not affiliated with ICC, NFPA, NREMT, or IFSTA. How every question earns its place — its citation, and why the wrong answers are wrong — stands in Why it exists, below.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2>Why it exists</h2>
        <p>
          The Prevention Desk is exam prep from the prevention side of the fire service. It was
          built by a fire-service professional — an NFPA and ICC certified fire inspector and
          instructor with more than 18 years in the fire service, including 14 years teaching
          the job. He came up through the ranks: Firefighter/EMT, Driver/Operator, Acting
          Captain, instructor — and still works Operations as a Firefighter/EMT. He built
          it because the prep market offered candidates two bad choices: expensive reading
          companions with no real practice, and cheap dumps of recycled questions that teach
          nothing.
        </p>
        <p style={{ marginTop: 10 }}>
          Every Prevention Desk product is written from the code up: original questions, honest
          explanations, and a source citation on every question where a code section or
          standard governs — the code section, the standard, or the clinical guideline
          it was written from. A handful of questions test inspection practice and
          terminology, where no code section governs; those carry no citation rather
          than one we couldn&apos;t stand behind. The goal isn&apos;t just a
          passing score — it&apos;s inspectors who know the code cold when they&apos;re standing
          in front of a building, not a test screen.
        </p>
        <p style={{ marginTop: 10 }}>
          <strong>How a question earns its place.</strong>
        </p>
        <p style={{ marginTop: 10 }}>
          We write our questions from the governing sources — the ICC and NFPA codes, the NFPA standards, IFSTA’s teaching line, and the EMT texts each track is keyed to. Our standard is simple: a question is checked against the source it cites before it serves, or it does not ship. Where a code section governs, the pinpoint citation rides on the question, so you can check it yourself; where none governs — a practice or terminology question — the question carries no citation rather than one we couldn’t stand behind. A question we cannot verify is held, not shipped. And when we get one wrong, we correct it on the record — every confirmed correction is entered, dated, and public.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2>Our mission</h2>
        <p>
          The Prevention Desk helps the fire service train, advance, and learn — exam prep,
          hands-on training, and career support built by working professionals and grounded in
          the code — and looking out for each other is part of the
          job.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2>How it works</h2>
        <p>
          Packets are bought once and owned permanently — no subscription required. Purchased
          materials open inside the buyer&apos;s account library for online study (no downloads,
          licensed to the buyer). PLUS works the same way: a one-time term purchase — pay once
          for 3, 6, or 12 months; it never renews on its own, and it is optional.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2>Privacy, Terms &amp; Refunds</h2>
        <p>The formal side, printed in full on the legal page:</p>
        <p style={{ marginTop: 10 }}>
          <a className="doorlink" href="/legal#privacy">
            Privacy →
          </a>{" "}
          <a className="doorlink" href="/legal#terms">
            Terms of use →
          </a>{" "}
          <a className="doorlink" href="/legal#refunds">
            Refunds →
          </a>{" "}
          <a className="doorlink" href="/legal#affiliation">
            Affiliation →
          </a>{" "}
          <a className="doorlink" href="/legal#corrections">
            Corrections →
          </a>
        </p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h2>Find your prep</h2>
        <p>
          <Link href="/cert/firefighter">Firefighter</Link> ·{" "}
          <Link href="/cert/fire-inspector">Fire Inspector</Link> ·{" "}
          <Link href="/cert/hazmat">HazMat</Link> ·{" "}
          <Link href="/products">Full catalog</Link> ·{" "}
          <Link href="/one-pager">The one-pager</Link>
        </p>
      </div>

      <p style={{ marginBottom: 14 }}>
        Questions:{" "}
        <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>
      </p>
      <p>
        <b>Built by professionals. Backed by the code.</b>
      </p>
    </section>
  );
}
