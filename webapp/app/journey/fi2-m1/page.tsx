import type { Metadata } from "next";
import Link from "next/link";
import { FI2_M1_LESSONS } from "@/lib/journey-fi2-m1-data";
import Markdown from "@/components/Markdown";

export const metadata: Metadata = {
  title: "Fire Inspector II — Module 1 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/fi2-m1" },
  description:
    "The FI-II Module 1 student journey: complex means of egress and occupant load engineering — lessons, linked practice items, and progress state.",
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
        <Link href="/journey/fi2-m1">Fire Inspector II</Link> {" / Module 1"}
      </nav>
      <h1>Fire Inspector II — Module 1</h1>
      <p>Complex Means of Egress &amp; Occupant Load Engineering (2021 IFC / IBC).</p>
      <p>
        Journey state: <strong>objectives SME-passed</strong> (Eric, Dec 21, 2026) · <strong>lessons VERIFIED-COMPLETE</strong> (Division cure + PLI re-grade PASS, Dec 22, 2026) — the estate’s first module at verified-complete (3 of 152 lessons).
      </p>
      <ol>
        {FI2_M1_LESSONS.map((lesson) => (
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
