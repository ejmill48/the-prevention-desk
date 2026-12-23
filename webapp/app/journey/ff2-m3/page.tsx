import type { Metadata } from "next";
import Link from "next/link";
import { FF2_M3_LESSONS } from "@/lib/journey-ff2-m3-data";
import Markdown from "@/components/Markdown";
import PackPractice from "@/components/PackPractice";

export const metadata: Metadata = {
  title: "Firefighter II — Module 3 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/ff2-m3" },
  description:
    "The FF-II Module 3 student journey: flammable liquids, Class B foam, and utility emergencies — lessons, objectives, and progress state.",
};

/**
 * FF-II Module 3 journey (standing build order, Dec 22, 2026).
 * Bodies: Division journey slice of record (Session 14 Module 3
 * + Session 04 IFSTA 8th-edition guide extracts), seated
 * verbatim. Objectives: Division draft, PLI review PASS, Eric
 * SME pass Dec 22, 2026 — OBJECTIVES only; lessons NOT
 * VERIFIED. No graded assessment set exists for FF2-M3 yet, so
 * practice stands at 0 — stated, not padded. Carried notes:
 * the Session 11 stub attribution discrepancy (ff2-L03 vs
 * ff2-L02) and the L03 electrical-depth gap stand named in the
 * data file.
 */
export default function JourneyFf2M3Page() {
  return (
    <main>
      <nav aria-label="Breadcrumb">
        <Link href="/academies">Academies</Link> {" / "}
        <Link href="/journey/ff2-m3">Firefighter II</Link> {" / Module 3"}
      </nav>
      <h1>Firefighter II — Module 3</h1>
      <p>Incident Command Support &amp; Coordinated Interior Attack (IFSTA Essentials of Fire Fighting, 8th edition).</p>
      <p>
        Journey state: <strong>objectives SME-passed</strong> (Eric, Dec 22, 2026) ·{" "}
        <strong>lessons NOT VERIFIED</strong> — lesson-grain gates remain open.
      </p>
      <ol>
        {FF2_M3_LESSONS.map((lesson) => (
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
              {lesson.quizItems.length + lesson.bankItems.length + (lesson.poolPractice?.length ?? 0) > 0 ? (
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
                  {lesson.poolPractice && lesson.poolPractice.length > 0 && (
                    <>
                      <h4>Practice — Recovered Pool ({lesson.poolPractice.length})</h4>
                      <PackPractice items={lesson.poolPractice} />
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
