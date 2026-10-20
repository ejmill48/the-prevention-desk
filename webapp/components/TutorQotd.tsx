import { connection } from "next/server";
import { qotdToday } from "@/lib/questions";
import { cleanCitation } from "@/lib/citation";
import { ensureQotdExplanation } from "@/lib/tutor/service";

/**
 * The visitor-facing tutor moment (spec §2.6): today's QOTD with the
 * tutor's explanation of it — CACHED content only. The explanation is
 * generated at most once per question per day (the first render that finds
 * the cache cold, when a provider is live) and read from the shared cache
 * after that. Visitors never trigger a live call per page view, and when
 * the tutor is dark this renders nothing at all.
 */
export default async function TutorQotd() {
  await connection();
  const question = qotdToday();
  let row = null;
  try {
    row = await ensureQotdExplanation(question.id);
  } catch {
    row = null; // the QOTD block must never take the landing down
  }
  if (!row) return null;
  const citation = cleanCitation(row.citation);
  return (
    <div className="tutor-qotd">
      <p className="tutor-tag">🎓 Ask the Desk — the tutor on today&apos;s question</p>
      {row.explanation.split("\n\n").map((para, i) => (
        <p key={i}>{para}</p>
      ))}
      {citation && <p className="cite">Reference: {citation}</p>}
      <p className="cite">
        That&apos;s the free taste. Members ask the tutor about their own missed questions; PLUS
        gets the full coach.
      </p>
    </div>
  );
}
