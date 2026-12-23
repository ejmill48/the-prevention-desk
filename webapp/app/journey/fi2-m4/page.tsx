import type { Metadata } from "next";
import Link from "next/link";
import { FI2_M4_LESSONS, FI2_M4_CAPSTONE } from "@/lib/journey-fi2-m4-data";
import Markdown from "@/components/Markdown";
import PackPractice from "@/components/PackPractice";

export const metadata: Metadata = {
  title: "Fire Inspector II — Module 4 Journey — The Prevention Desk",
  alternates: { canonical: "/journey/fi2-m4" },
  description:
    "The FI-II Module 4 student journey: fire protection systems acceptance witnessing and enforcement — lessons, objectives, and progress state.",
};

/**
 * FI-II Module 4 journey — promoted to lesson grain Dec 22, 2026.
 * Bodies + practice: the Gemini FI2-M4 package of record, PLI
 * primary audit PASS (449th), L02 from the PLI 410th cure file
 * (8/8). Objectives: Division draft, PLI PASS, Eric SME pass
 * Dec 21, 2026 — OBJECTIVES SME-passed; lessons then NOT VERIFIED.
 * Dec 23, 2026 — Eric passed all three lessons (lesson-grain SME
 * pass, from the exercised pass packet on dpl_4DAxqFDf): lessons
 * VERIFIED, verified-complete 12 of 152, last FI-II gate closed.
 * The named shortfalls stay named on the faces (L01 core practice
 * empty · L03 title gaps) — the pass covers the lessons as audited.
 * L01 practice stands empty and L03 thin, as the package carries
 * them — stated on the face, not padded.
 */
export default function JourneyFi2M4Page() {
  return (
    <div>
      <nav aria-label="Breadcrumb">
        <Link href="/academies">Academies</Link> {" / "}
        <Link href="/journey/fi2-m4">Fire Inspector II</Link> {" / Module 4"}
      </nav>
      <h1>Fire Inspector II — Module 4</h1>
      <p>Acceptance testing, code modifications &amp; appeals — the Fire Inspector II capstone module.</p>
      <p>
        Journey state: <strong>objectives SME-passed</strong> (Eric, Dec 22, 2026) ·{" "}
        <strong>lessons VERIFIED</strong> — Eric passed all three lessons
        Dec 23, 2026 (lesson-grain SME pass).
      </p>
      <ol>
        {FI2_M4_LESSONS.map((lesson) => (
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
              {lesson.quizItems.length + lesson.bankItems.length + (lesson.poolPractice?.length ?? 0) > 0 ? (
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
                  {lesson.poolPractice && lesson.poolPractice.length > 0 && (
                    <>
                      <h4>Practice — Recovered Pool ({lesson.poolPractice.length})</h4>
                      <PackPractice items={lesson.poolPractice} />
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
      <section>
        <h2>Capstone Exit Assessment ({FI2_M4_CAPSTONE.length})</h2>
        <p>
          One integrative exit set for this module, graded PASS at PLI (479th) and PASSED by Eric
          Dec 23, 2026: 13 items verbatim
          from the FI-II bank and 5 authored scenario items (fi2-m4-cap-01…05, marked AUTHORED —
          authored against the module&apos;s §4.3 only; they are not presented as bank-verified). The set integrates L02 + L03 + the §104/§111
          administration family; L01&apos;s witnessing objectives carry no items in this set — the
          L01 mapped pool is zero and its companion candidate was not admitted, so the gap is named
          here, not padded. Citation note: fi2-140 conforms to 2021 IFC §104.10 and fi2-135 to
          §104.9 at the bank&apos;s next touch (PLI 479th); both items print with their banked
          citations until then. With this pass, FI2-M4 stands complete whole — three lessons
          VERIFIED plus the exit assessment passed.
        </p>
        <PackPractice items={FI2_M4_CAPSTONE} />
        <p>Progress: not started — practice only; no score is recorded.</p>
      </section>
    </div>
  );
}
