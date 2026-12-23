import type { Metadata } from "next";
import Link from "next/link";
import { FI2_M3_LESSONS } from "@/lib/journey-fi2-m3-data";
import Markdown from "@/components/Markdown";
import PackPractice from "@/components/PackPractice";

export const metadata: Metadata = {
  title: "Fire Inspector II — Module 3 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/fi2-m3" },
  description:
    "The FI-II Module 3 student journey: hazardous materials control areas and MAQ computation — lessons, linked practice items, and progress state.",
};

/**
 * First end-to-end journey slice (Product Construction Directive, Dec 21, 2026).
 * Bodies: Division Increment 3 custody, Batch 2 pins 4/4 MATCH.
 * Labels carried whole: objectives are POINTER-ONLY (no seated text yet);
 * SME state HELD — L01/L02 sustained clauses on file, L03 PENDING.
 * Practice draws exclude the ruled-out pairs; scoring stays practice-only
 * (scoredSimulationEligible: false).
 */
export default function JourneyFi2M1Page() {
  return (
    <main>
      <nav aria-label="Breadcrumb">
        <Link href="/academies">Academies</Link> {" / "}
        <Link href="/journey/fi2-m3">Fire Inspector II</Link> {" / Module 3"}
      </nav>
      <h1>Fire Inspector II — Module 3</h1>
      <p>Hazardous Materials Control Areas &amp; MAQs (2021 IFC Ch. 50 / IBC).</p>
      <p>
        Journey state: <strong>objectives SME-passed</strong> (Eric, Dec 21, 2026) · <strong>lessons VERIFIED-COMPLETE</strong> (PLI cure re-grade PASS, 402nd + Eric lesson-grain SME pass, Dec 22, 2026) — verified-complete now stands at 9 of 152 lessons estate-wide.
      </p>
      <ol>
        {FI2_M3_LESSONS.map((lesson) => (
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
