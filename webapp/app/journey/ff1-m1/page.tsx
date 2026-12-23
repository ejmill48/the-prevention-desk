import type { Metadata } from "next";
import Link from "next/link";
import { FF1_M1_LESSONS } from "@/lib/journey-ff1-m1-data";
import Markdown from "@/components/Markdown";
import PackPractice from "@/components/PackPractice";

export const metadata: Metadata = {
  title: "Firefighter I — Module 1 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/ff1-m1" },
  description:
    "The FF-I Module 1 student journey: safety, communications, PPE & SCBA — lessons, objectives, and progress state.",
};

/**
 * FF-I Module 1 journey (build order after the FI-II journeys,
 * Dec 22, 2026). Bodies: Division journey slice of record
 * (Session 14 Module 1 + Session 03 IFSTA 8th-edition guide
 * extracts), seated verbatim. Objectives: Division draft, PLI
 * review PASS, Eric SME pass Dec 22, 2026 — OBJECTIVES only;
 * lessons NOT VERIFIED. Assessment sets seated as graded
 * (PLI 424th, Dec 22, 2026): L01 12/15 · L02 11/15 (ff1-299
 * STRUCK at grade — untaught donning numeral) · L03 14/15;
 * shortfalls sustained as pool-size, never backfilled.
 * Register note: the source module text numbers five lessons
 * (S14 §§1.1–1.5, and its internal headers number PPE as L03
 * and SCBA as L04); this journey seats the Division slice's
 * three register lessons (L01 culture · L02 PPE · L03 SCBA).
 * The 3-vs-5 adjudication stands with PLI/Secretary.
 */
export default function JourneyFf1M1Page() {
  return (
    <main>
      <nav aria-label="Breadcrumb">
        <Link href="/academies">Academies</Link> {" / "}
        <Link href="/journey/ff1-m1">Firefighter I</Link> {" / Module 1"}
      </nav>
      <h1>Firefighter I — Module 1</h1>
      <p>Safety, Communications, PPE &amp; SCBA (IFSTA Essentials of Fire Fighting, 8th edition).</p>
      <p>
        Journey state: <strong>objectives SME-passed</strong> (Eric, Dec 22, 2026) ·{" "}
        <strong>lessons NOT VERIFIED</strong> — lesson-grain gates remain open.
      </p>
      <ol>
        {FF1_M1_LESSONS.map((lesson) => (
          <li key={lesson.id}>
            <h2>
              {lesson.id} — {lesson.title}
            </h2>
            <h3>Objectives (SME-passed)</h3>
            <ul>
              {lesson.objectives.map((o) => (
                <li key={o.slice(0, 24)}>{o}</li>
              ))}
            </ul>
            <Markdown text={lesson.body} />
            {lesson.flashcards.length > 0 && (
              <section>
                <h3>Flashcards</h3>
                {lesson.flashcards.map((f) => (
                  <details key={f.front}>
                    <summary>{f.front}</summary>
                    <p>{f.back}</p>
                  </details>
                ))}
              </section>
            )}
            <section>
              <h3>Practice (draft — not scored)</h3>
              {lesson.quizItems.length + lesson.bankItems.length > 0 ? (
                <>
                  {lesson.quizItems.length > 0 && (
                    <>
                      <h4>Quiz ({lesson.quizItems.length})</h4>
                      <PackPractice items={lesson.quizItems} />
                    </>
                  )}
                  {lesson.bankItems.length > 0 && (
                    <>
                      <h4>Question Bank ({lesson.bankItems.length})</h4>
                      <PackPractice items={lesson.bankItems} />
                    </>
                  )}
                </>
              ) : (
                <p>No practice items are seated for this lesson yet.</p>
              )}
            </section>
            <p>{lesson.seatNote}</p>
            <p>Progress: not started — practice only; no score is recorded.</p>
          </li>
        ))}
      </ol>
    </main>
  );
}
