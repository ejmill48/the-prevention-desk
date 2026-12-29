import type { Metadata } from "next";
import Link from "next/link";
import { sampleFor } from "@/lib/questions";

/**
 * E1 room (Cadet/Header digestion, Oct 19, 2026): "Going to the
 * Academy?" — drafted in Station voice from material the estate
 * already prints and has verified (the homepage academy card, the
 * Firefighter I desk facts in lib/certs.ts, The Road In's stage
 * facts). No new factual claims about academies: academy specifics
 * vary by department, and the page says so instead of inventing them.
 */
export const metadata: Metadata = {
  title: "Going to the Academy? — Fire/EMS Cadets",
  alternates: { canonical: "/cadet/academy" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/cadet/academy",
    locale: "en_US",
    title: "Going to the Academy? — Fire/EMS Cadets",
    description: "What the academy actually asks of you, where cadets fall behind, and how the Firefighter I desk fits academy season — from the Fire/EMS Cadets hub.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Going to the Academy? — Fire/EMS Cadets" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Going to the Academy? — Fire/EMS Cadets",
    description: "What the academy actually asks of you, where cadets fall behind, and how the Firefighter I desk fits academy season — from the Fire/EMS Cadets hub.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Going to the Academy? — Fire/EMS Cadets" }],
  },
  description:
    "What the academy actually asks of you, where cadets fall behind, and how the Firefighter I desk fits academy season — from the Fire/EMS Cadets hub.",
};

export default function CadetAcademyPage() {
  return (
    <>
      <section>
        <p className="cite">
          <Link href="/cadet">Fire/EMS Cadets</Link> <span aria-hidden="true">›</span> Going to the Academy?
        </p>
        <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>🎓 Going to the Academy?</h1>
        <p className="lede">
          The academy is where a hire becomes a firefighter — the stage of the road in
          where your certifications and fitness get proven daily. It is hands-on work,
          and it moves fast. This room is about the part nobody warns you about: the
          written side.
        </p>
      </section>

      <section>
        <h2>Where cadets fall behind</h2>
        <p>
          The academy is hands-on — the written exams are where cadets quietly fall
          behind. Skills days are loud and obvious; the knowledge underneath them is
          not. The Firefighter I ground — safety, PPE and SCBA, ladders, hose, fire
          behavior — is what the written tests keep coming back to, and it is the part
          you can build before day one and between class days.
        </p>
        <p style={{ marginTop: 10 }}>
          Firefighter I is the foundation credential of the fire service: the Desk
          teaches to the NFPA 1010 (2024) Chapter 6 job performance requirements, and
          in Washington the state certifies to NFPA 1010 (2024) — an academy packet can still print the old 1001 numbering, so the page prints both
          layers because your academy tests to your authority&apos;s standard, and the
          certification itself is a written and skills evaluation run through your
          AHJ and your academy. Your academy&apos;s own rules and lists govern your
          days there; this room is about the knowledge side you carry in with you.
        </p>
      </section>

      <section>
        <h2>Before day one</h2>
        <div className="cards" style={{ marginTop: 14 }}>
          <article className="card">
            <h3>Fitness is a stage, not a surprise</h3>
            <p style={{ marginTop: 6, color: "var(--slate)" }}>
              The physical ability test is trainable — but train for the actual events,
              not generic fitness. The Road In walks the stage and what it is for.
            </p>
            <p className="sample-cta">
              <Link href="/profile/success/hiring-road">The Road In →</Link>
            </p>
          </article>
          <article className="card">
            <h3>Paperwork is provenance</h3>
            <p style={{ marginTop: 6, color: "var(--slate)" }}>
              Applications are checked for completeness and internal consistency — the
              same facts, the same dates, everywhere they appear. The watch-outs name
              the traps that end candidacies early.
            </p>
            <p className="sample-cta">
              <Link href="/profile/success/watch-outs">The Watch-Outs →</Link>
            </p>
          </article>
          <article className="card">
            <h3>Your academy sends its own list</h3>
            <p style={{ marginTop: 6, color: "var(--slate)" }}>
              Gear, books, and day-one instructions come from your academy and your
              department — follow theirs, not a stranger&apos;s checklist. What you
              can start now is the knowledge work below.
            </p>
          </article>
        </div>
      </section>

      <section>
        <h2>How the Desk fits academy season</h2>
        <p>
          The Firefighter I desk drills the NFPA 1010 knowledge side until it&apos;s
          reflex, so class time goes to skills, not catch-up. Start free: {sampleFor("ff1").length}{" "}
          questions from the full Firefighter I bank, written to the standard and
          cited to it — the same questions the desk teaches from.
        </p>
        <p className="sample-cta" style={{ marginTop: 12 }}>
          <Link href="/practice/ff1">Play the free sample — {sampleFor("ff1").length} questions →</Link>
        </p>
        <p className="sample-cta">
          <Link href="/cert/ff1">The Firefighter I desk →</Link>
        </p>
        <p style={{ marginTop: 12, color: "var(--slate)" }}>
          The Fire path: Fire/EMS Cadets → Pre-Academy → the certification tracks.
        </p>
        <p style={{ marginTop: 18 }}>
          <Link href="/cadet">← Back to Fire/EMS Cadets</Link>
        </p>
      </section>
    <section>
      <div className="card">
        <p className="crisis-num" style={{ fontSize: "1.15rem" }}><b>988 Suicide &amp; Crisis Lifeline</b> — call or text <b><a href="tel:988">988</a></b>, or chat at 988lifeline.org. Free, confidential, 24/7.</p>
      </div>
    </section>

    </>
  );
}
