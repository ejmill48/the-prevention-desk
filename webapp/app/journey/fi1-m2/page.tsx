import type { Metadata } from "next";
import Link from "next/link";
import { FI1_M2_LESSONS } from "@/lib/journey-fi1-m2-data";
import Markdown from "@/components/Markdown";
import PackPractice from "@/components/PackPractice";

export const metadata: Metadata = {
  title: "Fire Inspector I — Module 2 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/fi1-m2" },
  description:
    "The FI-I Module 2 student journey: means of egress field inspection under the 2021 IFC Chapter 10 — lessons, objectives, and progress state.",
};

/**
 * FI-I Module 2 journey (standing build order, Dec 22, 2026).
 * Bodies: Division journey slice of record (Session 13 academy
 * Module 2 sections), seated verbatim. Objectives: Division
 * draft, PLI review PASS, Eric SME pass Dec 22, 2026 —
 * OBJECTIVES only; lessons NOT VERIFIED. No graded assessment
 * set exists for FI1-M2 yet, so practice stands at 0 — stated,
 * not padded. FI1-M1 stands unbuilt (no objectives draft
 * exists for it — named in the data file); the FI-I L04s are
 * held unseated draft pool under PLI's adjudication.
 */
export default function JourneyFi1M2Page() {
  return (
    <main>
      <nav aria-label="Breadcrumb">
        <Link href="/academies">Academies</Link> {" / "}
        <Link href="/journey/fi1-m2">Fire Inspector I</Link> {" / Module 2"}
      </nav>
      <h1>Fire Inspector I — Module 2</h1>
      <p>Incident Command Support &amp; Coordinated Interior Attack (IFSTA Essentials of Fire Fighting, 8th edition).</p>
      <p>
        Journey state: <strong>objectives SME-passed</strong> (Eric, Dec 22, 2026) ·{" "}
        <strong>lessons NOT VERIFIED</strong> — lesson-grain gates remain open.
      </p>
      <ol>
        {FI1_M2_LESSONS.map((lesson) => (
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
