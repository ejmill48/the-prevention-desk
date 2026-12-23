import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PackPractice from "@/components/PackPractice";
import { PACK_LESSONS, packLessonBySlug } from "@/lib/pack-lessons-data";

export function generateStaticParams() {
  // devOnly lessons (HazTech, Pack 3) are withheld from the faces:
  // no static params, and the page below refuses them as well.
  return PACK_LESSONS.filter((l) => !l.devOnly).map((l) => ({ lessonId: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = packLessonBySlug(lessonId);
  if (!lesson) return {};
  return {
    title: `${lesson.id} — ${lesson.title} (Draft) — The Prevention Desk`,
    alternates: { canonical: `/journey/pack/${lesson.slug}` },
    description: `Draft pack lesson ${lesson.id}: ${lesson.title} — PLI-graded draft, SME not passed, not verified-complete.`,
  };
}

/**
 * One Integration Pack draft lesson as a journey: body sections,
 * objectives, worked example, common errors, flashcards, and a
 * practice reader (quiz + bank drafts, keys with rationales).
 * DRAFT state printed on the face, per the packs' own labels.
 */
export default async function PackLessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = packLessonBySlug(lessonId);
  if (!lesson || lesson.devOnly) notFound();
  return (
    <main>
      <nav aria-label="Breadcrumb">
        <Link href="/journey/pack">Pack lessons (draft)</Link> {" / "}
        {lesson.academy} {" / "}
        {lesson.id}
      </nav>
      <h1>
        {lesson.id} — {lesson.title}
      </h1>
      <p>
        Journey state: <strong>DRAFT LESSON</strong> — Integration Pack {lesson.pack},{" "}
        {lesson.pack === 3
          ? "assembled from the mapped pools of record (Division's mapping · the canonical banks), not PLI-graded"
          : "PLI-graded draft"}{" "}
        · <strong>SME not passed</strong> · <strong>not verified-complete</strong> · citations
        unverified · practice only (not scored).
      </p>
      <p>Basis: {lesson.basis}</p>
      {lesson.topUp ? (
        <p>
          Pool top-up: this lesson&rsquo;s question bank seats the full mapped pool of{" "}
          {lesson.topUp.pool} items ({lesson.topUp.added} added Dec 22, 2026 from the mapped
          pools of record, PLI-struck items withheld) — the quiz and flashcards above are the
          pack set of record; the bank additions are mapped-pool items, not separately graded.
        </p>
      ) : null}

      <h2>Objectives (draft)</h2>
      <ul>
        {lesson.objectives.map((o) => (
          <li key={o.slice(0, 32)}>{o}</li>
        ))}
      </ul>

      {lesson.sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          <article style={{ whiteSpace: "pre-wrap" }}>{s.text}</article>
        </section>
      ))}

      {lesson.workedExample && (
        <section>
          <h2>Worked example</h2>
          <p>
            <strong>Given:</strong> {lesson.workedExample.given}
          </p>
          <ol>
            {lesson.workedExample.steps.map((step) => (
              <li key={step.slice(0, 32)}>{step}</li>
            ))}
          </ol>
          <p>
            <strong>Answer:</strong> {lesson.workedExample.answer}
          </p>
        </section>
      )}

      {lesson.commonErrors.length > 0 && (
        <section>
          <h2>Common errors</h2>
          <ul>
            {lesson.commonErrors.map((e) => (
              <li key={e.slice(0, 32)}>{e}</li>
            ))}
          </ul>
        </section>
      )}

      {lesson.flashcards.length > 0 && (
        <section>
          <h2>Flashcards</h2>
          {lesson.flashcards.map((f) => (
            <details key={f.front}>
              <summary>{f.front}</summary>
              <p>{f.back}</p>
            </details>
          ))}
        </section>
      )}

      <section>
        <h2>Practice (draft — not scored)</h2>
        {lesson.quizItems.length + lesson.bankItems.length > 0 ? (
          <>
            {lesson.quizItems.length > 0 && (
              <>
                <h3>Quiz ({lesson.quizItems.length})</h3>
                <PackPractice items={lesson.quizItems} />
              </>
            )}
            {lesson.bankItems.length > 0 && (
              <>
                <h3>Question Bank ({lesson.bankItems.length})</h3>
                <PackPractice items={lesson.bankItems} />
              </>
            )}
          </>
        ) : (
          <p>No practice items are seated for this lesson yet.</p>
        )}
      </section>

      <p>
        Progress: not started — draft lessons record no progress and no score.
      </p>
    </main>
  );
}
