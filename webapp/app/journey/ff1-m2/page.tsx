import type { Metadata } from "next";
import Link from "next/link";
import { FF1_M2_LESSONS } from "@/lib/journey-ff1-m2-data";
import Markdown from "@/components/Markdown";
import PackPractice from "@/components/PackPractice";

export const metadata: Metadata = {
  title: "Firefighter I — Module 2 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/ff1-m2" },
  description:
    "The FF-I Module 2 student journey: fire dynamics, building construction, size-up & forcible entry — lessons, objectives, and progress state.",
};

/**
 * FF-I Module 2 journey (standing build order, Dec 22, 2026).
 * Bodies: Division journey slice of record (Session 14 Module 2
 * + Session 03 IFSTA 8th-edition guide extracts), seated
 * verbatim. Objectives: Division draft, PLI review PASS, Eric
 * SME pass Dec 22, 2026 — OBJECTIVES only; lessons NOT
 * VERIFIED. Assessment sets seated as graded (PLI 427th,
 * Dec 22, 2026): L01 5/15 · L02 12/15 · L03 0/15 (ZERO pool
 * adjudicated at grade; nothing seats for L03 until the
 * Session 11 orientation recovery census lands). The side
 * lettering is Eric's house rule, carried as location
 * vocabulary only, never as an Essentials clause.
 */
export default function JourneyFf1M2Page() {
  return (
    <main>
      <nav aria-label="Breadcrumb">
        <Link href="/academies">Academies</Link> {" / "}
        <Link href="/journey/ff1-m2">Firefighter I</Link> {" / Module 2"}
      </nav>
      <h1>Firefighter I — Module 2</h1>
      <p>Fire Dynamics, Building Construction, Size-Up &amp; Forcible Entry (IFSTA Essentials of Fire Fighting, 8th edition).</p>
      <p>
        Journey state: <strong>objectives SME-passed</strong> (Eric, Dec 22, 2026) ·{" "}
        <strong>lessons NOT VERIFIED</strong> — lesson-grain gates remain open.
      </p>
      <ol>
        {FF1_M2_LESSONS.map((lesson) => (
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
