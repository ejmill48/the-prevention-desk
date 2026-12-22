import type { Metadata } from "next";
import Link from "next/link";
import { PACK_LESSONS } from "@/lib/pack-lessons-data";

export const metadata: Metadata = {
  title: "Pack Lessons (Draft) — Journeys — The Prevention Desk",
  alternates: { canonical: "/journey/pack" },
  description:
    "Integration Pack 1 + 2 draft lessons wired into the website journeys: 42 PLI-graded draft lessons across eight academies, labeled draft on their faces.",
};

/**
 * Integration Pack 1 + 2 journey index (seat charge, Dec 22, 2026 —
 * Pack 1+2 content exercised inside the repo journeys; no Pack 3).
 * Every lesson here is a DRAFT: PLI PASS / PASS WITH FLAGS at draft
 * grain, SME not passed, not verified-complete, citations unverified.
 * Exclusions stand as the packs ruled them: FI2 collision pair,
 * FI2-M1-L02, EMT clinical hold, HazTech dev-only.
 */
export default function PackJourneyIndexPage() {
  const academies = [...new Set(PACK_LESSONS.map((l) => l.academy))];
  return (
    <main>
      <nav aria-label="Breadcrumb">
        <Link href="/journey/fi2-m1">Journeys</Link> {" / Pack lessons (draft)"}
      </nav>
      <h1>Pack lessons — draft journeys</h1>
      <p>
        Journey state: <strong>DRAFT UNVERIFIED</strong> — Integration Pack 1 + 2 lessons
        (PLI-graded drafts), <strong>SME not passed</strong> · <strong>not verified-complete</strong>{" "}
        · citations unverified · practice only, nothing here is scored
        (scoredSimulationEligible: false).
      </p>
      {academies.map((academy) => (
        <section key={academy}>
          <h2>{academy}</h2>
          <ul>
            {PACK_LESSONS.filter((l) => l.academy === academy).map((l) => (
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
