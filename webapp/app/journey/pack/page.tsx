import type { Metadata } from "next";
import Link from "next/link";
import { PACK_LESSONS } from "@/lib/pack-lessons-data";

export const metadata: Metadata = {
  title: "Pack Lessons (Draft) — Journeys — The Prevention Desk",
  alternates: { canonical: "/journey/pack" },
  description:
    "Integration Pack draft lessons wired into the website journeys: 42 PLI-graded draft lessons (Packs 1 + 2) plus 11 EMT lessons assembled from the mapped pools of record (Pack 3), labeled draft on their faces. HazTech sets are wired in the data and withheld from these faces under the dev-only rule.",
};

/**
 * Integration Pack journey index (seat charge, Dec 22, 2026 —
 * Pack 1+2 content exercised inside the repo journeys; Pack 3 added
 * the same day under the seat's integration sequencing, tranche 2).
 * Every lesson here is a DRAFT: Packs 1 + 2 are PLI PASS / PASS WITH
 * FLAGS at draft grain; Pack 3 is assembled from the mapped pools of
 * record and is not PLI-graded. SME not passed, not verified-complete,
 * citations unverified. Exclusions stand: FI2 collision pair,
 * FI2-M1-L02, EMT-M2-L01 clinical hold. HazTech (Pack 3) is wired in
 * the data and withheld from this face under the dev-only rule.
 */
export default function PackJourneyIndexPage() {
  const visible = PACK_LESSONS.filter((l) => !l.devOnly);
  const academies = [...new Set(visible.map((l) => l.academy))];
  return (
    <main>
      <nav aria-label="Breadcrumb">
        <Link href="/journey/fi2-m1">Journeys</Link> {" / Pack lessons (draft)"}
      </nav>
      <h1>Pack lessons — draft journeys</h1>
      <p>
        Journey state: <strong>DRAFT UNVERIFIED</strong> — Integration Pack 1 + 2 lessons
        (PLI-graded drafts) and Pack 3 lessons (assembled from the mapped pools of
        record, not PLI-graded), <strong>SME not passed</strong> ·{" "}
        <strong>not verified-complete</strong> · citations unverified · practice only,
        nothing here is scored (scoredSimulationEligible: false). HazTech sets are
        wired in the data and withheld from this face under the dev-only rule.
      </p>
      {academies.map((academy) => (
        <section key={academy}>
          <h2>{academy}</h2>
          <ul>
            {visible.filter((l) => l.academy === academy).map((l) => (
              <li key={l.id}>
                <Link href={`/journey/pack/${l.slug}`}>
                  {l.id} — {l.title}
                </Link>{" "}
                (Pack {l.pack} · {l.sections.length} sections ·{" "}
                {l.quizItems.length + l.bankItems.length} practice items · {l.flashcards.length}{" "}
                flashcards)
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
