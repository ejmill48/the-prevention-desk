import type { Metadata } from "next";
import Link from "next/link";
import { FF1_M4_LESSONS } from "@/lib/journey-ff1-m4-data";
import Markdown from "@/components/Markdown";

export const metadata: Metadata = {
  title: "Firefighter I — Module 4 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/ff1-m4" },
  description:
    "The FF-I Module 4 student journey: fire streams, attack lines, salvage, overhaul & capstone — lessons, objectives, and progress state.",
};

/**
 * FF-I Module 4 journey (standing build order, Dec 22, 2026) —
 * closes FF-I's authored scope (12 register lessons, M1–M4).
 * Bodies: Division journey slice of record, seated verbatim.
 * Objectives: Division draft, PLI review PASS, Eric SME pass
 * Dec 22, 2026 — OBJECTIVES only; lessons NOT VERIFIED. No
 * graded assessment set exists for FF1-M4 yet, so practice
 * stands at 0 — stated, not padded. Named gaps stand on the
 * data's face (hydraulic ventilation, drafting operations,
 * the capstone limb, salvage); no monitoring threshold or
 * flow figure is asserted anywhere in this module.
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
