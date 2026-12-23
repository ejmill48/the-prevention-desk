import type { Metadata } from "next";
import Link from "next/link";
import { FF1_M3_LESSONS } from "@/lib/journey-ff1-m3-data";
import Markdown from "@/components/Markdown";

export const metadata: Metadata = {
  title: "Firefighter I — Module 3 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/ff1-m3" },
  description:
    "The FF-I Module 3 student journey: ground ladders, search/rescue, ventilation & water supply — lessons, objectives, and progress state.",
};

/**
 * FF-I Module 3 journey (standing build order, Dec 22, 2026).
 * Bodies: Division journey slice of record (Session 14
 * extracts + Session 03 IFSTA 8th-edition guide extracts),
 * seated verbatim. Objectives: Division draft, PLI review
 * PASS, Eric SME pass Dec 22, 2026 — OBJECTIVES only; lessons
 * NOT VERIFIED. No graded assessment set exists for FF1-M3
 * yet, so practice stands at 0 — stated, not padded. Named
 * gaps stand on the data's face (advancement technique,
 * ladder carries/raises, and victim-removal carries are
 * titled in the sources but not taught procedurally in them;
 * L01's source pool is thin at 2/222).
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
            <p>
              Practice: {lesson.practiceItemCount} linked core items ·{" "}
              <Link href="/practice">Open the practice reader</Link>
            </p>
            <p>Progress: not started — completion records after the SME pass opens scoring.</p>
          </li>
        ))}
      </ol>
    </main>
  );
}
