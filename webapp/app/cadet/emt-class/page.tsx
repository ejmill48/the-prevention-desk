import type { Metadata } from "next";
import Link from "next/link";

/**
 * E1 room (Cadet/Header digestion, Oct 19, 2026): "EMT Class Coming
 * Up?" — drafted in Station voice from material the estate already
 * prints and has verified (the homepage EMT card, the EMT desk facts,
 * the NREMT $104 attempt fee the Desk prints estate-wide). No new
 * factual claims about EMT programs: the page frames class season vs
 * exam season and points at verified estate material only.
 */
export const metadata: Metadata = {
  title: "EMT Class Coming Up? — Fire/EMS Cadets",
  alternates: { canonical: "/cadet/emt-class" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/cadet/emt-class",
    locale: "en_US",
    title: "EMT Class Coming Up? — Fire/EMS Cadets",
    description: "What an EMT class asks of you, how to study alongside it, and what the NREMT asks after — the Fire/EMS Cadets hub's room for class season.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "EMT Class Coming Up? — Fire/EMS Cadets" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "EMT Class Coming Up? — Fire/EMS Cadets",
    description: "What an EMT class asks of you, how to study alongside it, and what the NREMT asks after — the Fire/EMS Cadets hub's room for class season.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "EMT Class Coming Up? — Fire/EMS Cadets" }],
  },
  description:
    "What an EMT class asks of you, how to study alongside it, and what the NREMT asks after — the Fire/EMS Cadets hub's room for class season.",
};

export default function CadetEmtClassPage() {
  return (
    <>
      <section>
        <p className="cite">
          <Link href="/cadet">Fire/EMS Cadets</Link> <span aria-hidden="true">›</span> EMT Class Coming Up?
        </p>
        <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>🚑 EMT Class Coming Up?</h1>
        <p className="lede">
          Nervous is normal — and fixable. An EMT class teaches the material in course
          order; the exam at the end of it thinks in scenarios. Those are two different
          seasons, and this room is about getting ready for both — starting before
          class even begins.
        </p>
      </section>

      <section>
        <h2>Class season vs exam season</h2>
        <p>
          In class, you learn the work topic by topic: airway, breathing, circulation,
          the assessments, the skills. The NREMT exam that follows coursework doesn&apos;t
          ask topic by topic — it hands you a patient and a scene and asks what you do:
          scenario questions re-mapped to the current NREMT test plan&apos;s domains —
          scene size-up, assessment, treatment, transport, operations. The candidates
          who struggle at the end are usually the ones who only ever studied in course
          order.
        </p>
        <p style={{ marginTop: 10 }}>
          The fix is cheap and early: practice in scenarios alongside the class. Fifteen
          free scenario questions from the Desk show you your weak topics before class
          even starts — and when you know your weak topics while the instructor is
          still in front of you, class time turns into answers instead of surprises.
        </p>
        <p className="sample-cta" style={{ marginTop: 12 }}>
          <Link href="/practice/emt">Play the free sample — 15 scenario questions →</Link>
        </p>
      </section>

      <section>
        <h2>The rhythm of the exam</h2>
        <p>
          The adaptive exam rewards a rhythm: question, decision, move on. Scenario
          practice is how the rhythm gets built — you stop reading questions and start
          working patients, and your Tool Roll names the weakest domain so study time
          goes where it counts. That is true in week two of class and in the last week
          before the exam.
        </p>
      </section>

      <section>
        <h2>After the class: the exam, honestly priced</h2>
        <p>
          A failed NREMT attempt costs the $104 application fee again — the exam
          charges per attempt, so the season is worth preparing like it matters. The
          EMT desk carries the full bank, the timed practice, and the weak-spot work
          for exam season; this room is the door, the desk is the room behind it.
        </p>
        <p className="sample-cta" style={{ marginTop: 12 }}>
          <Link href="/cert/emt">The EMT desk →</Link>
        </p>
        <p style={{ marginTop: 12, color: "var(--slate)" }}>
          The EMS path: Fire/EMS Cadets → Pre-EMT School → the certification tracks.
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
