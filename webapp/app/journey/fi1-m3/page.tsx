import type { Metadata } from "next";
import Link from "next/link";
import { FI1_M3_LESSONS } from "@/lib/journey-fi1-m3-data";
import Markdown from "@/components/Markdown";
import PackPractice from "@/components/PackPractice";

export const metadata: Metadata = {
  title: "Fire Inspector I — Module 3 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/fi1-m3" },
  description:
    "The FI-I Module 1 student journey: occupancy classification, portable extinguishers and sprinkler field checks under the 2021 IFC/IBC — lessons, objectives, and progress state.",
};

/**
 * FI-I Module 3 journey (Eric SME pass on the objectives draft,
 * Dec 23, 2026). Seated from the FI1-M3 build-in package of
 * record (Gemini lane, DRAFT posture; MANIFEST pins verified at
 * intake). Objectives: Division draft verbatim, PLI PASS
 * (483rd/484th), Eric SME pass Dec 23, 2026 — OBJECTIVES only;
 * lessons NOT VERIFIED. Practice re-drawn from the 2021 bank
 * of record under the PLI 483rd cure, re-graded PASS (485th):
 * L01 20 bank items + 6 derived flashcards · L02 ONE item
 * (THIN, named) · L03 3 items + 3 derived flashcards (THIN,
 * named). FI1-M3-L04 is NOT seated — the register conflict
 * stays UNRESOLVED with PLI/Secretary.
 */
export default function JourneyFi1M3Page() {
  return (
    <div>
      <nav aria-label="Breadcrumb">
        <Link href="/academies">Academies</Link> {" / "}
        <Link href="/journey/fi1-m3">Fire Inspector I</Link> {" / Module 3"}
      </nav>
      <h1>Fire Inspector I — Module 3</h1>
      <p>Occupancy Classification, Extinguishers &amp; Sprinkler Field Checks — the 2021 IFC/IBC field-inspection module.</p>
      <p>
        Journey state: <strong>objectives SME-passed</strong> (Eric, Dec 23, 2026) ·{" "}
        <strong>lessons NOT VERIFIED</strong> — lesson-grain gates remain open.
      </p>
      <ol>
        {FI1_M3_LESSONS.map((lesson) => (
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
    </div>
  );
}
