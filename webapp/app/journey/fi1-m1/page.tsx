import type { Metadata } from "next";
import Link from "next/link";
import { FI1_M1_LESSONS } from "@/lib/journey-fi1-m1-data";
import { PACK_LESSONS } from "@/lib/pack-lessons-data";
import Markdown from "@/components/Markdown";
import PackPractice from "@/components/PackPractice";

export const metadata: Metadata = {
  title: "Fire Inspector I — Module 1 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/fi1-m1" },
  description:
    "The FI-I Module 1 student journey: code administration, legal authority and defensible reports under the 2021 IFC/IBC — lessons, objectives, and progress state.",
};

/**
 * FI-I Module 1 journey (Eric SME pass on the objectives draft,
 * Dec 23, 2026). Bodies: Division journey slice of record
 * (Session 13 academy Module 1 sections), seated verbatim.
 * Objectives: Division authored from the bodies (the census found
 * none in original material), PLI review PASS (463rd), Eric SME
 * pass Dec 23, 2026 — OBJECTIVES only; lessons NOT VERIFIED. No
 * graded assessment set exists for FI1-M1 yet, so practice stands
 * at 0 — stated, not padded. The FI-I L04s are held unseated
 * draft pool under PLI's adjudication.
 */
export default function JourneyFi1M1Page() {
  const packSlugs = new Set(
    PACK_LESSONS.filter((l) => !l.devOnly).map((l) => l.slug),
  );
  return (
    <div>
      <nav aria-label="Breadcrumb">
        <Link href="/academies">Academies</Link> {" / "}
        <Link href="/journey/fi1-m1">Fire Inspector I</Link> {" / Module 1"}
      </nav>
      <h1>Fire Inspector I — Module 1</h1>
      <p>Code Administration, Legal Authority &amp; Defensible Reports — the 2021 IFC/IBC inspector foundation (IFSTA Essentials of Fire Fighting, 8th edition).</p>
      <p>
        Journey state: <strong>objectives SME-passed</strong> (Eric, Dec 23, 2026) ·{" "}
        <strong>lessons NOT VERIFIED</strong> — lesson-grain gates remain open.
      </p>
      <ol>
        {FI1_M1_LESSONS.map((lesson) => (
          <li key={lesson.id}>
            <h2>
              {lesson.id} — {lesson.title}
            </h2>
            {packSlugs.has(lesson.id.toLowerCase()) && (
              <p>
                <Link href={`/journey/pack/${lesson.id.toLowerCase()}`}>
                  Open the {lesson.id} lesson face →
                </Link>
              </p>
            )}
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
