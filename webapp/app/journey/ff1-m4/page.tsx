import type { Metadata } from "next";
import Link from "next/link";
import { FF1_M4_LESSONS } from "@/lib/journey-ff1-m4-data";
import Markdown from "@/components/Markdown";
import PackPractice from "@/components/PackPractice";

export const metadata: Metadata = {
  title: "Firefighter I — Module 4 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/ff1-m4" },
  description:
    "The FF-I Module 4 student journey: fire streams, attack lines, salvage, overhaul & capstone — lessons, objectives, and progress state.",
};

/**
 * FF-I Module 4 journey (standing build order, Dec 22, 2026).
 * Bodies: Division journey slice of record (Session 14 Module 4
 * + Session 03 IFSTA 8th-edition guide extracts), seated
 * verbatim. Objectives: Division draft, PLI review PASS, Eric
 * SME pass Dec 22, 2026 — OBJECTIVES only; lessons NOT
 * VERIFIED. Assessment sets seated as graded (PLI 429th,
 * Dec 22, 2026): L01 10/15 (ff1-084 STRUCK) · L02 12/15
 * (ff1-073/076/074 STRUCK; ff1-072 rides BODY-ONLY) · L03 5/15
 * (ff1-111 rides BODY-ONLY; air-monitoring core unserved by
 * the pool — the module's sharpest gap, named on the face).
 * Chapter seats of record (PLI): Vent Ch. 12 · Water Ch. 13 ·
 * Overhaul Ch. 15.
 */
export default function JourneyFf1M4Page() {
  return (
    <main>
      <nav aria-label="Breadcrumb">
        <Link href="/academies">Academies</Link> {" / "}
        <Link href="/journey/ff1-m4">Firefighter I</Link> {" / Module 4"}
      </nav>
      <h1>Firefighter I — Module 4</h1>
      <p>Fire Streams, Attack Lines, Salvage, Overhaul &amp; Capstone (IFSTA Essentials of Fire Fighting, 8th edition).</p>
      <p>
        Journey state: <strong>objectives SME-passed</strong> (Eric, Dec 22, 2026) ·{" "}
        <strong>lessons NOT VERIFIED</strong> — lesson-grain gates remain open.
      </p>
      <ol>
        {FF1_M4_LESSONS.map((lesson) => (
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
                    {"bodyOnly" in f && f.bodyOnly ? <p>{f.bodyOnly}</p> : null}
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
