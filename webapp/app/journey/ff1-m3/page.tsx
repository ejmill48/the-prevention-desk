import type { Metadata } from "next";
import Link from "next/link";
import { FF1_M3_LESSONS } from "@/lib/journey-ff1-m3-data";
import Markdown from "@/components/Markdown";
import PackPractice from "@/components/PackPractice";

export const metadata: Metadata = {
  title: "Firefighter I — Module 3 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/ff1-m3" },
  description:
    "The FF-I Module 3 student journey: ground ladders, search/rescue, ventilation & water supply — lessons, objectives, and progress state.",
};

/**
 * FF-I Module 3 journey (standing build order, Dec 22, 2026).
 * Bodies: Division journey slice of record (Session 14 Module 3
 * + Session 03 IFSTA 8th-edition guide extracts), seated
 * verbatim. Objectives: Division draft, PLI review PASS, Eric
 * SME pass Dec 22, 2026 — OBJECTIVES only; lessons NOT
 * VERIFIED. Assessment sets seated as graded (PLI 430th,
 * Dec 22, 2026): L01 0/15 (TOTAL coverage gap — the frame
 * stands empty by ruling) · L02 13/15 (ff1-060 STRUCK as the
 * duplicate; ff1-319 rides) · L03 11/15 (ff1-095 STRUCK —
 * untaught procedure). Chapter seats of record (PLI): Attack
 * lines Ch. 13 + 14 · Ladders Ch. 9 · Search Ch. 11.
 */
export default function JourneyFf1M3Page() {
  return (
    <main>
      <nav aria-label="Breadcrumb">
        <Link href="/academies">Academies</Link> {" / "}
        <Link href="/journey/ff1-m3">Firefighter I</Link> {" / Module 3"}
      </nav>
      <h1>Firefighter I — Module 3</h1>
      <p>Ground Ladders, Search/Rescue, Ventilation &amp; Water Supply (IFSTA Essentials of Fire Fighting, 8th edition).</p>
      <p>
        Journey state: <strong>objectives SME-passed</strong> (Eric, Dec 22, 2026) ·{" "}
        <strong>lessons NOT VERIFIED</strong> — lesson-grain gates remain open.
      </p>
      <ol>
        {FF1_M3_LESSONS.map((lesson) => (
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
