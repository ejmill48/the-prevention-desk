import type { Metadata } from "next";
import Link from "next/link";
import { FF2_M4_LESSONS } from "@/lib/journey-ff2-m4-data";
import Markdown from "@/components/Markdown";
import PackPractice from "@/components/PackPractice";

export const metadata: Metadata = {
  title: "Firefighter II — Module 4 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/ff2-m4" },
  description:
    "The FF-II Module 4 student journey: origin and cause preservation, hose service testing, pre-incident surveys, and the FF-II capstone — lessons, objectives, and progress state.",
};

/**
 * FF-II Module 4 journey (standing build order, Dec 22, 2026).
 * Bodies: Division journey slice of record (Session 14 Module 4
 * + Session 04 IFSTA 8th-edition guide extracts), seated
 * verbatim. Objectives: Division draft, PLI review PASS, Eric
 * SME pass Dec 22, 2026 — OBJECTIVES only; lessons NOT
 * VERIFIED. No graded assessment set exists for FF2-M4 yet, so
 * practice stands at 0 — stated, not padded. Carried notes:
 * the package capstone (§4.4) rides inside L03, not as a
 * register lesson; the ff2-L03 stub attribution discrepancy
 * stands named in the data file. This closes the FF-II journey
 * line (M1–M4).
 */
export default function JourneyFf2M4Page() {
  return (
    <main>
      <nav aria-label="Breadcrumb">
        <Link href="/academies">Academies</Link> {" / "}
        <Link href="/journey/ff2-m4">Firefighter II</Link> {" / Module 4"}
      </nav>
      <h1>Firefighter II — Module 4</h1>
      <p>Incident Command Support &amp; Coordinated Interior Attack (IFSTA Essentials of Fire Fighting, 8th edition).</p>
      <p>
        Journey state: <strong>objectives SME-passed</strong> (Eric, Dec 22, 2026) ·{" "}
        <strong>lessons NOT VERIFIED</strong> — lesson-grain gates remain open.
      </p>
      <ol>
        {FF2_M4_LESSONS.map((lesson) => (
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
